// Applications sector filters (src/components/applications/ApplicationAreas.astro).
// A filter shows the application areas of its sector ([data-case-sector]); with none, a status line replaces
// the grid. The breadcrumb names the selected sector and ?sector= is kept in the address.
// ?sector=<label> preselects a filter on load. Every link on the site uses one of the sector labels of
// src/data/applications.ts (sectorPath); matching ignores case and punctuation.
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function initCaseFilters() {
  const group = document.querySelector<HTMLElement>('[data-case-filters]');
  if (!group) return;
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-case-filter]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-case-card]'));
  const list = document.querySelector<HTMLElement>('[data-case-list]');
  const status = document.querySelector<HTMLElement>('[data-case-status]');
  const crumb = document.querySelector<HTMLElement>('[data-case-crumb]');

  const select = (button: HTMLButtonElement, updateUrl: boolean) => {
    const sector = button.dataset.caseFilter!;
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    let visible = 0;
    cards.forEach(card => { card.hidden = card.dataset.caseSector !== sector; if (!card.hidden) visible++; });
    if (list) list.hidden = visible === 0;
    if (status) status.hidden = visible > 0;
    if (crumb) {
      crumb.textContent = sector;
      crumb.closest<HTMLElement>('[data-case-crumb-wrap]')?.removeAttribute('hidden');
      document.querySelector('[data-case-root]')?.removeAttribute('aria-current');
    }
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('sector', sector);
      history.replaceState(null, '', url);
    }
  };
  buttons.forEach(button => button.addEventListener('click', () => select(button, true)));

  const requested = new URLSearchParams(location.search).get('sector');
  if (requested) {
    const term = normalize(requested);
    const match = buttons.find(button => normalize(button.dataset.caseFilter ?? '') === term);
    if (match) select(match, false);
  }
}
