import { resolveProductVideo } from '../data/product-media';
export function initProductMedia(openImage: (photo: HTMLImageElement) => void, resetGallery: () => void) {
  const scope = document.querySelector<HTMLElement>('[data-product-main-media]');
  const dialog = document.querySelector<HTMLDialogElement>('#media-dialog');
  if (!scope || !dialog) return;
  const model = scope.dataset.productMainMedia!;
  const photo = scope.querySelector<HTMLImageElement>('img[data-photo]');
  const title = dialog.querySelector<HTMLElement>('#media-dialog-title')!;
  const image = dialog.querySelector<HTMLImageElement>('#media-dialog-image')!;
  const content = dialog.querySelector<HTMLElement>('#media-dialog-content')!;
  scope.querySelector('[data-product-zoom]')?.addEventListener('click', () => {
    if (!photo) return;
    resetGallery(); openImage(photo);
    title.textContent = `${model} — Product Image`;
    image.alt = `${model} product image`;
    // Keep the photo's orientation (the KVV photo is flipped with a Tailwind scale utility).
    const scale = getComputedStyle(photo).scale;
    if (scale && scale !== 'none') image.style.scale = scale;
    dialog.dataset.mediaKind = 'product-image';
  });
  scope.querySelector<HTMLButtonElement>('[data-product-video]')?.addEventListener('click', event => {
    const button = event.currentTarget as HTMLButtonElement;
    resetGallery();
    title.textContent = `${model} — Product Video`;
    image.hidden = true;
    dialog.dataset.mediaKind = 'product-video';
    dialog.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next],#media-download').forEach(control => control.hidden = true);
    dialog.querySelector<HTMLAnchorElement>('[data-preview-inquiry]')!.href = `/contact/?product=${encodeURIComponent(model)}`;
    content.replaceChildren();
    const source = button.dataset.productVideoSrc?.trim();
    const video = source ? resolveProductVideo(source) : null;
    if (!video) {
      const note = document.createElement('p');
      note.textContent = source ? 'This video link is not available. Please contact our team for the product video.' : 'The product video will be available soon.';
      content.append(note);
    } else if (video.kind === 'video') {
      const player = document.createElement('video');
      player.className = 'product-video-file'; player.src = video.src;
      player.controls = true; player.playsInline = true; player.autoplay = true; player.preload = 'metadata';
      content.append(player);
    } else {
      const frame = document.createElement('iframe');
      frame.src = video.src; frame.title = `${model} product video`;
      frame.allow = 'autoplay; fullscreen; picture-in-picture; encrypted-media';
      frame.allowFullscreen = true;
      frame.referrerPolicy = 'strict-origin-when-cross-origin';
      frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-presentation allow-popups');
      const holder = document.createElement('div');
      holder.className = 'product-video-frame'; holder.append(frame); content.append(holder);
      const external = document.createElement('a');
      external.className = 'product-video-external'; external.href = source!;
      external.target = '_blank'; external.rel = 'noopener noreferrer';
      external.textContent = 'View on video platform ↗'; content.append(external);
    }
    dialog.showModal();
  });
}
