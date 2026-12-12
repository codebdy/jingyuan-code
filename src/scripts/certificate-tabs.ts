import { softenSwap } from './motion-feedback';
import { certificateCategories, certificatesPerPage } from '../data/certificate-categories';

// Five certificate category tabs over a fixed set of card slots. The rewritten Licences & Certificates page
// (src/components/certifications/CertificateLibrary.astro) uses data-certificate-* hooks; About and Quality &
// Manufacturing are still rendered from their design JSON and use the legacy node-id path below until rewritten.
export function initCertificateTabs() {
  const root = document.querySelector<HTMLElement>('[data-certificate-tabs]');
  if (root) initCertificateLibrary(root);
  else initDesignCanvasTabs();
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

// Legacy design-canvas galleries (About, Quality & Manufacturing). Remove once both pages are rewritten.
function initDesignCanvasTabs() {
  const page = document.querySelector<HTMLElement>('.design-canvas')?.dataset.page;
  const panelId = page === 'quality-manufacturing' ? '326:137' : page === 'about' ? '356:411' : '';
  if (!panelId) return;
  const panel = document.querySelector<HTMLElement>(`[data-node-id="${panelId}"]`);
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-certificate-filter]')];
  if (!panel || buttons.length !== 5) return;
  const cards = [...panel.querySelectorAll<HTMLElement>('[data-company-document]')];
  if (!cards.length) return;
  const categories = certificateCategories;
  panel.dataset.certificateGallery = '';
  panel.id = 'certificate-content'; panel.setAttribute('role', 'tabpanel');
  const list = buttons[0].parentElement!.parentElement!;
  list.setAttribute('role', 'tablist'); list.setAttribute('aria-label', 'Document categories');
  list.setAttribute('aria-orientation', 'vertical');
  const pagination = [...document.querySelectorAll<HTMLButtonElement>('[data-document-page]')];
  let categoryIndex = 0, pageIndex = 0;
  const slots = cards.map(card => {
    const image = card.querySelector<HTMLImageElement>('img[data-lightbox]')!;
    const frame = image.closest<HTMLElement>('[data-node-id]');
    if (frame) frame.dataset.certificateImageFrame = '';
    return {card,image,text:[...card.querySelectorAll<HTMLElement>('p,[data-document-pdf]')]};
  });
  const render = (animate: boolean) => {
    const category = categories[categoryIndex];
    const offset = pageIndex * cards.length;
    buttons.forEach((button,i) => {
      button.setAttribute('aria-selected',String(i === categoryIndex));
      button.setAttribute('aria-pressed',String(i === categoryIndex));
      button.tabIndex = i === categoryIndex ? 0 : -1;
      button.parentElement!.dataset.certificateSelected = String(i === categoryIndex);
    });
    panel.setAttribute('aria-labelledby',buttons[categoryIndex].id);
    panel.dataset.certificateCategory = category.id;
    slots.forEach(({card,image,text},i) => {
      const document = category.documents[offset+i];
      card.dataset.certificateVisible = String(!!document);
      card.dataset.certificatePlaceholder = 'false';
      card.inert = !document; card.setAttribute('aria-hidden',String(!document));
      card.style.visibility = document ? '' : 'hidden';
      // Preserve the desktop grid; empty mobile slots need no reading space.
      card.hidden = !document && matchMedia('(max-width:800px)').matches;
      if (!document) return;
      image.src = document.image;
      image.alt = document.title + ' — first page of original PDF';
      image.setAttribute('aria-label','View '+document.title);
      image.dataset.documentHref = document.href;
      image.tabIndex = 0; image.setAttribute('role','button');
      [document.validity,document.title,document.description].forEach((value,j) => { if (text[j]) text[j].textContent=value; });
      const pdf = card.querySelector<HTMLAnchorElement>('[data-document-pdf]')!;
      pdf.href = document.href; pdf.setAttribute('aria-label','Open '+document.title+' original PDF');
    });
    const count = Math.ceil(category.documents.length/cards.length);
    pagination.forEach((button,i) => {
      button.hidden=i>=count;button.textContent=String(i+1);
      button.setAttribute('aria-label',`Document page ${i+1} of ${count}`);
      button.setAttribute('aria-current',i===pageIndex?'page':'false');
      button.style.color=i===pageIndex?'#e0452d':'#868686';
    });
    panel.dataset.certificateInitialized='true';
    if (animate) softenSwap(panel);
  };
  const select = (index:number) => { categoryIndex=index;pageIndex=0;render(true); };
  buttons.forEach((button,i) => {
    button.id='certificate-tab-'+categories[i].id;
    button.setAttribute('role','tab');button.setAttribute('aria-controls',panel.id);
    button.parentElement!.dataset.certificateTabRow='';
    button.parentElement!.addEventListener('click',()=>select(i));
    button.addEventListener('keydown',event=>{
      const key=event.key==='ArrowDown'||event.key==='ArrowUp'||event.key==='Home'||event.key==='End'?event.key:'';
      const next=key?nextTabIndex(key,i,buttons.length):-1;
      if(next<0)return;event.preventDefault();buttons[next].focus();select(next);
    });
  });
  pagination.forEach((button,i)=>button.addEventListener('click',()=>{pageIndex=i;render(true);}));
  downloadOriginalPdf(() => slots.map(slot => slot.image));
  render(false);
}
