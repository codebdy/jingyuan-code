const swaps = new WeakMap<HTMLElement, Animation>();
export function softenSwap(element: HTMLElement | null) {
  if (!element || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  swaps.get(element)?.cancel();
  const animation = element.animate([{ opacity: .35 }, { opacity: 1 }], { duration: 360, easing: 'ease-out' });
  swaps.set(element, animation);
  void animation.finished.then(() => swaps.delete(element)).catch(() => {});
}

// Card titles turn orange on hover / focus unless the card defines its own feedback (data-own-hover).
export function initSectionFeedback() {
  const cardSelector = '[data-reveal-card],[data-case-card]';
  document.querySelectorAll<HTMLElement>(cardSelector).forEach(card => {
    // data-own-hover: the card defines its own confirmed hover/focus colours (e.g. support service stages).
    if (!card.querySelector('a,button,[role=button]') || card.matches('[data-own-hover]')) return;
    card.dataset.cardFeedback = '';
    const title = [...card.querySelectorAll<HTMLElement>('h2,h3,p')].find(node => !node.closest('[data-action]') && (node.textContent?.length ?? 0) < 120 && (parseFloat(node.style.getPropertyValue('--design-font')) || parseFloat(getComputedStyle(node).fontSize)) >= 18);
    if (title) title.dataset.cardFeedbackTitle = '';
  });
  // Imported decorative wrappers must not hide their newly interactive images.
  document.querySelectorAll<HTMLElement>('img[tabindex="0"]').forEach(image => {
    for (let parent = image.parentElement; parent && !parent.matches('main,body'); parent = parent.parentElement) {
      if (parent.getAttribute('aria-hidden') === 'true') parent.removeAttribute('aria-hidden');
    }
  });
}
