import { initStrengthTabs } from './strength-tabs';
import { initInspectionDisclosure } from './inspection-disclosure';
import { initSectionFeedback, softenSwap } from './motion-feedback';
import { initFaq } from './faq';
import { initCertificateTabs } from './certificate-tabs';
import { initQualityStepHover } from './quality-step-hover';
import { initEquipmentTabs } from './equipment-tabs';
import { productPath } from '../data/product-links';
import { productCategoryByModel, resolveProductCategory } from '../data/product-categories';
import { initTitleReveal } from './title-reveal';
import { initAnimatedImages, preloadAmbientVideos } from './animated-images';
import { initContentReveal } from './content-reveal';
import { initHeroIntro } from './hero-intro';
import { initProductMedia } from './product-media';
import { initCertificateCarousels } from './certificate-carousel';
import { initProductSectionRange } from './product-section-range';

const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const motion=()=>reduced.matches?'instant':'smooth';
const canvas=document.querySelector<HTMLElement>('.design-canvas');
const page=canvas?.dataset.page??'home';
const currentModel=canvas?.dataset.productModel??'';
// Mobile retains the same banner content in a normal reading order.
if(innerWidth<=800&&canvas){const root=canvas.firstElementChild;const banner=root?.firstElementChild as HTMLElement|null;if(banner){const photo=banner.querySelector<HTMLElement>('[data-image-stage]'),heading=banner.querySelector<HTMLElement>('h1,h2');if(photo&&heading){const paragraphs=Array.from(banner.querySelectorAll<HTMLElement>('p'));const description=paragraphs.find(p=>(p.textContent?.length??0)>100&&!p.textContent?.startsWith('Current Location'));const badge=paragraphs.find(p=>p.textContent?.trim()==='Precision in Every Process.');const action=banner.querySelector<HTMLElement>('[data-action]');const crumb=paragraphs.find(p=>p.textContent?.startsWith('Current Location'));const section=document.createElement('section');section.className='mobile-banner';const copy=document.createElement('div');copy.className='mobile-banner-copy';section.append(photo);if(badge)copy.append(badge);copy.append(heading);if(description)copy.append(description);if(action)copy.append(action);if(crumb)copy.append(crumb);section.append(copy);banner.before(section);banner.hidden=true;}}}
const modal=document.querySelector<HTMLDialogElement>('#media-dialog');
const title=modal?.querySelector<HTMLElement>('#media-dialog-title');
const image=modal?.querySelector<HTMLImageElement>('#media-dialog-image');
const content=modal?.querySelector<HTMLElement>('#media-dialog-content');
let gallery:HTMLImageElement[]=[];let galleryIndex=0;
function showMedia(item:HTMLImageElement){if(!modal||!title||!image||!content)return;const inquiry=modal.querySelector<HTMLAnchorElement>('[data-preview-inquiry]');if(inquiry)inquiry.href=currentModel?'/contact/?product='+encodeURIComponent(currentModel):'/contact/';title.textContent=item.getAttribute('aria-label')?.replace(/^View /,'')??item.alt??'Image preview';image.src=item.currentSrc||item.src;image.alt=item.alt;image.hidden=false;content.replaceChildren();modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next]').forEach(b=>b.hidden=gallery.length<2);const download=modal.querySelector<HTMLAnchorElement>('#media-download');if(download){download.hidden=item.dataset.lightbox!=='certificate'||!!item.closest('[data-certificate-placeholder="true"]');download.href=item.currentSrc||item.src;download.download='certificate-'+(item.src.split('/').at(-1)??'image.png');}softenSwap(image);if(!modal.open)modal.showModal();}
function openImage(item:HTMLImageElement){gallery=Array.from(document.querySelectorAll<HTMLImageElement>('img[data-lightbox]')).filter(img=>!img.closest('[data-certificate-visible="false"]'));galleryIndex=gallery.indexOf(item);showMedia(item);}
document.querySelectorAll<HTMLImageElement>('img[data-lightbox]').forEach(item=>{item.addEventListener('click',()=>openImage(item));item.addEventListener('keydown',event=>{if(event.key==='Enter'||event.key===' '){event.preventDefault();openImage(item);}});});
modal?.addEventListener('close',()=>{gallery=[];galleryIndex=0;content?.querySelectorAll('video').forEach(video=>{video.pause();video.removeAttribute('src');video.load();});content?.querySelectorAll('iframe').forEach(frame=>frame.removeAttribute('src'));content?.replaceChildren();image?.style.removeProperty('transform');delete modal.dataset.mediaKind;modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next],#media-download').forEach(n=>n.hidden=true);});
modal?.querySelector('.dialog-close')?.addEventListener('click',()=>modal.close());
modal?.addEventListener('click',event=>{if(event.target===modal){const r=modal.getBoundingClientRect();if(event.clientX<r.left||event.clientX>r.right||event.clientY<r.top||event.clientY>r.bottom)modal.close();}});
function changeImage(delta:number){if(!gallery.length||modal?.querySelector<HTMLElement>('[data-gallery-next]')?.hidden)return;galleryIndex=(galleryIndex+delta+gallery.length)%gallery.length;showMedia(gallery[galleryIndex]);}
modal?.querySelector('[data-gallery-prev]')?.addEventListener('click',()=>changeImage(-1));modal?.querySelector('[data-gallery-next]')?.addEventListener('click',()=>changeImage(1));modal?.addEventListener('keydown',event=>{if(event.key==='ArrowLeft')changeImage(-1);if(event.key==='ArrowRight')changeImage(1);});
const products=(window as any).jingyuanProducts??[];
// One-time counters preserve their measured space during playback.
const counters=new IntersectionObserver(entries=>entries.forEach(entry=>{if(!entry.isIntersecting)return;const node=entry.target as HTMLElement;const text=node.dataset.counter??node.textContent??'';const end=parseInt(text,10);counters.unobserve(node);if(reduced.matches||!Number.isFinite(end))return;const width=node.getBoundingClientRect().width;node.style.minWidth=width+'px';const start=performance.now(),suffix=text.includes('+')?'+':'';const animate=(now:number)=>{const t=Math.min(1,(now-start)/850);node.textContent=Math.round(end*(1-(1-t)**3)).toString().padStart(text.startsWith('0')?2:1,'0')+suffix;if(t<1)requestAnimationFrame(animate);else{node.textContent=text;node.style.removeProperty('min-width');}};requestAnimationFrame(animate);}),{threshold:.3});
document.querySelectorAll<HTMLElement>('[data-counter]').forEach(n=>counters.observe(n));
// Explicit query navigation is shared by home, category filters and search.
const cards=Array.from(document.querySelectorAll<HTMLElement>('[data-catalog-card]'));
if(innerWidth<=800){cards.forEach(card=>{const product=products.find((p:any)=>(card.dataset.catalogModel??'').includes(p.model));const photo=card.querySelector<HTMLElement>('[data-image-stage]');const model=Array.from(card.querySelectorAll<HTMLElement>('p,h2,a')).find(p=>p.textContent?.trim()===product?.model);const more=card.querySelector<HTMLElement>('[data-action-kind=text]');if(!product||!photo||!model||!more)return;const type=model.previousElementSibling as HTMLElement|null;const tag=Array.from(card.querySelectorAll<HTMLElement>('p')).find(p=>p!==type&&!p.contains(model)&&p.textContent?.trim()===product.tag);const visual=document.createElement('div');visual.className='mobile-product-visual';visual.append(photo);const plus=document.createElement('a');plus.href=productPath(product.model);plus.className='mobile-product-plus';plus.textContent='+';plus.setAttribute('aria-label','View '+product.model);visual.append(plus);const dl=document.createElement('dl');dl.className='mobile-product-specifications';product.specs.forEach(([key,value]:string[])=>{const r=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=key;dd.textContent=value;r.append(dt,dd);dl.append(r);});card.replaceChildren(visual);if(tag)card.append(tag);if(type)card.append(type);card.append(model,dl,more);card.classList.add('mobile-catalog-card');});}
document.querySelectorAll<HTMLElement>('[data-product-href]').forEach(card=>card.addEventListener('click',event=>{if((event.target as Element).closest('a,button,input,select,textarea,[role=button]')||getSelection()?.toString()||event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;location.href=card.dataset.productHref!;}));
let filter='';const query=new URLSearchParams(location.search);
const normalize=(value:string)=>value.toLowerCase().replace(/(\d)[×x*](?=\d)/g,'$1 ').replace(/[^a-z0-9]+/g,' ').trim();
let catalogGrid:HTMLElement|null=null,initialGridHeight=0;
const shiftedSlots:{node:HTMLElement;top:number}[]=[];const resizedSlots:{node:HTMLElement;height:number}[]=[];
function prepareCatalog(){if(catalogGrid||!cards.length||page!=='products/category')return;let common=cards[0].parentElement;while(common&&!cards.every(c=>common!.contains(c)))common=common.parentElement;if(!common)return;catalogGrid=common;const unit=innerWidth/1920;initialGridHeight=common.getBoundingClientRect().height/unit;const section=document.querySelector<HTMLElement>('[data-slot-id="284:156"]');const first=document.querySelector<HTMLElement>('[data-slot-id="284:152"]');if(innerWidth>800&&canvas&&section&&first){[canvas,section,first].forEach(node=>resizedSlots.push({node,height:node.getBoundingClientRect().height/unit}));const siblings=Array.from(section.firstElementChild?.children??[]) as HTMLElement[];siblings.filter(n=>parseFloat(getComputedStyle(n).top)/unit>2150).forEach(node=>shiftedSlots.push({node,top:parseFloat(getComputedStyle(node).top)/unit}));const footer=document.querySelector<HTMLElement>('[data-slot-id="271:363"]');if(footer)shiftedSlots.push({node:footer,top:6458});}common.replaceChildren(...cards);Object.assign(common.style,{display:'grid',gridTemplateColumns:'repeat(3,minmax(0,1fr))',gap:'calc(30 * var(--u))',alignItems:'start',position:'relative'});}
function runCatalog(value:string,categoryFilter=false){prepareCatalog();filter=value;const category=categoryFilter?resolveProductCategory(value):undefined;const needle=normalize(value);let count=0;cards.forEach(card=>{const model=products.find((p:any)=>(card.dataset.catalogModel??'').includes(p.model));const text=normalize((card.dataset.catalogCard??'')+' '+(model?.keywords??''));const words=needle.split(' ').filter(w=>w.length>0&&!['and','or','the','for','a','an'].includes(w));const match=categoryFilter?!!category&&productCategoryByModel[model?.model??'']===category:!needle||text.includes(needle)||(words.length>0&&words.every(w=>text.includes(w)));card.hidden=!match;if(match)count++;});if(catalogGrid){let status=catalogGrid.querySelector<HTMLElement>('.catalog-status');if(!status){status=document.createElement('p');status.className='catalog-status';status.style.cssText='position:absolute;left:0;top:calc(-30 * var(--u));margin:0;padding:0';status.setAttribute('role','status');catalogGrid.append(status);}status.textContent=count?`${count} matching products.`:categoryFilter?'No products in this category are currently available.':'No matching products. Try YJV, MI or KVV.';status.hidden=!value;if(innerWidth>800){const unit=innerWidth/1920,categoryHeight=document.querySelector<HTMLElement>('[data-category-filter]')?.parentElement?.getBoundingClientRect().height??0,resultHeight=Math.max(catalogGrid.getBoundingClientRect().height,categoryHeight),delta=initialGridHeight-resultHeight/unit;shiftedSlots.forEach(({node,top})=>node.style.top=`calc(${top-delta} * var(--u))`);resizedSlots.forEach(({node,height})=>node.style.height=`calc(${height-delta} * var(--u))`);}}return count;}
if(cards.length&&query.get('q'))runCatalog(query.get('q')!);
function selectCatalogCategory(value:string){
 const category=resolveProductCategory(value)??value;
 document.querySelectorAll<HTMLElement>('[data-category-filter]').forEach(button=>button.setAttribute('aria-pressed',String(resolveProductCategory(button.dataset.categoryFilter??'')===category)));
 const breadcrumb=document.querySelector<HTMLElement>('[data-node-id="271:161"]');
 if(breadcrumb)breadcrumb.textContent=`Current Location: Home > Products > ${category}`;
 return runCatalog(category,true);
}
if(cards.length&&query.get('category'))selectCatalogCategory(query.get('category')!);
document.querySelectorAll<HTMLButtonElement>('[data-category-filter]').forEach(button=>button.addEventListener('click',()=>{const value=resolveProductCategory(button.dataset.categoryFilter!)??button.dataset.categoryFilter!;selectCatalogCategory(value);const url=new URL(location.href);url.searchParams.set('category',value);url.searchParams.delete('q');history.replaceState(null,'',url);}));
document.querySelectorAll<HTMLButtonElement>('[data-case-filter]').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('[data-case-filter]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));const words=normalize(button.dataset.caseFilter!).split(' ').filter(w=>w.length>2);document.querySelectorAll<HTMLElement>('[data-case-card]').forEach(card=>card.hidden=!words.every(w=>normalize(card.dataset.caseCard??'').includes(w)));const visible=Array.from(document.querySelectorAll<HTMLElement>('[data-case-card]')).filter(c=>!c.hidden).length;const grid=document.querySelector<HTMLElement>('[data-node-id=\"242:434\"]');if(grid)grid.hidden=visible===0;let status=document.querySelector<HTMLElement>('.case-filter-status');if(!status&&canvas){status=document.createElement('p');status.className='case-filter-status';status.setAttribute('role','status');status.style.cssText='position:absolute;left:calc(120 * var(--u));top:calc(995 * var(--u));width:calc(1680 * var(--u));padding:calc(40 * var(--u));font-size:calc(18 * var(--u));background:white';(canvas.firstElementChild??canvas).append(status);}if(status){status.hidden=visible>0;status.textContent='No case studies in this category are currently available.';}if(innerWidth>800&&canvas){const delta=visible?0:2144;const footer=document.querySelector<HTMLElement>('[data-node-id=\"271:368\"]');if(footer)footer.style.top=`calc(${3521-delta} * var(--u))`;canvas.style.height=`calc(${4871-delta} * var(--u))`;['243:435','244:447'].forEach(id=>{const n=document.querySelector<HTMLElement>(`[data-node-id=\"${id}\"]`);if(n)n.hidden=!visible;});}const url=new URL(location.href);url.searchParams.set('sector',button.dataset.caseFilter!);history.replaceState(null,'',url);}));
initFaq();
// Forms keep all customer input when no receiving endpoint has been configured.
const enquiryKeys:Record<string,string>={'name':'name','full-name':'name','email':'email','email-address':'email','company':'company','company-name':'company','mobile':'mobile','phone-whatsapp':'mobile','message':'message'};
document.querySelectorAll<HTMLFormElement>('[data-inquiry-form]').forEach(form=>{const fields=Array.from(form.querySelectorAll<HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement>('[data-field]'));const draftKey=(field:HTMLInputElement|HTMLSelectElement|HTMLTextAreaElement)=>{const productField=['product-model','rated-voltage','conductor-material','core-number','conductor-cross-section','required-quantity','message'].includes(field.name);return (form.dataset.draftKey??'jingyuan-inquiry')+'-'+field.name+(currentModel&&productField?'-'+currentModel:'');};fields.forEach(field=>{const key=draftKey(field);try{field.value=sessionStorage.getItem(key)??field.value;}catch{}field.addEventListener('input',()=>{try{sessionStorage.setItem(key,field.value);}catch{}});});const model=fields.find(f=>/model/i.test(f.name));if(model&&(currentModel||query.get('product')||!model.value))model.value=currentModel||query.get('product')||'';const note=fields.find(f=>f.tagName==='TEXTAREA');if(note&&query.get('product')&&!note.value.includes(query.get('product')!))note.value=`Product: ${query.get('product')}\n${note.value}`;if(note&&!model&&currentModel&&!note.value)note.value=`Product: ${currentModel}\n`;if(note&&query.get('request')&&!note.value)note.value=`Request: ${query.get('request')}`;
 form.addEventListener('submit',async event=>{event.preventDefault();if(!form.reportValidity())return;let status=form.querySelector<HTMLElement>('.inquiry-status');if(!status){status=document.createElement('p');status.className='inquiry-status';status.setAttribute('role','status');form.append(status);}if(innerWidth>800&&!form.closest('dialog')){const submitElement=form.querySelector<HTMLElement>('[type=submit]');let submitBox=submitElement?.getBoundingClientRect();if(submitBox&&!submitBox.width)submitBox=submitElement?.querySelector<HTMLElement>('[data-button-background]')?.getBoundingClientRect();let anchor:HTMLElement|null=form;while(anchor&&(getComputedStyle(anchor).display==='contents'||getComputedStyle(anchor).position==='static'))anchor=anchor.parentElement;const anchorBox=anchor?.getBoundingClientRect();if(submitBox&&anchorBox){status.style.cssText=`position:absolute;left:${submitBox.left-anchorBox.left}px;top:${submitBox.bottom-anchorBox.top+12}px;width:${submitBox.width}px;z-index:4`;}}const submit=form.querySelector<HTMLButtonElement>('[type=submit]');if(submit)submit.disabled=true;status.textContent='Sending your inquiry…';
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

// Reuse supplied gallery images for thumbnail selection and zoom.
const byId=(id:string)=>document.querySelector<HTMLElement>(`[data-node-id="${id}"]`);
function bindGallery(scope:HTMLElement|null){if(!scope)return;const all=Array.from(scope.querySelectorAll<HTMLImageElement>('img[data-photo]'));const imgs=all.filter(img=>{const stage=img.closest('[data-image-stage]');return !stage||all.filter(i=>i.closest('[data-image-stage]')===stage).at(-1)===img;});if(!imgs.length)return;const originals=imgs.map(img=>img.cloneNode() as HTMLImageElement);imgs.forEach(img=>{img.tabIndex=0;img.setAttribute('role','button');img.setAttribute('aria-label','View image');img.style.cursor='zoom-in';img.style.pointerEvents='auto';const show=()=>{gallery=originals;galleryIndex=Math.max(0,originals.findIndex(i=>i.src===img.src));showMedia(img);};img.addEventListener('click',show);img.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();show();}});});}
if(page==='applications/project'){bindGallery(byId('269:585'));bindGallery(byId('252:135'));}
if(page==='quality-manufacturing')bindGallery(byId('343:9'));
if(page==='about')bindGallery(byId('353:10'));
if(page.startsWith('products/jy-')){bindGallery(byId('300:58'));bindGallery(byId('298:31'));}
function thumbnailGroup(scope:HTMLElement|null){if(!scope)return;const imgs=Array.from(scope.querySelectorAll<HTMLImageElement>('img[data-photo]'));if(imgs.length<2)return;const main=imgs[0];imgs.slice(1).forEach(thumb=>{thumb.tabIndex=0;thumb.setAttribute('role','button');thumb.setAttribute('aria-label','Show selected image');thumb.style.cursor='pointer';thumb.style.pointerEvents='auto';const select=(event?:Event)=>{event?.stopImmediatePropagation();main.src=thumb.src;main.style.objectFit='cover';main.style.width='100%';main.style.height='100%';main.style.left='0';main.style.top='0';softenSwap(main);imgs.slice(1).forEach(t=>t.classList.toggle('gallery-active',t===thumb));};thumb.addEventListener('click',select,{capture:true});thumb.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();select(e);}},{capture:true});});}
if(page==='quality-manufacturing')thumbnailGroup(byId('326:2'));if(page==='applications/project')thumbnailGroup(byId('269:585'));

initProductMedia(photo=>showMedia(photo),()=>{gallery=[];galleryIndex=0;});

initStrengthTabs();

// Existing inspection descriptions open without introducing new technical claims.
if(page==='quality-manufacturing'){initInspectionDisclosure(byId('326:28'));
 initQualityStepHover();
}
initEquipmentTabs();

// Images, headings and buttons use native links. The remaining card
// area follows the same destination without intercepting controls or selection.
document.querySelectorAll<HTMLElement>('[data-news-href],[data-category-href]').forEach(card=>{
 card.style.cursor='pointer';
 card.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||(event.target as Element).closest('a,button,input,select,textarea,[role=button]')||getSelection()?.toString())return;
  location.assign((card.dataset.newsHref??card.dataset.categoryHref)!);
 });
});

// A single page of supplied records does not create fictitious additional pages.
document.querySelectorAll<HTMLElement>('[data-pagination]').forEach(nav=>{const buttons=Array.from(nav.querySelectorAll<HTMLButtonElement>('[data-page-button]'));buttons.forEach(button=>{const number=Number(button.dataset.pageButton);if(number>1){button.disabled=true;button.setAttribute('aria-disabled','true');}else{button.setAttribute('aria-current','page');button.addEventListener('click',()=>{const u=new URL(location.href);u.searchParams.set('page','1');history.replaceState(null,'',u);(cards[0]??canvas)?.scrollIntoView({behavior:motion(),block:'start'});});}});});

initCertificateTabs();

// Sticky positioning is CSS-only; this observer only marks the current section.
const productSectionNav=document.querySelector<HTMLElement>('[data-product-section-nav]');
if(productSectionNav){
 const links=Array.from(productSectionNav.querySelectorAll<HTMLAnchorElement>('a'));
 const visible=new Set<HTMLElement>();
 const mark=(id:string)=>links.forEach(link=>{
  if(link.hash===`#${id}`)link.setAttribute('aria-current','location');
  else link.removeAttribute('aria-current');
 });
 links.forEach(link=>link.addEventListener('click',()=>mark(link.hash.slice(1))));
 const observer=new IntersectionObserver(entries=>{
  entries.forEach(entry=>{if(entry.isIntersecting)visible.add(entry.target as HTMLElement);else visible.delete(entry.target as HTMLElement);});
  const first=Array.from(visible).sort((a,b)=>Number(a.id.split('-').at(-1))-Number(b.id.split('-').at(-1)))[0];
  if(first)mark(first.id);
 },{rootMargin:'-16% 0px -60% 0px'});
 document.querySelectorAll<HTMLElement>('[id^="product-section-"]').forEach(section=>observer.observe(section));
 initProductSectionRange(productSectionNav);
}
// Missing PDFs are reported explicitly instead of downloading a fabricated file.
document.querySelectorAll<HTMLAnchorElement>('a[href*="request=datasheet"]').forEach(link=>link.addEventListener('click',event=>{if(!modal||!title||!image||!content)return;event.preventDefault();title.textContent='Product Data Sheet';image.hidden=true;content.replaceChildren();const p=document.createElement('p');p.textContent='This data sheet is not available for download. Please contact our team to request the document.';content.append(p);modal.querySelectorAll<HTMLElement>('[data-gallery-prev],[data-gallery-next],#media-download').forEach(n=>n.hidden=true);const inquiry=modal.querySelector<HTMLAnchorElement>('[data-preview-inquiry]');if(inquiry)inquiry.href='/contact/?request=datasheet'+(currentModel?'&product='+encodeURIComponent(currentModel):'');modal.showModal();}));
if(page==='applications'&&query.get('sector')){const term=normalize(query.get('sector')!);const choice=Array.from(document.querySelectorAll<HTMLButtonElement>('[data-case-filter]')).find(b=>{const label=normalize(b.dataset.caseFilter??'');return label===term||term.startsWith(label);});choice?.click();}
initSectionFeedback();
initHeroIntro();
initContentReveal();
initTitleReveal();
initCertificateCarousels();

// Native anchors remain usable without JavaScript; scripted clicks respect motion preferences.
document.querySelectorAll<HTMLAnchorElement>('[data-back-top]').forEach(link=>link.addEventListener('click',event=>{
  if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey||event.button!==0)return;
  event.preventDefault();window.scrollTo({top:0,left:0,behavior:motion()});
  if(event.detail===0){const menu=document.querySelector<HTMLElement>('.menu-toggle');const target=menu&&getComputedStyle(menu).display!=='none'?menu:document.querySelector<HTMLElement>('#primary-navigation a');target?.focus({preventScroll:true});}
}));
