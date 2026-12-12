import { softenSwap } from './motion-feedback';
import { equipmentCategories } from '../data/equipment-categories';

// Equipment category tabs of Manufacturing & Quality (src/components/quality/EquipmentShowcase.astro).
// Both categories share the three card slots; a missing photo shows a same-size placeholder and missing
// labels keep their space invisibly. New photos are decoded before the swap; the last choice wins.
const placeholder = 'data:image/svg+xml,' + encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" width="520" height="365" viewBox="0 0 520 365"><rect width="520" height="365" fill="#e8e8e8"/><text x="260" y="183" text-anchor="middle" dominant-baseline="middle" fill="#868686" font-family="Arial,sans-serif" font-size="16">Equipment image pending upload</text></svg>');

export function initEquipmentTabs() {
  document.querySelectorAll<HTMLElement>('[data-equipment-tabs]').forEach(root => {
    const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-equipment-tab]')];
    const panel = root.querySelector<HTMLElement>('[data-equipment-panel]');
    const description = root.querySelector<HTMLElement>('[data-equipment-description]');
    const categories = tabs.map(tab => equipmentCategories.find(category => category.id === tab.dataset.equipmentTab));
    if (!panel || !description || !tabs.length || categories.some(category => !category)) return;
    const slots = [...panel.querySelectorAll<HTMLElement>('[data-equipment-card]')].map(card => {
      const part = (name: string) => card.querySelector<HTMLElement>(`[data-equipment-${name}]`)!;
      return { image: part('image') as HTMLImageElement, badge: part('badge'), tag: part('tag'), title: part('title'), meta: part('meta'), date: part('date'), time: part('time') };
    });
    // target: the latest choice (it wins over any earlier choice still loading its photos).
    let target = 0, request = 0;

    const label = (node: HTMLElement, value?: string) => {
      node.textContent = value ?? '';
      node.dataset.empty = String(!value);
    };
    const select = async (index: number) => {
      const category = categories[index]!, ticket = ++request;
      target = index;
      tabs.forEach((tab, i) => {
        tab.setAttribute('aria-selected', String(i === index));
        tab.tabIndex = i === index ? 0 : -1;
      });
      panel.setAttribute('aria-busy', 'true');
      const images = await Promise.all(slots.map(async (_, i) => {
        const source = category.cards[i]?.image;
        if (!source) return placeholder;
        const image = new Image();
        image.src = source;
        try { await image.decode(); return source; } catch { return placeholder; }
      }));
      if (ticket !== request) return;
      description.textContent = category.description;
      slots.forEach((slot, i) => {
        const card = category.cards[i];
        slot.image.src = images[i];
        slot.image.alt = images[i] === placeholder ? 'Equipment image pending upload' : card?.title ?? '';
        slot.title.textContent = card?.title || 'Pending upload';
        label(slot.badge, card?.badge);
        label(slot.tag, card?.tag);
        slot.date.textContent = card?.date ?? '';
        slot.time.textContent = card?.time ?? '';
        slot.meta.dataset.empty = String(!card?.date && !card?.time);
      });
      panel.setAttribute('aria-labelledby', tabs[index].id);
      panel.removeAttribute('aria-busy');
      softenSwap(panel);
    };

    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => { if (i !== target) void select(i); });
      tab.addEventListener('keydown', event => {
        const count = tabs.length;
        const next = event.key === 'ArrowRight' ? (i + 1) % count : event.key === 'ArrowLeft' ? (i + count - 1) % count
          : event.key === 'Home' ? 0 : event.key === 'End' ? count - 1 : -1;
        if (next < 0) return;
        event.preventDefault();
        tabs[next].focus();
        if (next !== target) void select(next);
      });
    });
  });
}
