import assert from 'node:assert/strict';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[],results=[];
const frames=p=>p.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
const open=async(p,path)=>{await p.goto('http://127.0.0.1:4321'+path,{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images).map(async image=>{image.loading='eager';await image.decode().catch(()=>{});}));});};
const box=p=>p.locator('[data-product-section-nav]').evaluate(n=>{
 const r=n.getBoundingClientRect();return{x:r.x,y:r.y,w:r.width,h:r.height,offset:parseFloat(getComputedStyle(n).top),height:document.documentElement.scrollHeight};
});
try{
 for(const width of [1920,1280,390])for(const model of ['jy-yjv-3x25','jy-mi-3x10','jy-kvv-10x1-5']){
  const p=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));
  await open(p,`/products/${model}/`);
  assert.equal(await p.locator('[data-product-section-nav]').count(),1);
  assert.equal(await p.locator('.product-section-sticky').count(),0);
  const original=await box(p),threshold=original.y-original.offset;
  if(width>800){assert.ok(Math.abs(original.y-1632*width/1920)<1);assert.ok(Math.abs(original.h-60*width/1920)<1);}
  // A direct jump over the final section must also hide the bar.
  await p.evaluate(()=>scrollTo({top:document.documentElement.scrollHeight,behavior:'instant'}));await frames(p);
  assert.equal(await p.locator('[data-product-section-nav]').getAttribute('data-product-section-ended'),'true');
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await frames(p);
  assert.equal(await p.locator('[data-product-section-nav]').getAttribute('data-product-section-ended'),'false');
  // Check every frame around the boundary in both directions, not only the final pinned state.
  for(const delta of [...Array.from({length:21},(_,i)=>i*2-20),...Array.from({length:21},(_,i)=>20-i*2)]){
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),threshold+delta);await frames(p);
   const rect=await box(p),scroll=await p.evaluate(()=>scrollY);
   assert.ok(Math.abs(rect.y-Math.max(original.y-scroll,original.offset))<1.1,JSON.stringify({width,delta,rect}));
   for(const key of ['x','w','h','height'])assert.equal(rect[key],original[key]);
  }
  // Native anchors keep all nine destinations below both the site header and section bar.
  const links=p.locator('[data-product-section-nav] a');
  for(let i=0;i<9;i++){
   await links.nth(i).click();await frames(p);
   assert.equal(await p.evaluate(()=>location.hash),`#product-section-${i}`);
   const target=p.locator(`#product-section-${i}`),r=await target.boundingBox(),nav=await box(p);
   assert.ok(r.y>=nav.y+nav.h-1,JSON.stringify({width,i,target:r.y,nav}));
   assert.equal(await links.nth(i).getAttribute('aria-current'),'location');
   assert.equal(await links.nth(i).evaluate(n=>getComputedStyle(n).color),'rgb(224, 69, 45)');
  }
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
  if(width===390){const nav=p.locator('[data-product-section-nav]');assert.ok(await nav.evaluate(n=>n.scrollWidth>n.clientWidth));await nav.evaluate(n=>n.scrollLeft=n.scrollWidth);assert.ok(await nav.evaluate(n=>n.scrollLeft>0));}
  // Focused native links activate with Enter; the bar remains usable after returning upward.
  await links.nth(0).focus();await p.keyboard.press('Enter');await frames(p);assert.equal(await p.evaluate(()=>location.hash),'#product-section-0');
  // Hide after the final inquiry block, then restore when scrolling back into details.
  const end=await p.locator('#product-section-8').evaluate(n=>n.getBoundingClientRect().bottom+scrollY);
  const cutoff=end-original.offset-original.h;
  for(const delta of [-10,10,180,10,-10]){
   await p.evaluate(y=>scrollTo({top:y,behavior:'instant'}),cutoff+delta);await frames(p);
   const state=await p.locator('[data-product-section-nav]').evaluate(n=>({ended:n.dataset.productSectionEnded,visibility:getComputedStyle(n).visibility,inert:n.inert}));
   assert.deepEqual(state,{ended:String(delta>0),visibility:delta>0?'hidden':'visible',inert:delta>0},{width,model,delta});
   const current=await box(p);for(const key of ['x','w','h','height'])assert.equal(current[key],original[key]);
  }
  results.push({width,model,boundarySamples:42,links:9,endSamples:5});await p.close();
 }
 const noJS=await browser.newPage({viewport:{width:390,height:900},javaScriptEnabled:false,reducedMotion:'reduce'});
 await open(noJS,'/products/jy-yjv-3x25/');await noJS.locator('[data-product-section-nav] a').nth(2).click();assert.ok(noJS.url().endsWith('#product-section-2'));assert.equal(await noJS.locator('[data-product-section-nav]').evaluate(n=>getComputedStyle(n).position),'sticky');await noJS.close();
 const normal=await browser.newPage({viewport:{width:1920,height:1000}});await open(normal,'/products/jy-yjv-3x25/');await normal.locator('[data-product-section-nav] a').nth(4).click();await normal.waitForFunction(()=>Math.abs(document.querySelector('#product-section-4').getBoundingClientRect().top-160)<2);await normal.screenshot({path:'/private/tmp/jingyuan-qa/product-sections-pinned.png'});const cutoff=await normal.evaluate(()=>{const nav=document.querySelector('[data-product-section-nav]'),end=document.querySelector('#product-section-8');return end.getBoundingClientRect().bottom+scrollY-parseFloat(getComputedStyle(nav).top)-nav.offsetHeight;});
 await normal.evaluate(y=>scrollTo({top:y,behavior:'instant'}),cutoff+32);await normal.waitForFunction(()=>getComputedStyle(document.querySelector('[data-product-section-nav]')).visibility==='hidden');await normal.screenshot({path:'/private/tmp/jingyuan-qa/product-sections-ended.png'});
 await normal.evaluate(y=>scrollTo({top:y,behavior:'instant'}),cutoff-32);await normal.waitForFunction(()=>getComputedStyle(document.querySelector('[data-product-section-nav]')).opacity==='1');await normal.screenshot({path:'/private/tmp/jingyuan-qa/product-sections-returned.png'});await normal.close();
 assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,boundarySamples:results.length*42,anchorDestinations:results.length*9,endBoundarySamples:results.length*5,noJS:true,normalMotion:true,errors}));
}finally{await browser.close();}
