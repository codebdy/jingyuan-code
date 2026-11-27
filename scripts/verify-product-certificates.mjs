import assert from 'node:assert/strict';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[],results=[];
const pause=p=>p.waitForTimeout(450);
const open=async(p,model)=>{await p.goto(`http://127.0.0.1:4321/products/${model}/`,{waitUntil:'networkidle'});await p.evaluate(async()=>{await document.fonts.ready;await Promise.all(Array.from(document.images).map(async image=>{image.loading='eager';await image.decode().catch(()=>{});}));});};
const scroll=p=>p.locator('[data-product-certificate-carousel]').evaluate(n=>n.scrollLeft);
try{
 for(const width of [1920,1280,390])for(const [model,value] of [['jy-yjv-3x25','XLPE'],['jy-mi-3x10','Mineral Insulation'],['jy-kvv-10x1-5','PVC']]){
  const p=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));await open(p,model);
  const cell=p.locator('[data-product-insulation-cell]'),label=p.locator('[data-node-id="300:391"]'),text=p.locator('[data-node-id="300:415"]');
  assert.equal(await text.count(),1);assert.equal(await text.innerText(),value);assert.equal(await cell.locator('[data-node-id="300:415"]').count(),1);
  await cell.scrollIntoViewIfNeeded();const c=await cell.boundingBox(),v=await text.boundingBox(),l=await label.boundingBox();
  assert.ok(v.y>=c.y-.5&&v.y+v.height<=c.y+c.height+.5);assert.ok(Math.abs(v.y-l.y)<1);assert.ok(Math.abs(v.height-l.height)<1);
  const rail=p.locator('[data-product-certificate-carousel]');await rail.scrollIntoViewIfNeeded();assert.equal(await rail.locator('.certificate-carousel-group').first().locator('[data-cert-card]').count(),4);assert.equal(await rail.locator('[data-carousel-copy]').isHidden(),true);
  assert.equal(await rail.evaluate(n=>n.scrollWidth>n.clientWidth),true);const initial=await scroll(p);await pause(p);assert.equal(await scroll(p),initial);
  await rail.evaluate(n=>n.scrollLeft=100);assert.ok(await scroll(p)>0);
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);results.push({width,model,insulation:value});await p.close();
 }
 for(const width of [1920,390]){
  const p=await browser.newPage({viewport:{width,height:1000}});p.on('pageerror',e=>errors.push(e.message));await open(p,'jy-mi-3x10');const rail=p.locator('[data-product-certificate-carousel]');await rail.scrollIntoViewIfNeeded();await p.mouse.move(2,2);
  await p.waitForFunction(()=>document.querySelector('[data-product-certificate-carousel]').scrollLeft>15);const before=await scroll(p);await pause(p);assert.ok(await scroll(p)>before+5);
  await rail.hover();await pause(p);const held=await scroll(p);await pause(p);assert.equal(await scroll(p),held);
  await p.mouse.move(2,2);await pause(p);assert.ok(await scroll(p)>held+5);
  await rail.focus();await pause(p);const focused=await scroll(p);await pause(p);assert.equal(await scroll(p),focused);await rail.evaluate(n=>n.blur());
  // Start immediately before the repeated sequence boundary, then verify a continuous loop.
  await rail.hover();const distance=await rail.evaluate(n=>{const g=n.querySelectorAll('.certificate-carousel-group');return g[1].offsetLeft-g[0].offsetLeft;});await rail.evaluate((n,d)=>n.scrollLeft=d-4,distance);await p.mouse.move(2,2);await pause(p);assert.ok(await scroll(p)<30);
  await rail.hover();await rail.evaluate((n,d)=>n.scrollLeft=d+20,distance);const copyImage=rail.locator('[data-carousel-copy] img').first();await copyImage.click();assert.equal(await p.locator('#media-dialog').evaluate(n=>n.open),true);assert.equal(await rail.getAttribute('data-carousel-paused'),'true');assert.equal(await rail.locator('[data-carousel-copy] img[data-lightbox]').count(),0);assert.equal(await rail.locator('[data-carousel-copy] [tabindex="0"]').count(),0);await p.keyboard.press('Escape');
  await p.mouse.move(2,2);await p.evaluate(()=>document.activeElement?.blur());await pause(p);const resumed=await scroll(p);await p.waitForFunction(x=>document.querySelector('[data-product-certificate-carousel]').scrollLeft!==x,resumed);
  await p.evaluate(()=>scrollTo({top:0,behavior:'instant'}));await pause(p);const outside=await scroll(p);await pause(p);assert.equal(await scroll(p),outside);
  await p.emulateMedia({reducedMotion:'reduce'});await rail.locator('[data-carousel-copy]').waitFor({state:'hidden'});await rail.scrollIntoViewIfNeeded();await pause(p);const reduced=await scroll(p);await pause(p);assert.equal(await scroll(p),reduced);
  await p.emulateMedia({reducedMotion:'no-preference'});await p.mouse.move(2,2);await p.waitForFunction(()=>document.querySelector('[data-product-certificate-carousel]').dataset.carouselPaused==='false');const restarted=await scroll(p);await p.waitForFunction(x=>document.querySelector('[data-product-certificate-carousel]').scrollLeft!==x,restarted);
  await p.close();results.push({width,autoplay:true,hover:true,focus:true,loop:true,cloneLightbox:true,offscreen:true,motionChange:true});
 }
 const noJS=await browser.newPage({javaScriptEnabled:false,viewport:{width:390,height:900}});await open(noJS,'jy-mi-3x10');assert.equal(await noJS.locator('[data-node-id="300:415"]').innerText(),'Mineral Insulation');assert.equal(await noJS.locator('[data-product-certificate-carousel] [data-cert-card]').count(),4);await noJS.close();assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,noJS:true,errors}));
}finally{await browser.close();}
