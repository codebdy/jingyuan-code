// Product detail tab bar (src/components/product-detail/ProductSectionNav.astro). Sticky positioning is CSS
// only; this script never reads layout inside a scroll handler.
// - Current section: an IntersectionObserver marks the first visible [data-product-section] with aria-current
//   (orange); a click marks its target at once.
// - Reading range (confirmed 2026-11-27): the [data-product-sections] block ends with Product Inquiry. Once its
//   bottom has passed the bar's lower edge the bar fades out (data-ended, inert, so it cannot be clicked or
//   focused) and returns when scrolling back. A ResizeObserver keeps the observed range and the bar's offset
//   up to date when sizes change.
export function initProductSections() {
  const nav = document.querySelector<HTMLElement>('[data-product-section-nav]');
  const block = nav?.closest<HTMLElement>('[data-product-sections]');
  if (!nav || !block) return;
  const links = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a[href^="#"]'));
  const sections = Array.from(block.querySelectorAll<HTMLElement>('[data-product-section]'));
  const mark = (id: string) => links.forEach(link => {
    if (link.hash !== `#${id}`) { link.removeAttribute('aria-current'); return; }
    if (link.getAttribute('aria-current')) return;
    link.setAttribute('aria-current', 'location');
    // On phones the bar scrolls sideways: keep the current tab in view (only when the bar overflows).
    if (nav.scrollWidth > nav.clientWidth) nav.scrollTo({ left: link.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
  });
  links.forEach(link => link.addEventListener('click', () => mark(link.hash.slice(1))));
  const visible = new Set<HTMLElement>();
  const current = new IntersectionObserver(entries => {
    entries.forEach(entry => entry.isIntersecting ? visible.add(entry.target as HTMLElement) : visible.delete(entry.target as HTMLElement));
    const first = sections.find(section => visible.has(section));
    if (first) mark(first.id);
  }, { rootMargin: '-16% 0px -60% 0px' });
  sections.forEach(section => current.observe(section));

  // The observed range runs from the top of the document to the end of the block, so it intersects at first
  // and a direct jump to the footer still changes its state.
  const span = document.createElement('span');
  span.setAttribute('aria-hidden', 'true');
  span.style.cssText = 'position:absolute;top:0;left:0;width:1px;pointer-events:none';
  document.body.append(span);
  let range: IntersectionObserver | undefined, offset = -1;
  const measure = () => {
    span.style.height = `${Math.max(0, block.getBoundingClientRect().bottom + scrollY)}px`;
    const next = Math.round((parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight);
    if (next === offset) return;
    offset = next;
    range?.disconnect();
    range = new IntersectionObserver(([entry]) => {
      const ended = !entry.isIntersecting && entry.boundingClientRect.bottom <= offset;
      nav.dataset.ended = String(ended);
      nav.inert = ended;
    }, { rootMargin: `-${offset}px 0px 0px 0px`, threshold: 0 });
    range.observe(span);
  };
  const resize = new ResizeObserver(measure);
  [nav, block].forEach(element => resize.observe(element));
  measure();
}
