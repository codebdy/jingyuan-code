type DeferredSource = { width: number; src: string };

// Pick the smallest animation that covers the rendered width at this screen density (10% slack).
function pickSource(image: HTMLImageElement, sources: DeferredSource[]) {
  const needed = image.offsetWidth * (window.devicePixelRatio || 1) * 0.9;
  const sorted = [...sources].sort((a, b) => a.width - b.width);
  return (sorted.find(source => source.width >= needed) ?? sorted[sorted.length - 1]).src;
}

const afterPageLoad = (run: () => void) => {
  const idle = () => ('requestIdleCallback' in window ? requestIdleCallback(run, { timeout: 1500 }) : setTimeout(run, 200));
  if (document.readyState === 'complete') idle();
  else window.addEventListener('load', idle, { once: true });
};

export function initAnimatedImages(motion: MediaQueryList) {
  const images = new Map<HTMLImageElement, { source: string; visible: boolean }>();
  const update = (image: HTMLImageElement) => {
    const state = images.get(image)!;
    if (state.visible && !motion.matches) {
      if (image.dataset.paused === 'true' && state.source) {
        image.src = state.source;
        image.dataset.paused = 'false';
      }
      return;
    }
    if (image.dataset.paused === 'true' || !image.complete || !image.naturalWidth) return;
    if (image.dataset.animatedPoster) {
      image.src = image.dataset.animatedPoster;
      image.dataset.paused = 'true';
      return;
    }
    // Original GIFs without a supplied poster retain a full-resolution still.
    try {
      const canvas = document.createElement('canvas');
      canvas.width = image.naturalWidth;
      canvas.height = image.naturalHeight;
      canvas.getContext('2d')!.drawImage(image, 0, 0);
      image.src = canvas.toDataURL('image/png');
      image.dataset.paused = 'true';
    } catch { /* Keep the original image when a snapshot cannot be made. */ }
  };
  const observer = new IntersectionObserver(entries => entries.forEach(entry => {
    const image = entry.target as HTMLImageElement;
    images.get(image)!.visible = entry.isIntersecting;
    update(image);
  }));
  // Heavy animations start as their poster and download only after the page has loaded.
  const loadDeferred = (image: HTMLImageElement, sources: DeferredSource[]) => {
    if (image.dataset.animatedSource || motion.matches) return;
    const src = pickSource(image, sources);
    image.dataset.animatedSource = src;
    const preload = new Image();
    preload.onload = () => { images.get(image)!.source = src; update(image); };
    preload.src = src;
  };
  document.querySelectorAll<HTMLImageElement>('img[data-animated], img[src*=".gif"]').forEach(image => {
    const deferred = image.dataset.animatedSources;
    if (deferred) {
      images.set(image, { source: '', visible: false });
      image.dataset.paused = 'true';
      const sources = JSON.parse(deferred) as DeferredSource[];
      afterPageLoad(() => loadDeferred(image, sources));
      motion.addEventListener('change', () => loadDeferred(image, sources));
    } else {
      images.set(image, { source: image.src, visible: false });
      image.dataset.animatedSource = image.src;
    }
    if (image.complete) observer.observe(image);
    else image.addEventListener('load', () => observer.observe(image), { once: true });
  });
  motion.addEventListener('change', () => images.forEach((_, image) => update(image)));
}
