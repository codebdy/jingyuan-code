import { softenSwap } from './motion-feedback';

// Four Strengths on the About page (src/components/about/AboutStrengths.astro). Each number is a native
// button that opens its own panel; only one panel is open (item 3 by default, set in the markup).
// Arrow Left/Right/Up/Down, Home and End move between numbers; the two step buttons loop.
// Every panel reserves the height of the tallest copy at the current width, so switching never moves
// the following section.
export function initStrengthTabs() {
  document.querySelectorAll<HTMLElement>('[data-strength-tabs]').forEach(initStrengths);
}

function initStrengths(root: HTMLElement) {
  const items = [...root.querySelectorAll<HTMLElement>('[data-strength-item]')];
  const choices = items.map(item => item.querySelector<HTMLButtonElement>('[data-strength-choice]'));
  const panels = items.map(item => item.querySelector<HTMLElement>('[data-strength-panel]'));
  if (!items.length || choices.some(choice => !choice) || panels.some(panel => !panel)) return;
  const count = items.length;
  let selected = Math.max(0, items.findIndex(item => item.dataset.strengthExpanded === 'true'));

  const select = (index: number) => {
    const next = (index + count) % count;
    if (next === selected) return;
    selected = next;
    items.forEach((item, i) => {
      const open = i === selected;
      item.dataset.strengthExpanded = String(open);
      choices[i]!.setAttribute('aria-expanded', String(open));
      panels[i]!.hidden = !open;
    });
    softenSwap(panels[selected]);
  };

  choices.forEach((choice, i) => {
    choice!.addEventListener('click', () => select(i));
    choice!.addEventListener('keydown', event => {
      const key = event.key;
      const next = key === 'ArrowRight' || key === 'ArrowDown' ? i + 1 : key === 'ArrowLeft' || key === 'ArrowUp' ? i - 1 : key === 'Home' ? 0 : key === 'End' ? count - 1 : null;
      if (next === null) return;
      event.preventDefault();
      select(next);
      choices[selected]!.focus({ preventScroll: true });
    });
  });
  root.querySelectorAll<HTMLButtonElement>('[data-strength-step]').forEach(step =>
    step.addEventListener('click', () => select(selected + Number(step.dataset.strengthStep))));

  // All panels share one width (474u on desktop, the column on phones): measure each closed panel at the
  // open panel's width and give every panel the tallest height.
  const reserve = () => {
    const open = panels[selected]!;
    panels.forEach(panel => panel!.style.removeProperty('min-height'));
    const width = open.getBoundingClientRect().width;
    let height = 0;
    panels.forEach(panel => {
      if (panel === open) { height = Math.max(height, panel.getBoundingClientRect().height); return; }
      const style = panel!.style;
      Object.assign(style, { position: 'absolute', visibility: 'hidden', width: `${width}px` });
      panel!.hidden = false;
      height = Math.max(height, panel!.getBoundingClientRect().height);
      panel!.hidden = true;
      for (const name of ['position', 'visibility', 'width']) style.removeProperty(name);
    });
    panels.forEach(panel => panel!.style.setProperty('min-height', `${height}px`));
  };
  let previousWidth = 0;
  new ResizeObserver(entries => {
    const width = entries[0].contentRect.width;
    if (Math.abs(width - previousWidth) < .5) return;
    previousWidth = width;
    reserve();
  }).observe(root);
  void document.fonts.ready.then(reserve);
}
