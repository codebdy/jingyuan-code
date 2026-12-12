import { softenSwap } from './motion-feedback';

// Thumbnail buttons that show their photo in a large frame of the same group (Manufacturing & Quality lab):
// [data-photo-thumbnails] > img[data-photo-thumbnail-target] + button[data-photo-thumbnail="<src>"][data-photo-alt].
// The chosen thumbnail is aria-pressed (orange outline); the large photo fades in over 360ms.
export function initPhotoThumbnails() {
  document.querySelectorAll<HTMLElement>('[data-photo-thumbnails]').forEach(root => {
    const target = root.querySelector<HTMLImageElement>('[data-photo-thumbnail-target]');
    const buttons = [...root.querySelectorAll<HTMLButtonElement>('[data-photo-thumbnail]')];
    if (!target) return;
    buttons.forEach(button => button.addEventListener('click', () => {
      buttons.forEach(other => other.setAttribute('aria-pressed', String(other === button)));
      if (target.getAttribute('src') === button.dataset.photoThumbnail) return;
      target.src = button.dataset.photoThumbnail!;
      target.alt = button.dataset.photoAlt ?? '';
      softenSwap(target);
    }));
  });
}
