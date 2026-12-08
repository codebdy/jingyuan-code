// Presentation-only corrections for the imported artwork. Never change page copy.
const photoHeroes = new Set(['345:21','305:769','363:1516']);
const productVisuals = new Set(['271:18','271:41','271:54','271:69','271:95','271:108']);
const textOf=(node:any):string=>typeof node==='string'?node.trim():(node.children??[]).map(textOf).join('');
const photos=(node:any):any[]=>typeof node==='string'?[]:[...(node.tag==='img'&&node.attrs?.['data-photo']!==undefined?[node]:[]),...(node.children??[]).flatMap(photos)];

export function refinePresentation(source:any, page:string){
 const root=structuredClone(source);
 const visit=(node:any,inDocument=false)=>{
  if(typeof node==='string')return;
  const attrs=node.attrs??={},id=attrs['data-node-id'];
  if(page==='about'){
   if(id==='356:327')attrs['data-order-flow']='';
   if(['356:328','356:335','356:342','356:349','356:356'].includes(id))attrs['data-order-step']='';
   if(['356:329','356:336','356:343','356:350','356:357'].includes(id))attrs['data-order-step-content']='';
   if(['356:330','356:337','356:344','356:351','356:358'].includes(id))attrs['data-order-number']='';
   if(['356:334','356:341','356:348','356:355'].includes(id))attrs['data-order-connector']='';
  }
  if(attrs['data-company-industry-icon']!==undefined)node.style['--native-object-fit']='cover';
  if(node.tag==='p'&&[14,16].includes(Number(node.style?.['--design-font'])))attrs['data-polished-copy']='';
  inDocument ||= attrs['data-company-document']!==undefined;
  if(inDocument&&Number(node.style?.['--design-font'])===18)attrs['data-document-title']='';
  if(inDocument&&Number(node.style?.['--design-font'])===12)attrs['data-document-validity']='';
  const images=photos(node);
  const isStage=attrs['data-image-stage']!==undefined;
  const realStage=isStage&&images.length&&images.every(i=>i.attrs.src.startsWith('/company/'));
  const productStage=page==='products'&&productVisuals.has(id);
  // Remove nested crop scaffolding only when it contains one unique image and no copy.
  if((realStage||productStage)&&!textOf(node)&&new Set(images.map(i=>i.attrs.src)).size===1){
   const image=structuredClone(images[0]);
   image.attrs[productStage?'data-polished-product-photo':'data-polished-photo']='';
   if(photoHeroes.has(id)){
    attrs['data-company-photo-hero']='';image.attrs.loading='eager';image.attrs.fetchpriority='high';
   }
   const position=photoHeroes.has(id)?'50% 55%':'50% 50%';
   image.style={position:'absolute',inset:'0',display:'block',width:'100%',height:'100%',maxWidth:'none',objectFit:productStage?'contain':'cover',objectPosition:position,
    '--native-position':'absolute','--native-display':'block','--native-inset':'0','--native-left':'0','--native-right':'0','--native-top':'0','--native-bottom':'0','--native-width':'100%','--native-height':'100%','--native-object-fit':productStage?'contain':'cover','--native-object-position':position};
   attrs[productStage?'data-polished-product-visual':'data-polished-photo-frame']='';
   node.children=[image];
  }
  if(node.tag==='img'&&attrs.src?.startsWith('/company/')){
   attrs['data-polished-photo']='';
   node.style.objectFit='cover';node.style['--native-object-fit']='cover';
  }
  for(const child of node.children??[])visit(child,inDocument);
 };
 visit(root);return root;
}
