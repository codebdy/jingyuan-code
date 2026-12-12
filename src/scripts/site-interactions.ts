import { initStrengthTabs } from './strength-tabs';
import { initSectionFeedback, softenSwap } from './motion-feedback';
import { initFaq } from './faq';
import { initCertificateTabs } from './certificate-tabs';
import { initEquipmentTabs } from './equipment-tabs';
import { initPhotoThumbnails } from './photo-thumbnails';
import { initAnimatedImages, preloadAmbientVideos } from './animated-images';
import { initMotion } from './motion';
import { initProductMedia } from './product-media';
import { initCertificateCarousels } from './certificate-carousel';
import { initCaseFilters } from './case-filters';
import { initProductFilter } from './product-filter';
import { initProductSections } from './product-sections';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>reduced.matches?'instant':'smooth';
// Product detail pages name their model (src/pages/products/[slug].astro): previews, inquiry forms and drafts use it.
const currentModel=document.querySelector<HTMLElement>('[data-current-product]')?.dataset.currentProduct??'';
const modal=document.querySelector<HTMLDialogElement>('#media-dialog');
const title=modal?.querySelector<HTMLElement>('#media-dialog-title');
const image=modal?.querySelector<HTMLImageElement>('#media-dialog-image');
const content=modal?.querySelector<HTMLElement>('#media-dialog-content');
let gallery:HTMLImageElement[]=[];let galleryIndex=0;
function showMedia(item:HTMLImageElement){if(!modal||!title||!image||!content)return;const inquiry=modal.querySelector<HTMLAnchorElement>('[data-preview-inquiry]');if(inquiry)inquiry.href=currentModel?'/contact/?product='+encodeURIComponent(currentModel):'/contact/';title.textContent=item.getAttribute('aria-label')?.replace(/^View /,'')??item.alt??'Image preview';image.src=item.currentSrc||item.src;image.alt=item.alt;image.hidden=false;content.replaceChildren();modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next]').forEach(b=>b.hidden=gallery.length<2);const download=modal.querySelector<HTMLAnchorElement>('#media-download');if(download){download.hidden=item.dataset.lightbox!=='certificate';download.href=item.currentSrc||item.src;download.download='certificate-'+(item.src.split('/').at(-1)??'image.png');}softenSwap(image);if(!modal.open)modal.showModal();}
function openImage(item:HTMLImageElement){gallery=Array.from(document.querySelectorAll<HTMLImageElement>('img[data-lightbox]')).filter(img=>!img.closest('[data-certificate-visible="false"]'));galleryIndex=gallery.indexOf(item);showMedia(item);}
document.querySelectorAll<HTMLImageElement>('img[data-lightbox]').forEach(item=>{item.addEventListener('click',()=>openImage(item));item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openImage(item);}});});
modal?.addEventListener('close',()=>{gallery=[];galleryIndex=0;content?.querySelectorAll('video').forEach(video=>{video.pause();video.removeAttribute('src');video.load();});content?.querySelectorAll('iframe').forEach(frame=>frame.removeAttribute('src'));content?.replaceChildren();image?.style.removeProperty('transform');image?.style.removeProperty('scale');delete modal.dataset.mediaKind;modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next],#media-download').forEach(n=>n.hidden=true);});
modal?.querySelector('.dialog-close')?.addEventListener('click',()=>modal.close());
modal?.addEventListener('click',event=>{if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();}});
function changeImage(delta:number){if(!gallery.length||modal?.querySelector<HTMLElement>('[data-gallery-next]')?.hidden)return;galleryIndex=(galleryIndex+delta+gallery.length)%gallery.length;showMedia(gallery[galleryIndex]);}
modal?.querySelector('[data-gallery-prev]')?.addEventListener('click',()=>changeImage(-1));modal?.querySelector('[data-gallery-next]')?.addEventListener('click',()=>changeImage(1));modal?.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')changeImage(-1);if(event.key==='ArrowRight')changeImage(1);});
// One-time counters preserve their measured space during playback.
const counters=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const node=entry.target as HTMLElement;const text=node.dataset.counter??node.textContent??'';const end=parseInt(text,10);counters.unobserve(node);if(reduced.matches||!Number.isFinite(end))return;const width=node.getBoundingClientRect().width;node.style.minWidth=width+'px';const start=performance.now(),suffix=text.includes('+')?'+':'';const animate=(now:number)=>{const t=Math.min(1,(now-start)/850);node.textContent=Math.round(end*(1-(1-t)**3)).toString().padStart(text.startsWith('0')?2:1,'0')+suffix;if(t<1)requestAnimationFrame(animate);else{node.textContent=text;node.style.removeProperty('min-width');}};requestAnimationFrame(animate);}),{threshold:.3});
document.querySelectorAll<HTMLElement>('[data-counter]').forEach(n=>counters.observe(n));
// Home product cards: the card area outside its links opens the product.
document.querySelectorAll<HTMLElement>('[data-product-href]').forEach(card=>card.addEventListener('click',event=>{if((event.target as Element).closest('a,button,input,select,textarea,[role=button]')||getSelection()?.toString()||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;location.href=card.dataset.productHref!;}));
const query=new URLSearchParams(location.search);
initFaq();
// Enquiry forms post to /api/ask-for-quote; drafts are kept in the session until a send succeeds.
const enquiryKeys:Record<string,string>={'name':'name','full-name':'name','email':'email','email-address':'email','company':'company','company-name':'company','mobile':'mobile','phone-whatsapp':'mobile','message':'message'};
document.querySelectorAll<HTMLFormElement>('[data-inquiry-form]').forEach(form=>{const fields=Array.from(form.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>('[data-field]'));const draftKey=(field:HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement)=>{const productField=['product-model','rated-voltage','conductor-material','core-number','conductor-cross-section','required-quantity','message'].includes(field.name);return (form.dataset.draftKey??'jingyuan-inquiry')+'-'+field.name+(currentModel&&productField?'-'+currentModel:'');};fields.forEach(field=>{const key=draftKey(field);try{field.value=sessionStorage.getItem(key)??field.value;}catch{}field.addEventListener('input',()=>{try{sessionStorage.setItem(key,field.value);}catch{}});});const model=fields.find(f=>/model/i.test(f.name));if(model&&(currentModel||query.get('product')||!model.value))model.value=currentModel||query.get('product')||'';const note=fields.find(f=>f.tagName==='TEXTAREA');if(note&&query.get('product')&&!note.value.includes(query.get('product')!))note.value=`Product: ${query.get('product')}\n${note.value}`;if(note&&!model&&currentModel&&!note.value)note.value=`Product: ${currentModel}\n`;if(note&&query.get('request')&&!note.value)note.value=`Request: ${query.get('request')}`;
 form.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;let status=form.querySelector<HTMLElement>('.inquiry-status');if(!status){status=document.createElement('p');status.className='inquiry-status';status.setAttribute('role','status');form.append(status);}const submit=form.querySelector<HTMLButtonElement>('[type=submit]');if(submit)submit.disabled=true;status.textContent='Sending your inquiry…';
  // Same payload as kingnod-v2: enquiry model fields by name, other fields by their label (merged into the message server-side), honeypot as "phone".
  const payload:Record<string,string>={};for(const field of fields){const value=field.value.trim();if(!value)continue;const key=enquiryKeys[field.name]??field.dataset.field??field.name;payload[key]=payload[key]?payload[key]+'\n'+value:value;}
  const honeypot=form.querySelector<HTMLInputElement>('input[name=phone]:not([data-field])');if(honeypot?.value)payload.phone=honeypot.value;payload.fromCta=form.closest('dialog')?'navigation-inquiry':(location.pathname);
  try{const response=await fetch('/api/ask-for-quote',{method:'POST',headers:{'Content-Type':'application/json','X-Request-URL':location.href},body:JSON.stringify(payload)});const result=await response.json().catch(()=>null);const message=typeof result?.message==='string'?result.message.trim():'';if(!response.ok||result?.success!==true)throw Error(message||'Your inquiry could not be sent. Please try again or contact our team directly.');
   fields.forEach(field=>{try{sessionStorage.removeItem(draftKey(field));}catch{}});form.reset();status.textContent=message;if(form.dataset.successHref)location.href=form.dataset.successHref;}
  catch(error){status.textContent=error instanceof Error&&error.message!=='Failed to fetch'?error.message:'Your inquiry could not be sent. Please try again or contact our team directly.';}finally{if(submit)submit.disabled=false;}});
});
// Home case studies use only the three images and supplied example content.
const homeCase=document.querySelector<HTMLElement>('.application-feature');
if(homeCase){const slides=(window as any).jingyuanCaseSlides??[];let index=0,busy=false,queued=0;const photo=homeCase.querySelector<HTMLImageElement>('.application-photo img')!,copy=homeCase.querySelector<HTMLElement>('.application-copy')!;const initial={src:photo.src,srcset:photo.getAttribute('srcset'),sizes:photo.getAttribute('sizes'),style:photo.getAttribute('style')??''};
 const select=async(delta:number)=>{if(slides.length<2)return;if(busy){queued+=delta;return;}busy=true;index=(index+delta+slides.length)%slides.length;const slide=slides[index];if(!reduced.matches)await Promise.all([photo.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished,copy.animate([{opacity:1},{opacity:0}],{duration:140,fill:'forwards'}).finished]);photo.src=index===0?initial.src:slide.image;for(const key of ['srcset','sizes'] as const){const value=index===0?initial[key]:null;if(value)photo.setAttribute(key,value);else photo.removeAttribute(key);}photo.style.cssText=index===0?initial.style:'inset:0;width:100%;height:100%;object-fit:cover';photo.alt=slide.title;homeCase.querySelector('h2')!.textContent=slide.title;homeCase.querySelector('.application-copy>div:first-child>p')!.textContent=slide.description;homeCase.querySelectorAll('.orange-tags span').forEach((n,i)=>n.textContent=slide.tags[i]);homeCase.querySelectorAll('dd').forEach((n,i)=>n.textContent=slide.specs[i]);homeCase.dataset.slide=String(index);homeCase.querySelector('[data-case-next] span:last-child')!.textContent=slides[(index+1)%slides.length].title;homeCase.querySelector('[data-case-prev] span:last-child')!.textContent=slides[(index-1+slides.length)%slides.length].title;await photo.decode().catch(()=>{});photo.getAnimations().forEach(a=>a.cancel());copy.getAnimations().forEach(a=>a.cancel());if(!reduced.matches){photo.animate([{opacity:0},{opacity:1}],{duration:180});copy.animate([{opacity:0},{opacity:1}],{duration:180});}busy=false;if(queued){const step=queued;queued=0;select(step);}};
 homeCase.querySelector('[data-case-next]')?.addEventListener('click',e=>{e.preventDefault();select(1);});homeCase.querySelector('[data-case-prev]')?.addEventListener('click',e=>{e.preventDefault();select(-1);});let touch=0;homeCase.addEventListener('touchstart',e=>touch=e.changedTouches[0].clientX,{passive:true});homeCase.addEventListener('touchend',e=>{const delta=e.changedTouches[0].clientX-touch;if(Math.abs(delta)>50)select(delta<0?1:-1);},{passive:true});}
document.querySelectorAll<HTMLElement>('.process').forEach((node,index)=>{const focus=()=>{document.querySelectorAll('.process').forEach(p=>p.classList.toggle('is-active',p===node));document.querySelector('.manufacturing')?.setAttribute('data-active-process',String(index));};node.querySelector('.process-toggle')?.addEventListener('click',focus);node.addEventListener('focusin',focus);});

initAnimatedImages(reduced);
preloadAmbientVideos(reduced);
const videos=new IntersectionObserver(entries=>entries.forEach(entry=>{const video=entry.target as HTMLVideoElement;if(entry.isIntersecting&&!reduced.matches&&video.muted)video.play().catch(()=>{});else video.pause();}));document.querySelectorAll('video').forEach(v=>videos.observe(v));

// Reuse supplied gallery images for thumbnail selection and zoom. Images inside thumbnail buttons
// ([data-photo-thumbnail], photo-thumbnails.ts) join the zoom gallery but only switch the large photo.
function bindGallery(scope:HTMLElement|null){if(!scope)return;const imgs=Array.from(scope.querySelectorAll<HTMLImageElement>('img[data-photo]'));if(!imgs.length)return;const originals=imgs.map(img=>img.cloneNode() as HTMLImageElement);imgs.forEach(img=>{if(img.closest('[data-photo-thumbnail]'))return;img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','View image');img.style.cursor='zoom-in';img.style.pointerEvents='auto';const show=()=>{gallery=originals;galleryIndex=Math.max(0,originals.findIndex(i=>i.src===img.src));showMedia(img);};img.addEventListener('click',show);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}});});}
document.querySelectorAll<HTMLElement>('[data-photo-gallery]').forEach(bindGallery);

initProductMedia(photo=>showMedia(photo),()=>{gallery=[];galleryIndex=0;});

initStrengthTabs();

initEquipmentTabs();
initPhotoThumbnails();

// Images, headings and buttons use native links. The remaining card
// area follows the same destination without intercepting controls or selection.
document.querySelectorAll<HTMLElement>('[data-news-href]').forEach(card=>{
 card.style.cursor='pointer';
 card.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||(event.target as Element).closest('a,button,input,select,textarea,[role=button]')||getSelection()?.toString())return;
  location.assign(card.dataset.newsHref!);
 });
});

// A single page of supplied records does not create fictitious additional pages.
document.querySelectorAll<HTMLElement>('[data-pagination]').forEach(nav=>{const buttons=Array.from(nav.querySelectorAll<HTMLButtonElement>('[data-page-button]'));buttons.forEach(button=>{const number=Number(button.dataset.pageButton);if(number>1){button.disabled=true;button.setAttribute('aria-disabled','true');}else{button.setAttribute('aria-current','page');button.addEventListener('click',()=>{const u=new URL(location.href);u.searchParams.set('page','1');history.replaceState(null,'',u);(nav.closest<HTMLElement>('[data-pagination-target]')??nav).scrollIntoView({behavior:motion(),block:'start'});});}});});

initCertificateTabs();

initProductSections();
// Missing PDFs are reported explicitly instead of downloading a fabricated file.
document.querySelectorAll<HTMLAnchorElement>('a[href*="request=datasheet"]').forEach(link=>link.addEventListener('click',event=>{if(!modal||!title||!image||!content)return;event.preventDefault();title.textContent='Product Data Sheet';image.hidden=true;content.replaceChildren();const p=document.createElement('p');p.textContent='This data sheet is not available for download. Please contact our team to request the document.';content.append(p);modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next],#media-download').forEach(n=>n.hidden=true);const inquiry=modal.querySelector<HTMLAnchorElement>('[data-preview-inquiry]');if(inquiry)inquiry.href='/contact/?request=datasheet'+(currentModel?'&product='+encodeURIComponent(currentModel):'');modal.showModal();}));
initCaseFilters();
initProductFilter();
initSectionFeedback();
initMotion();
initCertificateCarousels();

// Native anchors remain usable without JavaScript; scripted clicks respect motion preferences.
document.querySelectorAll<HTMLAnchorElement>('[data-back-top]').forEach(link=>link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();window.scrollTo({top:0,left:0,behavior:motion()});
  if(event.detail===0){const menu=document.querySelector<HTMLElement>('.menu-toggle');const target=menu&&getComputedStyle(menu).display!=='none'?menu:document.querySelector<HTMLElement>('#primary-navigation a');target?.focus({preventScroll:true});}
}));
