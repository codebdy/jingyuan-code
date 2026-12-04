import { softenSwap } from './motion-feedback';
import documents from '../data/company-documents.json';

// These original Figma galleries belong only to the three company-information pages.
// Product certificate carousels and the homepage retain their existing content.
export function initCertificateTabs() {
  const page = document.querySelector<HTMLElement>('.design-canvas')?.dataset.page;
  const panelId = page === 'quality-manufacturing' ? '326:137' : page === 'certifications' ? '356:982' : page === 'about' ? '356:411' : '';
  if (!panelId) return;
  const panel = document.querySelector<HTMLElement>(`[data-node-id="${panelId}"]`);
  const buttons = [...document.querySelectorAll<HTMLButtonElement>('[data-certificate-filter]')];
  if (!panel || buttons.length !== 5) return;
  const cards = [...panel.querySelectorAll<HTMLElement>('[data-company-document]')];
  if (!cards.length) return;
  const categories = [
    { id: 'all', label: 'All Documents (22)', documents },
    { id: 'company', label: 'Company & Production Licence', documents: documents.filter(d => d.group === 'company') },
    { id: 'management', label: 'ISO Management Systems', documents: documents.filter(d => d.group === 'management') },
    { id: 'product', label: 'CCC Product Certificates', documents: documents.filter(d => d.group === 'product') },
    { id: 'inspection', label: 'Test Reports & B1 Records', documents: documents.filter(d => d.group === 'inspection') },
  ];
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
      const next=event.key==='ArrowDown'?(i+1)%buttons.length:event.key==='ArrowUp'?(i+buttons.length-1)%buttons.length:event.key==='Home'?0:event.key==='End'?buttons.length-1:-1;
      if(next<0)return;event.preventDefault();buttons[next].focus();select(next);
    });
  });
  pagination.forEach((button,i)=>button.addEventListener('click',()=>{pageIndex=i;render(true);}));
  // A preview is an image; its download action leads to the unmodified original PDF.
  const modalImage=document.querySelector<HTMLImageElement>('#media-dialog-image');
  const download=document.querySelector<HTMLAnchorElement>('#media-download');
  if(modalImage&&download)new MutationObserver(()=>{
    const original=slots.find(slot=>slot.image.src===modalImage.src)?.image.dataset.documentHref;
    if(original){download.href=original;download.download=original.split('/').at(-1)!;download.hidden=false;download.textContent='Download Original PDF ↓';}
  }).observe(modalImage,{attributes:true,attributeFilter:['src']});
  render(false);
}
