// Product list category filter and model search (src/components/product-list/ProductCatalog.astro).
// Categories: ?category=<name> (or an old alias such as "LSZH Cables") presses the matching sidebar button,
// names it in the breadcrumb and shows only the cards whose collection category matches; the sidebar buttons
// do the same and keep ?category= in the address. Search: ?q= (header search form) keeps the free model search,
// matching the card text and the product keywords (window.jingyuanProducts, SiteInteractions.astro).
// Without results the grid is hidden and a status line remains; the menu keeps its full height (side by side).
import { resolveProductCategory } from '../data/product-categories';

const normalize = (value: string) => value.toLowerCase().replace(/(\d)[×x*](?=\d)/g, '$1 ').replace(/[^a-z0-9]+/g, ' ').trim();
const stopWords = new Set(['and', 'or', 'the', 'for', 'a', 'an']);

export function initProductFilter() {
  const catalog = document.querySelector<HTMLElement>('[data-product-catalog]');
  if (!catalog) return;
  const buttons = Array.from(catalog.querySelectorAll<HTMLButtonElement>('[data-product-category-filter]'));
  const cards = Array.from(catalog.querySelectorAll<HTMLElement>('[data-product-card]'));
  const grid = catalog.querySelector<HTMLElement>('[data-product-grid]');
  const status = catalog.querySelector<HTMLElement>('[data-product-status]');
  const crumb = document.querySelector<HTMLElement>('[data-product-crumb]');
  const crumbLabel = document.querySelector<HTMLElement>('[data-product-crumb-label]');
  const products: { model: string; keywords?: string }[] = (window as any).jingyuanProducts ?? [];

  const show = (match: (card: HTMLElement) => boolean, empty: string) => {
    const models = new Set<string>();
    cards.forEach(card => {
      const visible = match(card);
      card.hidden = !visible;
      if (!visible) return;
      models.add(card.dataset.productModel ?? '');
      // A card that was filtered out when the entrances were set up appears at once when shown.
      if (card.dataset.aos) card.classList.add('aos-animate');
    });
    if (grid) grid.hidden = models.size === 0;
    if (status) {
      status.hidden = false;
      status.textContent = models.size ? `${models.size} matching product${models.size > 1 ? 's' : ''}.` : empty;
    }
  };

  const selectCategory = (category: string, updateUrl: boolean) => {
    buttons.forEach(button => button.setAttribute('aria-pressed', String(button.dataset.productCategoryFilter === category)));
    if (crumb && crumbLabel) { crumbLabel.textContent = category; crumb.hidden = false; }
    show(card => card.dataset.productCategory === category, 'No products in this category are currently available.');
    if (updateUrl) {
      const url = new URL(location.href);
      url.searchParams.set('category', category);
      url.searchParams.delete('q');
      history.replaceState(null, '', url);
    }
  };

  const search = (query: string) => {
    const needle = normalize(query);
    const words = needle.split(' ').filter(word => word && !stopWords.has(word));
    show(card => {
      const model = card.dataset.productModel ?? '';
      const text = normalize(`${card.dataset.productSearch ?? ''} ${products.find(product => product.model === model)?.keywords ?? ''}`);
      return !needle || text.includes(needle) || (words.length > 0 && words.every(word => text.includes(word)));
    }, 'No matching products. Try YJV, MI or KVV.');
  };

  buttons.forEach(button => button.addEventListener('click', () => selectCategory(button.dataset.productCategoryFilter!, true)));

  const params = new URLSearchParams(location.search);
  const requested = params.get('category');
  const category = requested ? resolveProductCategory(requested) : undefined;
  if (category) selectCategory(category, false);
  else if (params.get('q')?.trim()) search(params.get('q')!);
}
