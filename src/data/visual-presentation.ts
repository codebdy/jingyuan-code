// Presentation-only corrections for the imported Products artwork. Never change page copy.
const productVisuals = new Set(['271:18','271:41','271:54','271:69','271:95','271:108']);
const textOf=(node:any):string=>typeof node==='string'?node.trim():(node.children??[]).map(textOf).join('');
const photos=(node:any):any[]=>typeof node==='string'?[]:[...(node.tag==='img'&&node.attrs?.['data-photo']!==undefined?[node]:[]),...(node.children??[]).flatMap(photos)];

export function refinePresentation(source:any, page:string){
 const root=structuredClone(source);
 const visit=(node:any)=>{
  if(typeof node==='string')return;
  const attrs=node.attrs??={},id=attrs['data-node-id'];
  if(node.tag==='p'&&[14,16].includes(Number(node.style?.['--design-font'])))attrs['data-polished-copy']='';
  const images=photos(node);
  // Product visuals: remove nested crop scaffolding when it holds one unique image and no copy.
  if(page==='products'&&productVisuals.has(id)&&!textOf(node)&&new Set(images.map(i=>i.attrs.src)).size===1){
   const image=structuredClone(images[0]);
   image.attrs['data-polished-product-photo']='';
   const position='50% 50%';
   image.style={position:'absolute',inset:'0',display:'block',width:'100%',height:'100%',maxWidth:'none',objectFit:'contain',objectPosition:position,
    '--native-position':'absolute','--native-display':'block','--native-inset':'0','--native-left':'0','--native-right':'0','--native-top':'0','--native-bottom':'0','--native-width':'100%','--native-height':'100%','--native-object-fit':'contain','--native-object-position':position};
   attrs['data-polished-product-visual']='';
   node.children=[image];
  }
  for(const child of node.children??[])visit(child);
 };
 visit(root);return root;
}
