// First-screen entrance for the home hero. These elements are visible on load, so they play
// once on page open (not on scroll), easing in just after the typewriter title starts.
// Without JavaScript, or with reduced motion, nothing is hidden.
const sequence: [selector: string, delay: number][] = [
  ['.hero-description', 320],
  ['.hero-copy .banner-action', 460],
  ['.hero-features > div', 420],
  ['.category-panel', 1000],
];
const step = 140; // stagger between siblings matched by one selector

export function initHeroIntro() {
  const root = document.documentElement;
  const release = () => delete root.dataset.heroIntroPending;
  const hero = document.querySelector<HTMLElement>('[data-home] .hero');
  // A page restored mid-scroll (or opened on an anchor) skips the entrance.
  if (!hero || !('heroIntroPending' in root.dataset) || matchMedia('(prefers-reduced-motion: reduce)').matches || scrollY > hero.offsetHeight / 2) { release(); return; }
  for (const [selector, delay] of sequence) {
    hero.querySelectorAll<HTMLElement>(selector).forEach((element, index) => {
      element.style.setProperty('--hero-intro-delay', `${delay + index * step}ms`);
      element.dataset.heroIntro = '';
      // animationend bubbles from children (button arrows etc.): only our own end counts.
      const done = (event: AnimationEvent) => {
        if (event.target !== element || event.animationName !== 'hero-intro-in') return;
        element.removeEventListener('animationend', done);
        delete element.dataset.heroIntro;
        element.style.removeProperty('--hero-intro-delay');
      };
      element.addEventListener('animationend', done);
    });
  }
  // The animations' backwards fill now holds each element hidden until its delay.
  release();
}
