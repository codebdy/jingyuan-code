// Site motion on GSAP: heading line reveals (SplitText), content slide-ins (ScrollTrigger) and the
// home first-screen entrance. Replaces the hand-written title-reveal / content-reveal / hero-intro.
// The preset is unchanged: headings 1000ms with 100ms per line; content 1300ms, 16px rise, 180ms
// delay after entering, 200ms stagger within a group; easing cubic-bezier(.23,1,.32,1).
// Every tween ends by clearing its inline styles, so the final frame is exactly the CSS layout:
// nothing is swapped or snapped when an animation finishes.
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { SplitText } from 'gsap/SplitText';
import { CustomEase } from 'gsap/CustomEase';

gsap.registerPlugin(ScrollTrigger, SplitText, CustomEase);
const ease = CustomEase.create('reveal', '.23,1,.32,1');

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
  const titles = gsap.utils.toArray<HTMLElement>(titleSelector).filter(title =>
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

function initContent() {
  const candidates = gsap.utils.toArray<HTMLElement>(contentSelector)
    .filter(root => !root.closest('header.header, dialog, form, .mobile-banner') && !root.querySelector('h1'));
  const roots = candidates.filter(root => !candidates.some(other => other !== root && other.contains(root)));
  const copy = homeCopy.join(',');
  const groupStarts = new Map<Element | string, number>();
  roots.forEach(root => {
    root.dataset.contentRevealRoot = '';
    if (!root.dataset.revealKind && root.matches(copy)) root.dataset.revealKind = 'copy';
  });
  if (reduced()) return;

  roots.forEach(root => {
    const contentOnly = root.matches('.solution-card, .news-card, [data-application-card]');
    const targets = contentOnly ? Array.from(root.children).flatMap(child => boxes(child as HTMLElement)) : boxes(root);
    if (!targets.length) return;
    const group = root.dataset.revealGroup || root.parentElement || root;
    const rise = root.dataset.revealKind === 'image' ? 0 : 16;
    // Some Figma layers are intentionally translucent: end on their own opacity, not 1.
    const opacities = targets.map(target => getComputedStyle(target).opacity);
    root.dataset.contentRevealState = 'pending';
    gsap.set(targets, { autoAlpha: 0, y: rise });

    let tween: gsap.core.Tween | undefined;
    const play = () => {
      if (tween) return;
      // Items of one group entering together follow each other 200ms apart.
      const now = performance.now();
      const sequence = Math.max(0, (groupStarts.get(group) ?? -Infinity) + 200 - now);
      groupStarts.set(group, now + sequence);
      const delay = 180 + sequence + (root.dataset.revealKind === 'copy' ? 180 : 0);
      root.dataset.contentRevealState = 'revealing';
      tween = gsap.to(targets, {
        autoAlpha: (i: number) => Number(opacities[i]),
        y: 0,
        duration: 1.3,
        delay: delay / 1000,
        ease,
        clearProps: 'opacity,visibility,transform',
        onComplete: () => { root.dataset.contentRevealState = 'complete'; },
      });
    };
    // onEnter also fires when a fast scroll jumps past the trigger, so nothing stays hidden.
    ScrollTrigger.create({ trigger: targets[0], start: 'top 82%', once: true, onEnter: play });
    // Keyboard focus inside hidden content shows it at once.
    root.addEventListener('focusin', () => { play(); tween?.progress(1); });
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
    const items = hero.querySelectorAll<HTMLElement>(selector);
    if (!items.length) continue;
    gsap.fromTo(items, { autoAlpha: 0, y: 16 }, { autoAlpha: 1, y: 0, duration: 1, delay, stagger: 0.14, ease, clearProps: 'opacity,visibility,transform' });
  }
  // GSAP now holds the hidden start state; drop the pre-paint flag set in the page head.
  release();
}

// ---------------- Entry ----------------

export function initMotion() {
  initHero();
  initContent();
  if (reduced()) return;
  // Split headings once the web font has loaded so lines match the final wrapping.
  let started = false;
  const start = () => { if (!started) { started = true; initTitles(); } };
  const fallback = setTimeout(start, 2500);
  document.fonts.ready.then(() => { clearTimeout(fallback); start(); }, start);
  // Printing shows everything in its final state.
  addEventListener('beforeprint', () => gsap.globalTimeline.getChildren(true, true, false).forEach(tween => tween.progress(1)));
}
