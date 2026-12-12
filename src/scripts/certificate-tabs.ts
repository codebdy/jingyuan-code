import { softenSwap } from './motion-feedback';
import { certificateCategories, certificatesPerPage } from '../data/certificate-categories';

// Five certificate category tabs over a fixed set of card slots (src/components/certifications/CertificateLibrary.astro,
// used by Licences & Certificates, About and Manufacturing & Quality) through data-certificate-* hooks.
export function initCertificateTabs() {
  document.querySelectorAll<HTMLElement>('[data-certificate-tabs]').forEach(initCertificateLibrary);
}

// Arrow keys move and select (both axes, since the list stacks vertically on every width); Home/End jump.
function nextTabIndex(key: string, index: number, count: number) {
  if (key === 'ArrowDown' || key === 'ArrowRight') return (index + 1) % count;
  if (key === 'ArrowUp' || key === 'ArrowLeft') return (index + count - 1) % count;
  if (key === 'Home') return 0;
  if (key === 'End') return count - 1;
  return -1;
}

// A preview is an image; the media dialog's download action leads to the unmodified original PDF.
function downloadOriginalPdf(images: () => HTMLImageElement[]) {
  const modalImage = document.querySelector<HTMLImageElement>('#media-dialog-image');
  const download = document.querySelector<HTMLAnchorElement>('#media-download');
  if (!modalImage || !download) return;
  new MutationObserver(() => {
    const original = images().find(image => image.src === modalImage.src)?.dataset.documentHref;
    if (!original) return;
    download.href = original; download.download = original.split('/').at(-1)!;
    download.hidden = false; download.textContent = 'Download Original PDF ↓';
  }).observe(modalImage, { attributes: true, attributeFilter: ['src'] });
}

function initCertificateLibrary(root: HTMLElement) {
  const tabs = [...root.querySelectorAll<HTMLButtonElement>('[data-certificate-tab]')];
  const panel = root.querySelector<HTMLElement>('[data-certificate-panel]');
  const categories = tabs.map(tab => certificateCategories.find(category => category.id === tab.dataset.certificateTab));
  if (!panel || !tabs.length || categories.some(category => !category)) return;
  const slots = [...panel.querySelectorAll<HTMLElement>('[data-certificate-slot]')].map(slot => ({
    slot,
    image: slot.querySelector<HTMLImageElement>('[data-certificate-image]')!,
    validity: slot.querySelector<HTMLElement>('[data-certificate-validity]')!,
    title: slot.querySelector<HTMLElement>('[data-certificate-title]')!,
    pdf: slot.querySelector<HTMLAnchorElement>('[data-certificate-pdf]')!,
  }));
  const pages = [...root.querySelectorAll<HTMLButtonElement>('[data-certificate-page]')];
  const steps = [...root.querySelectorAll<HTMLButtonElement>('[data-certificate-page-step]')];
  let categoryIndex = 0, pageIndex = 0;

  const render = (animate: boolean) => {
    const { documents } = categories[categoryIndex]!;
    const pageCount = Math.max(1, Math.ceil(documents.length / certificatesPerPage));
    tabs.forEach((tab, i) => {
      tab.setAttribute('aria-selected', String(i === categoryIndex));
      tab.tabIndex = i === categoryIndex ? 0 : -1;
    });
    panel.setAttribute('aria-labelledby', tabs[categoryIndex].id);
    slots.forEach(({ slot, image, validity, title, pdf }, i) => {
      const document = documents[pageIndex * certificatesPerPage + i];
      // Empty slots keep their last content invisibly so the desktop grid keeps its height; phones drop them (CSS).
      slot.dataset.certificateVisible = String(!!document);
      slot.inert = !document;
      if (!document) return;
      image.src = document.image;
      image.alt = `${document.title} — first page of original PDF`;
      image.setAttribute('aria-label', `View ${document.title}`);
      image.dataset.documentHref = document.href;
      validity.textContent = document.validity;
      title.textContent = document.title;
      pdf.textContent = document.description;
      pdf.href = document.href;
      pdf.setAttribute('aria-label', `Open ${document.title} original PDF`);
    });
    pages.forEach((page, i) => {
      page.hidden = i >= pageCount;
      page.setAttribute('aria-label', `Document page ${i + 1} of ${pageCount}`);
      page.setAttribute('aria-current', i === pageIndex ? 'page' : 'false');
    });
    steps.forEach(step => {
      const target = pageIndex + Number(step.dataset.certificatePageStep);
      step.disabled = target < 0 || target >= pageCount;
    });
    if (animate) softenSwap(panel);
  };
  const select = (index: number) => { categoryIndex = index; pageIndex = 0; render(true); };
  const showPage = (index: number) => { if (index === pageIndex) return; pageIndex = index; render(true); };

  tabs.forEach((tab, i) => {
    tab.addEventListener('click', () => { if (i !== categoryIndex || pageIndex) select(i); });
    tab.addEventListener('keydown', event => {
      const next = nextTabIndex(event.key, i, tabs.length);
      if (next < 0) return;
      event.preventDefault(); tabs[next].focus(); select(next);
    });
  });
  pages.forEach((page, i) => page.addEventListener('click', () => showPage(i)));
  steps.forEach(step => step.addEventListener('click', () => showPage(pageIndex + Number(step.dataset.certificatePageStep))));
  downloadOriginalPdf(() => slots.map(slot => slot.image));
  render(false);
}
