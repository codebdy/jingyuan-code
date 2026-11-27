// Keep native sticky positioning; only visibility changes at the end of the details.
export function initProductSectionRange(nav: HTMLElement) {
  const lastLink = Array.from(nav.querySelectorAll<HTMLAnchorElement>('a')).at(-1);
  const lastSection = lastLink && document.getElementById(lastLink.hash.slice(1));
  const canvas = nav.closest<HTMLElement>('.design-canvas');
  if (!lastSection || !canvas) return;
  // Observe the entire reading range, so an immediate jump to the footer is
  // detected even when the final block never passed through the viewport.
  const range = document.createElement('span');
  range.setAttribute('aria-hidden', 'true');
  range.style.cssText = 'position:absolute;top:0;left:0;width:1px;pointer-events:none';
  canvas.append(range);
  let observer: IntersectionObserver | undefined, offset = -1;
  const measure = () => {
    range.style.height = `${Math.max(0, lastSection.getBoundingClientRect().bottom - canvas.getBoundingClientRect().top)}px`;
    const next = Math.round((parseFloat(getComputedStyle(nav).top) || 0) + nav.offsetHeight);
    if (next === offset) return;
    offset = next;
    observer?.disconnect();
    observer = new IntersectionObserver(([entry]) => {
      // The initial offscreen section below the page must not hide the nav.
      const ended = !entry.isIntersecting && entry.boundingClientRect.bottom <= offset;
      nav.dataset.productSectionEnded = String(ended);
      nav.inert = ended;
    }, { rootMargin: `-${offset}px 0px 0px 0px`, threshold: 0 });
    observer.observe(range);
  };
  const resize = new ResizeObserver(measure);
  [nav, lastSection, canvas].forEach(element => resize.observe(element));
  measure();
}
