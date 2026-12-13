// Applications & Case Studies sector filters (src/components/applications/CaseStudies.astro).
// A filter shows the cases of its sector ([data-case-sector]); with none, a status line replaces the
// grid and pagination. The breadcrumb names the selected sector and ?sector= is kept in the address.
// ?sector=<label> preselects a filter on load: an exact label, or one the query starts with
// ("Transportation & Mobility" from the home page selects Transportation).
const normalize = (value: string) => value.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();

export function initCaseFilters() {
  const group = document.querySelector<HTMLElement>('[data-case-filters]');
  if (!group) return;
  const buttons = Array.from(group.querySelectorAll<HTMLButtonElement>('[data-case-filter]'));
  const cards = Array.from(document.querySelectorAll<HTMLElement>('[data-case-card]'));
  const list = document.querySelector<HTMLElement>('[data-case-list]');
  const status = document.querySelector<HTMLElement>('[data-case-status]');
  const pagination = document.querySelector<HTMLElement>('[data-case-pagination]');
  const crumb = document.querySelector<HTMLElement>('[data-case-crumb]');

  const select = (button: HTMLButtonElement, updateUrl: boolean) => {
    const sector = button.dataset.caseFilter!;
    buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
    let visible = 0;
    cards.forEach(card => { card.hidden = card.dataset.caseSector !== sector; if (!card.hidden) visible++; });
    if (list) list.hidden = visible === 0;
    if (pagination) pagination.hidden = visible === 0;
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
    const match = buttons.find(button => { const label = normalize(button.dataset.caseFilter ?? ''); return label === term || term.startsWith(label); });
    if (match) select(match, false);
  }
}
