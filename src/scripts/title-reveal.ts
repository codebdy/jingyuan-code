// Measured line masks keep the original typography, wrapping and layout intact.
// The temporary visual copies are hidden from assistive technology and removed
// after playback; the original text remains the sole accessible heading.
export function initTitleReveal() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  if (motion.matches || !('IntersectionObserver' in window)) return;
  const titles = Array.from(document.querySelectorAll<HTMLElement>([
    '#products-title', '#solutions-title', '[data-title-reveal-after]',
    '#manufacturing-title', '#application-title', '#about-title',
    '.story-copy h3', '#news-title', '#contact-title', '#home-domestic-title', '#home-resources-title',
    '.home-concise-content h2',
    '.design-canvas [data-title-reveal]', '.news-detail [data-title-reveal]',
  ].join(','))).filter(title => title.textContent?.trim() && !title.parentElement?.closest('[data-title-reveal]') && !title.closest(
    '#hero-title, dialog, [data-content-reveal-root], [data-counter], [aria-hidden="true"], [data-catalog-card], [data-case-card], [data-news-card], [data-product-preview], [role="button"]',
  ));
  if (!titles.length) return;
  const preset = getComputedStyle(document.documentElement);
  const duration = parseFloat(preset.getPropertyValue('--title-reveal-duration')) || 1000;
  const stagger = parseFloat(preset.getPropertyValue('--title-reveal-stagger')) || 100;
  const timers = new Map<HTMLElement, ReturnType<typeof setTimeout>>();
  const starts = new Map<HTMLElement, number>();
  const sources = new Map<HTMLElement, HTMLElement>();
  const measured = new Map<HTMLElement, { width: number; height: number }>();
  // Line masks are cut from the layout measured just before playback. If the heading is
  // resized or rewraps while the masks exist, restore the real text instead of showing
  // clipped, missing or overlapping lines.
  const resizes = new ResizeObserver(entries => entries.forEach(entry => {
    const title = entry.target as HTMLElement, size = measured.get(title);
    if (!size) return;
    const box = title.getBoundingClientRect();
    if (Math.abs(box.width - size.width) > 1 || Math.abs(box.height - size.height) > 1) finish(title);
  }));
  const finish = (title: HTMLElement) => {
    clearTimeout(timers.get(title)); timers.delete(title);
    title.dataset.titleRevealState = 'complete';
    const source = sources.get(title);
    if (source?.parentElement === title) title.replaceChildren(...source.childNodes);
    sources.delete(title);
    measured.delete(title);
    resizes.unobserve(title);
    delete title.dataset.titleLines;
    delete title.dataset.titlePositioned;
    title.style.removeProperty('--title-reveal-delay');
  };
  const prepare = (title: HTMLElement) => {
    const box = title.getBoundingClientRect();
    if (!box.width || !box.height) return false;
    const style = getComputedStyle(title);
    const rows: { top: number; bottom: number }[] = [];
    const walker = document.createTreeWalker(title, NodeFilter.SHOW_TEXT);
    let node: Node | null;
    while ((node = walker.nextNode())) {
      for (const word of node.textContent?.matchAll(/\S+/g) ?? []) {
        const range = document.createRange();
        range.setStart(node, word.index!); range.setEnd(node, word.index! + word[0].length);
        for (const rect of range.getClientRects()) {
          if (!rect.width || !rect.height) continue;
          const row = rows.find(row => Math.abs(row.top - rect.top) < 3);
          if (row) row.bottom = Math.max(row.bottom, rect.bottom);
          else rows.push({ top: rect.top, bottom: rect.bottom });
        }
      }
    }
    rows.sort((a, b) => a.top - b.top);
    if (!rows.length) return false;
    const source = document.createElement('reveal-source');
    source.append(...title.childNodes);
    title.append(source); sources.set(title, source);
    if (style.position === 'static') title.dataset.titlePositioned = '';
    const borderTop = parseFloat(style.borderTopWidth) || 0;
    const paddingLeft = parseFloat(style.paddingLeft) || 0;
    const paddingRight = parseFloat(style.paddingRight) || 0;
    rows.forEach((row, i) => {
      const top = (i ? (rows[i - 1].bottom + row.top) / 2 : Math.min(box.top, row.top)) - box.top - borderTop;
      const bottom = (i < rows.length - 1 ? (row.bottom + rows[i + 1].top) / 2 : Math.max(box.bottom, row.bottom)) - box.top - borderTop;
      const mask = document.createElement('reveal-line-mask');
      const line = document.createElement('reveal-line');
      const content = document.createElement('reveal-line-content');
      mask.setAttribute('aria-hidden', 'true');
      mask.style.cssText = `top:${top}px;left:${paddingLeft}px;right:${paddingRight}px;height:${bottom - top}px`;
      line.style.cssText = `--line-reveal-distance:${bottom - top}px;--line-reveal-order:${i}`;
      content.style.top = `${-top}px`;
      content.append(...Array.from(source.childNodes, child => child.cloneNode(true)));
      // Imported headings may contain marked inline nodes: copies are paint only.
      content.querySelectorAll('*').forEach(copy => {
        for (const attr of [...copy.attributes]) if (attr.name === 'id' || attr.name.startsWith('data-') || attr.name.startsWith('aria-')) copy.removeAttribute(attr.name);
      });
      line.append(content); mask.append(line); title.append(mask);
    });
    title.dataset.titleLines = String(rows.length);
    measured.set(title, { width: box.width, height: box.height });
    resizes.observe(title);
    return true;
  };
  const reveal = (title: HTMLElement) => {
    if (title.dataset.titleRevealState !== 'pending') return;
    observer.unobserve(title);
    // Measure at playback time: earlier content (images, carousels, accordions) may have
    // changed this heading's width or wrapping since the page loaded.
    let ready = false;
    try { ready = prepare(title); } catch { ready = false; }
    if (!ready) { finish(title); return; }
    let delay = 0;
    const leadId = title.dataset.titleRevealAfter;
    const lead = leadId ? document.getElementById(leadId) : null;
    if (lead && (lead.dataset.titleRevealState === 'pending' || lead.dataset.titleRevealState === 'revealing')) {
      reveal(lead);
      delay = Math.max(0, (starts.get(lead) ?? 0) + 220 - performance.now());
    }
    starts.set(title, performance.now() + delay);
    title.style.setProperty('--title-reveal-delay', `${delay}ms`);
    title.dataset.titleRevealState = 'revealing';
    timers.set(title, setTimeout(() => finish(title), duration + delay + (Number(title.dataset.titleLines) - 1) * stagger + 80));
  };
  const observer = new IntersectionObserver(entries => {
    entries.filter(entry => entry.isIntersecting).forEach(entry => reveal(entry.target as HTMLElement));
  }, { rootMargin: '0px 0px -12% 0px', threshold: 0 });
  const finishAll = () => { observer.disconnect(); resizes.disconnect(); titles.forEach(finish); };
  titles.forEach(title => title.dataset.titleRevealState = 'pending');
  // A missing/slow font must never leave readable content hidden indefinitely.
  const startup = setTimeout(finishAll, 2500);
  void document.fonts.ready.then(() => {
    clearTimeout(startup);
    titles.forEach(title => {
      if (motion.matches || title.dataset.titleRevealState !== 'pending') return;
      observer.observe(title);
    });
  }).catch(finishAll);
  let scrollFrame = false;
  addEventListener('scroll', () => {
    if (scrollFrame) return;
    scrollFrame = true;
    requestAnimationFrame(() => {
      scrollFrame = false;
      titles.forEach(title => {
        if (title.dataset.titleRevealState === 'pending' && title.getBoundingClientRect().bottom < 0) {
          observer.unobserve(title); finish(title);
        }
      });
    });
  }, { passive: true });
  // Restore the real text immediately during reflow instead of retaining stale masks.
  addEventListener('resize', finishAll, { once: true });
  motion.addEventListener('change', () => { if (motion.matches) finishAll(); });
  addEventListener('beforeprint', finishAll);
}
