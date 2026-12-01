import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const base=process.env.PREVIEW_URL || 'http://127.0.0.1:4321';
const output='/private/tmp/jingyuan-qa';
fs.mkdirSync(output,{recursive:true});
const [heading,intro,list,note]=fs.readFileSync(new URL('../src/content/home-concise/m04_documents.md',import.meta.url),'utf8').trim().split(/\n\n/);
const source=list.split('\n').map(line=>{
  const [,title,href,text]=line.match(/^- \*\*\[([^\]]+)\]\(([^)]+)\)\*\*: (.+)$/);
  return {title,href,text};
});
const browser=await chromium.launch({channel:'chrome',headless:true});
const errors=[],results=[];
const open=async page=>{
  page.on('pageerror',error=>errors.push(error.message));
  await page.goto(base,{waitUntil:'networkidle'});
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('#home-credential-library img')].map(async image=>{
      image.loading='eager'; await image.decode();
    }));
  });
};
const scroll=rail=>rail.evaluate(n=>n.scrollLeft);
try {
  for(const width of [1920,1280,1024,800,540,390,360]) {
    const page=await browser.newPage({viewport:{width,height:1080},reducedMotion:'reduce',hasTouch:width<=800});
    await open(page);
    assert.equal(await page.locator('#credentials-title').textContent(),heading.replace(/^##\s+/,''));
    assert.equal(await page.locator('.documents-description').textContent(),intro);
    assert.equal(await page.locator('.documents-note').textContent(),note);
    const label=await page.locator('.documents-intro .home-section-label').evaluate(n=>{
      const s=getComputedStyle(n);return {size:parseFloat(s.fontSize),weight:s.fontWeight,leading:parseFloat(s.lineHeight),color:s.color};
    });
    assert.ok(Math.abs(label.size-(width>800?14*width/1920:14))<.01);
    assert.ok(Math.abs(label.leading-(width>800?17*width/1920:17))<.01);
    assert.equal(label.weight,'400');assert.equal(label.color,'rgb(88, 89, 89)');
    assert.deepEqual(await page.locator('.documents-statements > li').evaluateAll(nodes=>nodes.map(n=>({
      title:n.querySelector('h3').textContent,href:n.querySelector('a').getAttribute('href'),text:n.querySelector('p').textContent,
    }))),source);
    const geometry=await page.locator('#home-compliance').evaluate(section=>{
      const rect=n=>{const r=n.getBoundingClientRect();return {x:r.x,y:r.y,right:r.right,bottom:r.bottom,width:r.width,height:r.height};};
      const items=[...section.querySelectorAll('.documents-statements>li')].map(rect);
      const library=document.querySelector('#home-credential-library');
      const gallery=rect(library);
      const next=document.querySelector('.application-feature').getBoundingClientRect();
      const styles=getComputedStyle(section.querySelector('h2'));
      const bounds=rect(section);
      return {items,gallery,font:styles.fontFamily,size:styles.fontSize,weight:styles.fontWeight,capitalize:styles.textTransform,
        join:gallery.y-bounds.bottom,libraryJoin:next.top-gallery.bottom,
        libraryBackground:getComputedStyle(library).backgroundColor,
        visibleCards:(library.querySelector('[data-certificate-carousel]').clientWidth + parseFloat(getComputedStyle(library.querySelector('.certificate-carousel-group')).gap)) / (library.querySelector('.home-certificate-card').getBoundingClientRect().width + parseFloat(getComputedStyle(library.querySelector('.certificate-carousel-group')).gap)),
        overflow:document.documentElement.scrollWidth>innerWidth,
        textOverflow:[...section.querySelectorAll('.documents-intro p,.documents-statements li,.documents-note')].some(n=>n.scrollWidth>n.clientWidth+1)};
    });
    assert.equal(geometry.overflow,false);assert.equal(geometry.textOverflow,false);assert.equal(geometry.join,0);
    assert.equal(geometry.libraryJoin,0);assert.equal(geometry.libraryBackground,'rgb(255, 255, 255)');
    assert.match(geometry.font,/Inter Tight/);assert.equal(geometry.weight,'500');assert.equal(geometry.capitalize,'capitalize');
    const [a,b,c,d]=geometry.items;
    if(width>800) {
      assert.equal(a.y,b.y);assert.equal(c.y,d.y);assert.equal(b.x,c.x);
      assert.ok(a.x<b.x && c.x<d.x && c.y>a.bottom && geometry.gallery.y>Math.max(c.bottom,d.bottom));
      assert.ok(geometry.visibleCards>=4 && geometry.visibleCards<=5);
    } else if(width<=540) {
      assert.equal(new Set(geometry.items.map(i=>i.x)).size,1);
      assert.ok(b.y>a.bottom && c.y>b.bottom && d.y>c.bottom);
    } else { assert.equal(a.y,b.y);assert.equal(c.y,d.y);assert.ok(c.y>a.bottom); }
    const rail=page.locator('[data-certificate-carousel]');
    await rail.scrollIntoViewIfNeeded();
    const originals=rail.locator('.certificate-carousel-group').first().locator('.home-certificate-card');
    assert.equal(await originals.count(),7);
    assert.equal(new Set(await originals.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))).size,7);
    assert.equal(await rail.locator('[data-carousel-copy]').isHidden(),true);
    assert.equal(await page.locator('[data-carousel-autoplay]').isHidden(),true);
    assert.ok(await rail.evaluate(n=>n.scrollWidth>n.clientWidth));
    await page.locator('[data-carousel-next]').click();assert.ok(await scroll(rail)>0);
    await page.locator('[data-carousel-prev]').click();assert.equal(await scroll(rail),0);
    await rail.focus();await page.keyboard.press('ArrowRight');assert.ok(await scroll(rail)>0);
    await page.keyboard.press('ArrowLeft');assert.equal(await scroll(rail),0);
    const box=await rail.boundingBox(), x=box.x+Math.min(140,box.width/2), y=box.y+100;
    await page.mouse.move(x,y);await page.mouse.down();await page.mouse.move(x-70,y,{steps:10});await page.mouse.up();
    assert.ok(Math.abs(await scroll(rail)-70)<2);assert.equal(page.context().pages().length,1);
    const action=page.locator('.certificate-library-footer > .action');
    await page.mouse.move(1,1);await action.evaluate(n=>document.activeElement?.blur());
    assert.equal(await action.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(186, 186, 186)');
    if(width<=800) assert.ok((await action.boundingBox()).height>=44);
    await action.hover();await page.waitForTimeout(400);
    assert.equal(await action.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(224, 69, 45)');
    if(width===1920) {
      for(const href of await originals.locator('a').evaluateAll(nodes=>nodes.map(n=>n.getAttribute('href')))) {
        const response=await page.request.get(base+href);assert.equal(response.status(),200);
        assert.equal((await response.body()).subarray(0,4).toString(),'%PDF');
      }
      assert.equal((await page.request.get(base+'/certifications/documents/')).status(),200);
    }
    if([1920,390].includes(width)) {
      await page.mouse.move(1,1);await rail.evaluate(n=>n.scrollLeft=0);
      const height=await page.locator('#home-credential-library').evaluate(n=>n.offsetHeight);
      await page.setViewportSize({width,height});
      await page.locator('#home-credential-library').evaluate(n=>window.scrollTo(0,n.getBoundingClientRect().top+scrollY));
      await page.evaluate(()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r))));
      await page.screenshot({path:`${output}/certificate-library-${width}.png`});
    }
    results.push({width,...geometry,source:true,manual:true,keyboard:true,drag:true});await page.close();
  }
  const page=await browser.newPage({viewport:{width:1920,height:1080}});await open(page);
  await page.locator('#credentials-title').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('#credentials-title').dataset.titleRevealState==='complete');
  assert.equal(await page.locator('#credentials-title').textContent(),heading.replace(/^##\s+/,''));
  await page.locator('#certificate-library-title').scrollIntoViewIfNeeded();
  await page.waitForFunction(()=>document.querySelector('#certificate-library-title').dataset.titleRevealState==='complete');
  const rail=page.locator('[data-certificate-carousel]');await rail.scrollIntoViewIfNeeded();await page.mouse.move(1,1);
  await page.waitForFunction(()=>document.querySelector('[data-certificate-carousel]').scrollLeft>8);
  const moving=await scroll(rail);await page.waitForTimeout(400);assert.ok(await scroll(rail)>moving+5);
  await rail.hover();const held=await scroll(rail);await page.waitForTimeout(400);assert.equal(await scroll(rail),held);
  await page.locator('[data-carousel-autoplay]').click();assert.equal(await page.locator('[data-carousel-autoplay]').getAttribute('aria-pressed'),'true');
  await page.mouse.move(1,1);await page.evaluate(()=>document.activeElement?.blur());
  const paused=await scroll(rail);await page.waitForTimeout(400);assert.equal(await scroll(rail),paused);
  await page.locator('[data-carousel-autoplay]').click();assert.equal(await page.locator('[data-carousel-autoplay]').getAttribute('aria-pressed'),'false');
  const [distance,step]=await rail.evaluate(n=>{const groups=n.querySelectorAll('.certificate-carousel-group'),cards=groups[0].children;return [groups[1].offsetLeft-groups[0].offsetLeft,cards[1].offsetLeft-cards[0].offsetLeft];});
  await rail.evaluate(n=>n.scrollLeft=0);await page.locator('[data-carousel-prev]').click();
  await page.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,distance-step);
  await page.locator('[data-carousel-next]').click();
  await page.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,distance);
  await page.locator('[data-carousel-next]').click();
  await page.waitForFunction(target=>Math.abs(document.querySelector('[data-certificate-carousel]').scrollLeft-target)<2,step);
  await rail.evaluate(n=>n.scrollLeft=0);await rail.locator('.certificate-carousel-group').first().locator('a').first().focus();
  const opened=page.waitForEvent('popup');await page.keyboard.press('Enter');const popup=await opened;
  await popup.waitForLoadState('domcontentloaded');assert.ok(popup.url().endsWith('xin-jingyuan-industrial-production-licence.pdf'));await popup.close();await page.close();
  const noJS=await browser.newPage({viewport:{width:390,height:900},javaScriptEnabled:false});await open(noJS);
  assert.equal(await noJS.locator('.documents-statements>li').count(),4);
  assert.equal(await noJS.locator('[data-certificate-carousel] > .home-certificate-card').count(),7);
  assert.equal(await noJS.locator('[data-carousel-controls]').isHidden(),true);
  await noJS.goto(base+'/certifications/documents/',{waitUntil:'networkidle'});
  assert.equal(await noJS.locator('.home-certificate-card').count(),3);
  assert.equal(await noJS.locator('.home-document-links a').count(),22);await noJS.close();
  assert.deepEqual(errors,[]);
  fs.writeFileSync(`${output}/certificate-library.json`,JSON.stringify({results,autoplay:true,hoverPause:true,manualPause:true,seamNavigation:true,pdfOpens:true,noJS:true,errors},null,2));
  console.log(JSON.stringify({widths:results.map(r=>r.width),source:true,layout:true,carousel:true,pdfs:true,noJS:true,errors}));
} finally {await browser.close();}
