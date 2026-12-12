// Site motion. AOS drives every entrance it can: content cards, copy, images and the home first
// screen. GSAP is used only for what AOS cannot do: section headings rising line by line, split at
// their actual line breaks (SplitText), which change with the screen width.
// Preset (unchanged): content 1300ms, 16px rise, 180ms after entering, 200ms between items of one row;
// headings 1000ms with 100ms per line; easing cubic-bezier(.23,1,.32,1) (GSAP: power4.out).
// The transitions themselves live in src/styles/motion.css; AOS only decides when they start.
import AOS from 'aos';
import 'aos/dist/aos.css';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';

gsap.registerPlugin(ScrollTrigger, SplitText);
const ease = 'power4.out';

const reduced = () => matchMedia('(prefers-reduced-motion: reduce)').matches;

// ---------------- Headings: masked line rise ----------------

const titleSelector = [
  '#products-title', '#solutions-title', '[data-title-reveal-after]',
  '#manufacturing-title', '#application-title', '#about-title',
  '.story-copy h3', '#news-title', '#contact-title', '#home-domestic-title', '#home-resources-title',
  '.home-concise-content h2',
  '.design-canvas [data-title-reveal]', '.news-detail [data-title-reveal]', '[data-page-main] [data-title-reveal]',
].join(',');
const titleExclusions = '#hero-title, dialog, [data-content-reveal-root], [data-counter], [aria-hidden="true"], [data-catalog-card], [data-case-card], [data-news-card], [data-product-preview], [role="button"]';

function initTitles() {
  const titles = Array.from(document.querySelectorAll<HTMLElement>(titleSelector)).filter(title =>
    title.textContent?.trim() && !title.parentElement?.closest('[data-title-reveal]') && !title.closest(titleExclusions));
  titles.forEach(title => {
    title.dataset.titleRevealState = 'pending';
    // A label that follows its section heading starts 220ms after that heading.
    const lead = title.dataset.titleRevealAfter ? document.getElementById(title.dataset.titleRevealAfter) : null;
    SplitText.create(title, {
      type: 'lines',
      mask: 'lines',
      linesClass: 'reveal-line',
      autoSplit: true, // re-split when fonts load or the heading rewraps
      onSplit(self) {
        return gsap.from(self.lines, {
          yPercent: 110,
          duration: 1,
          stagger: 0.1,
          ease,
          delay: lead ? 0.22 : 0,
          scrollTrigger: { trigger: lead ?? title, start: 'top 88%', once: true },
          onStart: () => { title.dataset.titleRevealState = 'revealing'; },
          // Restore the original markup: the real heading is the only thing left on the page.
          onComplete: () => { title.dataset.titleRevealState = 'complete'; self.revert(); },
        });
      },
    });
  });
}

// ---------------- Content: cards, copy and images ----------------

// Home section copy that follows its heading, revealed just after it ('copy').
const homeCopy = [
  '.home-product-note', '.selection-guide', '.range-footer', '.industry-outro',
  '.home-certificate-controls', '.certificate-library-footer', '.about-intro > .action',
  '#company-story > .text-link', '.order-tabs > button', '.order-enquiry',
  '.news-heading > div > p', '.news-heading > div > .action',
  '.home-resources-copy > ul > li', '.home-resources-copy > p',
  '.contact-intro > .action', '.footer-links > div',
].map(selector => `[data-home] ${selector}`);
const contentSelector = [
  '[data-reveal-card]', '[data-reveal-block]', '[data-catalog-card]', '[data-card-hover]',
  '[data-cert-card]', '[data-news-card]', '[data-case-card]', '[data-faq-row]', '.quality-step',
  '[data-home] .product-card', '[data-home] .solution-card', '[data-home] .news-card',
  '[data-home] .process', '[data-home] .stat', '[data-home] .contact-information',
  '.concise-industries li', '.concise-inspection li', '.concise-range li',
  ...homeCopy,
].join(',');

const isLine = (element: HTMLElement) => {
  const rect = element.getBoundingClientRect();
  return element.matches('.solution-vertical, .news-vertical') ||
    (!element.textContent?.trim() && rect.width > 0 && rect.height > 0 && Math.min(rect.width, rect.height) < 3);
};
// Figma groups are often display:contents; animate their painted children instead. Divider lines stay put.
const boxes = (element: HTMLElement): HTMLElement[] => {
  if (isLine(element)) return [];
  if (getComputedStyle(element).display === 'contents') return Array.from(element.children).flatMap(child => boxes(child as HTMLElement));
  return [element];
};

// Marks one painted box for an AOS entrance. The element's own transform and opacity are kept as the
// end state (some Figma layers are rotated or intentionally translucent), so the last frame equals
// the plain CSS layout. Once the entrance has played, the AOS attributes are removed: nothing visible
// changes, and the element's own hover transitions apply again.
function reveal(target: HTMLElement, kind: 'up' | 'fade', delay: number, duration: number, done?: () => void) {
  const style = getComputedStyle(target);
  if (style.transform !== 'none') target.style.setProperty('--reveal-transform', style.transform);
  if (style.opacity !== '1') target.style.setProperty('--reveal-opacity', style.opacity);
  target.style.setProperty('--reveal-delay', `${delay}ms`);
  target.style.setProperty('--reveal-duration', `${duration}ms`);
  target.dataset.aos = kind === 'up' ? 'reveal-up' : 'reveal-fade';
  let finished = false;
  const finish = () => {
    if (finished) return;
    finished = true;
    target.removeEventListener('transitionend', onEnd);
    target.removeAttribute('data-aos');
    target.classList.remove('aos-init', 'aos-animate');
    for (const name of ['--reveal-transform', '--reveal-opacity', '--reveal-delay', '--reveal-duration']) target.style.removeProperty(name);
    done?.();
  };
  // transitionend bubbles from children (button arrows etc.): only the box's own opacity counts.
  const onEnd = (event: TransitionEvent) => { if (event.target === target && event.propertyName === 'opacity') finish(); };
  target.addEventListener('transitionend', onEnd);
  // Started = AOS added .aos-animate; a timer backs up a missed transitionend.
  new MutationObserver((_, observer) => {
    if (!target.classList.contains('aos-animate')) return;
    observer.disconnect();
    setTimeout(finish, delay + duration + 200);
  }).observe(target, { attributes: true, attributeFilter: ['class'] });
  return () => target.classList.add('aos-animate');
}

function initContent() {
  const candidates = Array.from(document.querySelectorAll<HTMLElement>(contentSelector))
    .filter(root => !root.closest('header.header, dialog, form, .mobile-banner') && !root.querySelector('h1'));
  const roots = candidates.filter(root => !candidates.some(other => other !== root && other.contains(root)));
  const copy = homeCopy.join(',');
  roots.forEach(root => {
    root.dataset.contentRevealRoot = '';
    if (!root.dataset.revealKind && root.matches(copy)) root.dataset.revealKind = 'copy';
  });
  if (reduced()) return;

  const items = roots.map(root => {
    const contentOnly = root.matches('.solution-card, .news-card, [data-application-card]');
    const targets = contentOnly ? Array.from(root.children).flatMap(child => boxes(child as HTMLElement)) : boxes(root);
    const box = targets[0]?.getBoundingClientRect();
    return { root, targets, group: root.dataset.revealGroup || root.parentElement || root, top: box ? box.top + scrollY : 0, left: box?.left ?? 0 };
  }).filter(item => item.targets.length);

  // Items of one group that sit on the same row follow each other 200ms apart, left to right.
  const order = new Map<HTMLElement, number>();
  const groups = new Map<unknown, typeof items>();
  items.forEach(item => groups.set(item.group, [...(groups.get(item.group) ?? []), item]));
  groups.forEach(members => {
    members.sort((a, b) => a.top - b.top || a.left - b.left);
    let rowTop = -Infinity, index = 0;
    members.forEach(item => {
      if (Math.abs(item.top - rowTop) > 8) { rowTop = item.top; index = 0; }
      order.set(item.root, index++);
    });
  });

  items.forEach(({ root, targets }) => {
    const delay = 180 + (order.get(root) ?? 0) * 200 + (root.dataset.revealKind === 'copy' ? 180 : 0);
    const kind = root.dataset.revealKind === 'image' ? 'fade' : 'up';
    root.dataset.contentRevealState = 'pending';
    let left = targets.length;
    const shows = targets.map(target => reveal(target, kind, delay, 1300, () => { if (--left === 0) root.dataset.contentRevealState = 'complete'; }));
    // Keyboard focus inside hidden content shows it at once.
    root.addEventListener('focusin', () => shows.forEach(show => show()), { once: true });
  });
}

// ---------------- Home first screen ----------------

const heroSequence: [selector: string, delay: number][] = [
  ['.hero-description', 0.32],
  ['.hero-copy .banner-action', 0.46],
  ['.hero-features > div', 0.42],
  ['.category-panel', 1],
];

function initHero() {
  const root = document.documentElement;
  const release = () => delete root.dataset.heroIntroPending;
  const hero = document.querySelector<HTMLElement>('[data-home] .hero');
  // A page restored mid-scroll (or opened on an anchor) skips the entrance.
  if (!hero || !('heroIntroPending' in root.dataset) || reduced() || scrollY > hero.offsetHeight / 2) { release(); return; }
  for (const [selector, delay] of heroSequence) {
    hero.querySelectorAll<HTMLElement>(selector).forEach((item, index) => reveal(item, 'up', Math.round((delay + index * 0.14) * 1000), 1000));
  }
  // The AOS start state now holds these hidden; drop the pre-paint flag set in the page head.
  release();
}

// ---------------- Entry ----------------

export function initMotion() {
  initHero();
  initContent();
  if (reduced()) return;
  // Trigger 18% above the bottom of the screen, as before; play once.
  AOS.init({ once: true, offset: Math.round(innerHeight * 0.18), duration: 1300, easing: 'ease-out-cubic', disableMutationObserver: true });
  // Accordions, tabs and late images move content: keep AOS's trigger positions current.
  let pending = 0;
  new ResizeObserver(() => { clearTimeout(pending); pending = window.setTimeout(() => AOS.refresh(), 150); }).observe(document.body);
  // Split headings once the web font has loaded so lines match the final wrapping.
  let started = false;
  const start = () => { if (!started) { started = true; initTitles(); } };
  const fallback = setTimeout(start, 2500);
  document.fonts.ready.then(() => { clearTimeout(fallback); start(); }, start);
  // Printing shows everything in its final state.
  addEventListener('beforeprint', () => {
    document.querySelectorAll('[data-aos]').forEach(element => element.classList.add('aos-animate'));
    gsap.globalTimeline.getChildren(true, true, false).forEach(tween => tween.progress(1));
  });
}
