import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const browser = await chromium.launch({channel:'chrome',headless:true});
const base = 'http://127.0.0.1:4321', errors = [], results = [];
const open = async p => {
  p.on('pageerror', e => errors.push(e.message));
  await p.goto(base, {waitUntil:'networkidle'});
  await p.evaluate(async () => {
    await document.fonts.ready;
    await Promise.all(Array.from(document.querySelectorAll('#home-compliance img, #home-manufacturing img')).map(async image => {
      image.loading = 'eager'; await image.decode();
    }));
  });
};
const scroll = rail => rail.evaluate(n => n.scrollLeft);
try {
  for (const width of [1920,1280,390,360]) {
    const p = await browser.newPage({viewport:{width,height:1080},reducedMotion:'reduce'});
    await open(p);
    assert.equal(await p.locator('#home-compliance').evaluate(n=>n.tagName),'SECTION');
    assert.equal(await p.locator('#home-compliance summary, #home-manufacturing summary').count(),0);
    assert.deepEqual(await p.locator('#home-compliance table').evaluate(n=>[n.rows.length,...Array.from(n.rows).map(r=>r.cells.length)]),[9,6,6,6,6,6,6,6,6,6]);
    assert.deepEqual(await p.locator('#home-compliance td').first().evaluate(n=>{const s=getComputedStyle(n);return [s.backgroundColor,s.borderLeftWidth,s.borderRightWidth,s.borderBottomWidth];}),['rgba(0, 0, 0, 0)','0px','0px','1px']);
    assert.equal(await p.locator('.home-compliance-table').evaluate(n=>getComputedStyle(n).backgroundColor),'rgba(0, 0, 0, 0)');
    assert.equal(await p.locator('.home-document-category').count(),7);
    assert.equal(await p.locator('.home-document-links a').count(),22);
    const rail = p.locator('[data-certificate-carousel]');
    await rail.scrollIntoViewIfNeeded();
    assert.equal(await rail.locator('.certificate-carousel-group').first().locator('.home-certificate-card').count(),3);
    assert.equal(await rail.locator('[data-carousel-copy]').isHidden(),true);
    assert.equal(await p.locator('[data-carousel-autoplay]').isHidden(),true);
    assert.ok(await rail.evaluate(n=>n.scrollWidth>n.clientWidth));
    const before = await scroll(rail);
    await p.locator('[data-carousel-next]').click();
    assert.ok(await scroll(rail)>before);
    await p.locator('[data-carousel-prev]').click();
    assert.equal(await scroll(rail),0);
    await rail.focus();await p.keyboard.press('ArrowRight');assert.ok(await scroll(rail)>0);
    // Dragging an image must move the rail rather than open its PDF.
    await rail.evaluate(n=>n.scrollLeft=0);
    const box = await rail.boundingBox();
    const x = box.x+Math.min(140,box.width/2), y=box.y+120;
    await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x-70,y,{steps:10});await p.mouse.up();
    assert.ok(Math.abs(await scroll(rail)-70)<2);
    assert.equal(p.context().pages().length,1);
    assert.equal(await rail.getAttribute('data-carousel-dragging'),null);
    const documentHrefs = await p.locator('.home-document-links a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')));
    assert.equal(new Set(documentHrefs).size,22);
    if (width===1920) for (const href of documentHrefs) {
      const response=await p.request.get(base+href);assert.equal(response.status(),200);assert.equal((await response.body()).subarray(0,4).toString(),'%PDF');
    }
    const manufacturingText=await p.locator('#home-manufacturing').innerText();
    for (const text of ['CX-D12','JB-II','12+18/500','not a CNAS-accredited third-party laboratory','Annual output, workshop floor area']) assert.ok(manufacturingText.includes(text),text);
    assert.deepEqual(await p.locator('.product-card,.solution-card,.process,.stat,.news-card').evaluateAll(nodes=>['product-card','solution-card','process','stat','news-card'].map(cls=>nodes.filter(n=>n.classList.contains(cls)).length)),[3,4,5,3,3]);
    assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),true);
    assert.equal(await p.evaluate(()=>{const font=getComputedStyle(document.body).fontFamily;return Array.from(document.querySelectorAll('#home-compliance *,#home-manufacturing *')).every(n=>getComputedStyle(n).fontFamily===font);}),true);
    for (const selector of ['.home-compliance-table','.home-certificate-gallery','.home-manufacturing-profile']) {
      await p.locator(selector).screenshot({path:`/private/tmp/jingyuan-qa/${selector.slice(1)}-${width}.png`});
    }
    if (width===1920) await p.locator('.home-compliance-library').screenshot({path:'/private/tmp/jingyuan-qa/home-compliance-library-1920.png'});
    await p.close();results.push({width,table:true,documents:22,certificates:3,controls:true,keyboard:true,drag:true,overflow:0});
  }
  const normal=await browser.newPage({viewport:{width:1920,height:1080}});await open(normal);
  const rail=normal.locator('[data-certificate-carousel]');await rail.scrollIntoViewIfNeeded();await normal.mouse.move(1,1);
  await normal.waitForFunction(()=>document.querySelector('[data-certificate-carousel]').scrollLeft>8);
  const moving=await scroll(rail);await normal.waitForTimeout(400);assert.ok(await scroll(rail)>moving+5);
  await rail.hover();const held=await scroll(rail);await normal.waitForTimeout(400);assert.equal(await scroll(rail),held);
  await normal.locator('[data-carousel-autoplay]').click();assert.equal(await normal.locator('[data-carousel-autoplay]').getAttribute('aria-pressed'),'true');
  const paused=await scroll(rail);await normal.waitForTimeout(400);assert.equal(await scroll(rail),paused);
  await normal.locator('[data-carousel-autoplay]').click();assert.equal(await normal.locator('[data-carousel-autoplay]').getAttribute('aria-pressed'),'false');
  const distance=await rail.evaluate(n=>{const groups=n.querySelectorAll('.certificate-carousel-group');return groups[1].offsetLeft-groups[0].offsetLeft;});
  const step=await rail.evaluate(n=>{const cards=n.querySelector('.certificate-carousel-group').children;return cards[1].offsetLeft-cards[0].offsetLeft;});
  await rail.evaluate(n=>n.scrollLeft=0);await normal.locator('[data-carousel-prev]').click();
  await normal.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,distance-step);
  await normal.locator('[data-carousel-next]').click();
  await normal.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,distance);
  await normal.locator('[data-carousel-next]').click();
  await normal.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,step);
  await rail.evaluate(n=>n.scrollLeft=0);await rail.locator('.certificate-carousel-group').first().locator('a').first().focus();
  const popupPromise=normal.waitForEvent('popup');await normal.keyboard.press('Enter');const popup=await popupPromise;await popup.waitForLoadState('domcontentloaded');assert.ok(popup.url().endsWith('/documents/xin-jingyuan-industrial-production-licence.pdf'));await popup.close();
  await normal.close();
  const noJS=await browser.newPage({viewport:{width:390,height:900},javaScriptEnabled:false});await open(noJS);
  assert.equal(await noJS.locator('[data-certificate-carousel] > .home-certificate-card').count(),3);
  assert.equal(await noJS.locator('[data-carousel-controls]').isHidden(),true);
  assert.equal(await noJS.locator('#home-compliance table').isVisible(),true);
  assert.equal(await noJS.locator('#home-manufacturing').isVisible(),true);await noJS.close();
  assert.deepEqual(errors,[]);console.log(JSON.stringify({results,autoplay:true,hoverPause:true,manualPause:true,pdfOpens:true,noJS:true,errors}));
} finally { await browser.close(); }
