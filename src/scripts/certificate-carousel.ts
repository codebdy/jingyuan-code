export function initCertificateCarousels() {
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  document.querySelectorAll<HTMLElement>('[data-product-certificate-carousel]').forEach(viewport => {
    const cards = Array.from(viewport.children) as HTMLElement[];
    if (cards.length < 2) return;
    viewport.tabIndex = 0;
    viewport.setAttribute('role', 'region');
    viewport.setAttribute('aria-roledescription', 'carousel');
    viewport.setAttribute('aria-label', 'Product certificates; drag or swipe to browse, hover or focus to pause');
    viewport.dataset.carouselDraggable = '';
    const track = document.createElement('div');
    track.className = 'certificate-carousel-track';
    const group = document.createElement('div');
    group.className = 'certificate-carousel-group';
    group.append(...cards);
    const copy = group.cloneNode(true) as HTMLElement;
    copy.setAttribute('aria-hidden', 'true');
    copy.dataset.carouselCopy = '';
    // Repeat only the visual cards, without duplicate IDs, reveal effects or tab stops.
    copy.querySelectorAll<HTMLElement>('*').forEach(node => {
      node.removeAttribute('id'); node.removeAttribute('data-node-id');
      Array.from(node.attributes).filter(attr => /^(data-content-reveal|data-reveal-|data-title-reveal)/.test(attr.name)).forEach(attr => node.removeAttribute(attr.name));
      if (node.matches('a,button,[tabindex]')) node.tabIndex = -1;
      node.removeAttribute('data-lightbox');
      if (node.tagName === 'IMG') {
        node.removeAttribute('tabindex'); node.removeAttribute('role');
        node.style.pointerEvents = 'auto'; node.style.cursor = 'zoom-in';
      }
    });
    Array.from(copy.children).forEach((card, index) => card.addEventListener('click', event => {
      if (!(event.target as Element).closest('img,[role=button],a,button')) return;
      cards[index].querySelector<HTMLElement>('img[data-lightbox]')?.click();
    }));
    track.append(group, copy); viewport.append(track);
    let distance = 0, visible = false, hovered = false, focused = false, interacting = false;
    let dialogOpen = !!document.querySelector('dialog[open]');
    let resumeAt = 0, last = 0, frame = 0, position = 0;
    let drag: { pointerId: number; x: number; y: number; scroll: number; active: boolean } | null = null;
    let suppressClickUntil = 0;
    const measure = () => { distance = copy.offsetLeft - group.offsetLeft; };
    const resize = new ResizeObserver(measure); resize.observe(group); measure();
    const paused = () => motion.matches || !visible || document.hidden || hovered || focused || interacting || dialogOpen;
    const tick = (now: number) => {
      frame = 0;
      if (paused()) { last = 0; return; }
      // A reading pause on entry also lets the existing card entrance finish.
      if (last && now >= resumeAt && distance > 0) {
        const speed = 28 * Math.min(innerWidth / 1920, 1);
        position = (position + Math.min(now - last, 50) * (innerWidth <= 800 ? 28 : speed) / 1000) % distance;
        viewport.scrollLeft = position;
      }
      else position = viewport.scrollLeft;
      last = now; frame = requestAnimationFrame(tick);
    };
    const update = () => {
      viewport.dataset.carouselPaused = String(paused());
      if (paused()) { cancelAnimationFrame(frame); frame = 0; last = 0; }
      else if (!frame) { position = viewport.scrollLeft; frame = requestAnimationFrame(tick); }
    };
    viewport.addEventListener('pointerenter', event => { if (event.pointerType === 'mouse') { hovered = true; update(); } });
    viewport.addEventListener('pointerleave', () => { hovered = false; update(); });
    viewport.addEventListener('focusin', () => { focused = true; update(); });
    viewport.addEventListener('focusout', event => { focused = viewport.contains(event.relatedTarget as Node | null); update(); });
    viewport.addEventListener('pointerdown', event => {
      if (!event.isPrimary || event.button !== 0) return;
      interacting = true;
      if (event.pointerType === 'mouse') {
        suppressClickUntil = 0;
        // Prevent browser image dragging and text selection without cancelling a tap/click.
        event.preventDefault();
        drag = { pointerId: event.pointerId, x: event.clientX, y: event.clientY, scroll: viewport.scrollLeft, active: false };
      }
      update();
    });
    window.addEventListener('pointermove', event => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
      if (!drag.active) {
        if (Math.abs(dx) < 6 || Math.abs(dx) <= Math.abs(dy)) return;
        drag.active = true;
        viewport.dataset.carouselDragging = 'true';
        viewport.setPointerCapture(event.pointerId);
        const active = document.activeElement;
        if (active instanceof HTMLElement && viewport.contains(active)) active.blur();
      }
      event.preventDefault();
      const next = drag.scroll - dx;
      // Both directions can cross the repeated sequence without a visible end stop.
      viewport.scrollLeft = !copy.hidden && distance > 0 ? ((next % distance) + distance) % distance : next;
      position = viewport.scrollLeft;
    });
    const release = (event?: PointerEvent) => {
      if (!interacting || (drag && event && event.pointerId !== drag.pointerId)) return;
      const finished = drag; drag = null;
      interacting = false;
      delete viewport.dataset.carouselDragging;
      if (finished?.active) {
        suppressClickUntil = performance.now() + 500;
        if (viewport.hasPointerCapture(finished.pointerId)) viewport.releasePointerCapture(finished.pointerId);
      }
      resumeAt = performance.now() + 4000; update();
    };
    window.addEventListener('pointerup', release); window.addEventListener('pointercancel', release);
    viewport.addEventListener('lostpointercapture', release);
    window.addEventListener('blur', () => release());
    viewport.addEventListener('dragstart', event => event.preventDefault());
    viewport.addEventListener('click', event => {
      if (event.detail > 0 && performance.now() < suppressClickUntil) {
        suppressClickUntil = 0;
        event.preventDefault(); event.stopImmediatePropagation();
      }
    }, true);
    viewport.addEventListener('wheel', () => { resumeAt = performance.now() + 4000; }, { passive: true });
    const observer = new IntersectionObserver(entries => {
      visible = entries[0].isIntersecting;
      if (visible) resumeAt = performance.now() + 2400;
      update();
    }, { threshold: .08 });
    observer.observe(viewport);
    document.addEventListener('visibilitychange', update);
    // A lightbox opened from a repeated card must also suspend the rail.
    document.querySelectorAll('dialog').forEach(dialog => new MutationObserver(() => {
      dialogOpen = !!document.querySelector('dialog[open]'); update();
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] }));
    motion.addEventListener('change', () => { copy.hidden = motion.matches; measure(); update(); });
    copy.hidden = motion.matches;
    update();
  });
}
