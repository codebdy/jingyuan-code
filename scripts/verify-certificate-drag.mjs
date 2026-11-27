import assert from 'node:assert/strict';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const browser=await chromium.launch({channel:'chrome',headless:true}),errors=[],results=[];
const open=async(p,model)=>{await p.goto(`http://127.0.0.1:4321/products/${model}/`,{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);const rail=p.locator('[data-product-certificate-carousel]');await rail.scrollIntoViewIfNeeded();return rail;};
const left=rail=>rail.evaluate(n=>n.scrollLeft);
const drag=async(p,rail,dx,{outside=false,cancel=false}={})=>{
 const r=await rail.boundingBox(),x=outside?r.x+12:r.x+Math.min(140,r.width/2),y=r.y+100;
 await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+dx,y,{steps:12});
 assert.equal(await rail.getAttribute('data-carousel-dragging'),'true');
 if(cancel)await p.evaluate(()=>window.dispatchEvent(new Event('blur')));else await p.mouse.up();
 assert.equal(await rail.getAttribute('data-carousel-dragging'),null);
 assert.equal(await p.locator('#media-dialog').evaluate(n=>n.open),false);
 if(cancel)await p.mouse.up();
};
try{
 for(const width of [1920,390])for(const model of ['jy-yjv-3x25','jy-mi-3x10','jy-kvv-10x1-5']){
  const p=await browser.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));const rail=await open(p,model);
  await drag(p,rail,-70);assert.ok(Math.abs(await left(rail)-70)<2);
  await drag(p,rail,40);assert.ok(Math.abs(await left(rail)-30)<2);
  // Release beyond the viewport and on browser blur must not leave a stuck grab state.
  await rail.evaluate(n=>n.scrollLeft=0);await drag(p,rail,-80,{outside:true});assert.ok(Math.abs(await left(rail)-80)<2);
  await drag(p,rail,20,{cancel:true});assert.ok(Math.abs(await left(rail)-60)<2);
  // A fresh click still opens a certificate, including after a small hand movement.
  await rail.evaluate(n=>n.scrollLeft=0);const image=rail.locator('.certificate-carousel-group').first().locator('img').first(),r=await image.boundingBox();await p.mouse.move(r.x+r.width/2,r.y+r.height/2);await p.mouse.down();await p.mouse.move(r.x+r.width/2+3,r.y+r.height/2);await p.mouse.up();assert.equal(await p.locator('#media-dialog').evaluate(n=>n.open),true);await p.keyboard.press('Escape');
  assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);await p.close();results.push({width,model,dragBothWays:true,outsideRelease:true,blurRecovery:true,click:true});
 }
 const p=await browser.newPage({viewport:{width:1920,height:1000}});p.on('pageerror',e=>errors.push(e.message));const rail=await open(p,'jy-mi-3x10');await p.mouse.move(2,2);await p.waitForFunction(()=>document.querySelector('[data-product-certificate-carousel]').scrollLeft>10);
 const distance=await rail.evaluate(n=>{const groups=n.querySelectorAll('.certificate-carousel-group');return groups[1].offsetLeft-groups[0].offsetLeft;});await rail.hover();await rail.evaluate(n=>n.scrollLeft=10);await drag(p,rail,70);assert.ok(Math.abs(await left(rail)-(distance-60))<2);
 await drag(p,rail,-100);assert.ok(Math.abs(await left(rail)-40)<2);const held=await left(rail);await p.waitForTimeout(300);assert.equal(await left(rail),held);await p.mouse.move(2,2);await p.waitForFunction(x=>document.querySelector('[data-product-certificate-carousel]').scrollLeft>x+5,held);assert.equal(await rail.getAttribute('data-carousel-paused'),'false');
 await p.close();results.push({normalMotion:true,loopBothDirections:true,noAccidentalModal:true,autoplayResumes:true});assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,errors}));
}finally{await browser.close();}
