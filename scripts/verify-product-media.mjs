import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const models=[['jy-yjv-3x25','JY-YJV-3×25','6f2c7.png'],['jy-mi-3x10','JY-MI-3×10','865b8.png'],['jy-kvv-10x1-5','JY-KVV-10×1.5','2dcd5.png']];
const b=await chromium.launch({channel:'chrome',headless:true}),errors=[],results=[],base='http://127.0.0.1:4321',out='/private/tmp/jingyuan-qa';
const open=async(p,slug)=>{await p.goto(`${base}/products/${slug}/`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);await p.locator('[data-product-main-media]').scrollIntoViewIfNeeded();await p.locator('[data-product-main-media] img[data-photo]').evaluate(n=>n.decode());};
try{
 for(const width of [1920,1280,390]){
  const p=await b.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));
  for(const [slug,model,file] of models){
   await open(p,slug);const scope=p.locator('[data-product-main-media]'),zoom=scope.locator('[data-product-zoom]'),video=scope.locator('[data-product-video]');
   const boxes=await scope.evaluate(n=>{const rect=e=>{const r=e.getBoundingClientRect();return{x:r.x+scrollX,y:r.y+scrollY,w:r.width,h:r.height}};return{frame:rect(n),stage:rect(n.querySelector('[data-image-stage]')),buttons:[...n.querySelectorAll('button')].map(rect),overflow:document.documentElement.scrollWidth>innerWidth}});
   assert.equal(boxes.buttons.length,2);assert.equal(boxes.overflow,false);boxes.buttons.forEach(r=>{assert.ok(r.x>=boxes.frame.x&&r.x+r.w<=boxes.frame.x+boxes.frame.w);assert.ok(r.y>=boxes.frame.y&&r.y+r.h<=boxes.frame.y+boxes.frame.h);assert.ok(r.w>=44&&r.h>=44)});
   if(width>800){const u=width/1920;for(const [key,val]of Object.entries({x:1006*u,y:328*u,w:620*u,h:522*u}))assert.ok(Math.abs(boxes.stage[key]-val)<.2,`${width} ${slug} ${key}: ${boxes.stage[key]} / ${val}`)}
   await video.hover();assert.equal(await video.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(224, 69, 45)');
   await zoom.click();assert.equal(await p.locator('#media-dialog').evaluate(n=>n.open),true);assert.equal(await p.locator('#media-dialog-title').innerText(),`${model} — Product Image`);
   assert.ok((await p.locator('#media-dialog-image').getAttribute('src')).endsWith(file));assert.equal(await p.locator('[data-gallery-next]').isVisible(),false);
   if(slug==='jy-kvv-10x1-5')assert.match(await p.locator('#media-dialog-image').getAttribute('style'),/scaleY\(-1\)/);
   await p.keyboard.press('Escape');assert.equal(await p.locator('#media-dialog').evaluate(n=>n.open),false);
   await video.click();assert.match(await p.locator('#media-dialog-content').innerText(),/available soon/);assert.equal(await p.locator('#media-dialog iframe').count(),0);await p.keyboard.press('Escape');
   if(slug==='jy-yjv-3x25'){await p.mouse.move(0,0);await p.screenshot({path:`${out}/product-media-${width}.png`});}
   results.push({width,model,buttons:'bottom right',originalCrop:'preserved',zoom:true,videoPlaceholder:true});
  }
  await p.close();
 }
 const p=await b.newPage({viewport:{width:1280,height:900},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));
 const iframeRequests=[];
 await p.route('https://www.youtube.com/embed/**',async route=>{iframeRequests.push(route.request().url());await route.fulfill({contentType:'text/html',body:'<!doctype html><p>Embedded player fixture</p>'})});
 await p.route('https://player.vimeo.com/video/**',async route=>{iframeRequests.push(route.request().url());await route.fulfill({contentType:'text/html',body:'<!doctype html><p>Embedded player fixture</p>'})});
 await open(p,models[0][0]);assert.equal(iframeRequests.length,0);
 for(const [src,host,path]of [['https://youtu.be/M7lc1UVf-VE','www.youtube.com','/embed/M7lc1UVf-VE'],['https://www.youtube.com/shorts/M7lc1UVf-VE','www.youtube.com','/embed/M7lc1UVf-VE'],['https://vimeo.com/76979871/abc123','player.vimeo.com','/video/76979871']]){
  await p.locator('[data-product-video]').evaluate((n,src)=>n.dataset.productVideoSrc=src,src);await p.locator('[data-product-video]').click();
  const frame=p.locator('#media-dialog iframe');assert.equal(await frame.count(),1);const url=new URL(await frame.getAttribute('src'));assert.equal(url.hostname,host);assert.equal(url.pathname,path);if(src.includes('abc123'))assert.equal(url.searchParams.get('h'),'abc123');
  await p.frameLocator('#media-dialog iframe').getByText('Embedded player fixture').waitFor();
  assert.equal(new URL(p.url()).pathname,`/products/${models[0][0]}/`);assert.equal(await p.locator('.product-video-external').getAttribute('href'),src);
  await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#media-dialog iframe'));assert.equal(await p.locator('iframe').count(),0);assert.equal(await p.locator('#media-dialog-content').innerText(),'');
 }
 await p.locator('[data-product-video]').evaluate((n,src)=>n.dataset.productVideoSrc=src,`${base}/videos/home-braided-cable.mp4`);await p.locator('[data-product-video]').click();assert.equal(await p.locator('#media-dialog video').count(),1);await p.evaluate(()=>window.__qaPlayer=document.querySelector('#media-dialog video'));await p.keyboard.press('Escape');await p.waitForFunction(()=>!document.querySelector('#media-dialog video'));assert.equal(await p.evaluate(()=>window.__qaPlayer.paused&&!window.__qaPlayer.isConnected&&!window.__qaPlayer.hasAttribute('src')),true);
 await p.locator('[data-product-video]').evaluate(n=>n.dataset.productVideoSrc='javascript:alert(1)');await p.locator('[data-product-video]').click();assert.equal(await p.locator('#media-dialog iframe, #media-dialog video').count(),0);await p.keyboard.press('Escape');
 // A previous gallery cannot react to arrow keys after switching to product video.
 const photo=p.locator('[data-node-id="300:58"] img[role=button]').first();await photo.click();await p.keyboard.press('Escape');await p.locator('[data-product-video]').click();await p.keyboard.press('ArrowRight');assert.equal(await p.locator('#media-dialog-image').isHidden(),true);await p.keyboard.press('Escape');
 await p.close();assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,embeddedPlayback:'mocked YouTube/Vimeo player requests',nativeVideoCleanup:true,dialogLifecycle:true,errors}));
}finally{fs.writeFileSync(out+'/product-media-report.json',JSON.stringify({results,errors},null,2));await b.close()}
