import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';

const base = process.env.PREVIEW_URL || 'http://127.0.0.1:4321/';
const output = '/private/tmp/jingyuan-qa';
fs.mkdirSync(output,{recursive:true});
const industrySource = fs.readFileSync(new URL('../src/content/home-concise/m06_record.md',import.meta.url),'utf8');
const inspectionSource = fs.readFileSync(new URL('../src/content/home-concise/m05_inspection.md',import.meta.url),'utf8');
const industries = [...industrySource.matchAll(/^- \*\*(\d+) (.+)\*\* (.+)$/gm)].map(m=>({count:m[1],title:`${m[1]} ${m[2]}`,description:m[3]}));
const checks = [...inspectionSource.matchAll(/^\d+\. \*\*(.+)\*\* (.+)$/gm)].map(m=>({title:m[1],description:m[2]}));
const browser = await chromium.launch({channel:'chrome',headless:true});
const errors = [], reports = [];
const open = async page => {
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(base,{waitUntil:'networkidle'});
  await page.evaluate(async()=>{
    await document.fonts.ready;
    await Promise.all([...document.querySelectorAll('#home-industries img,#home-inspection img')].map(async image=>{image.loading='eager';await image.decode();}));
  });
};
const industrySelection = async(page,index) => {
  const state = await page.locator('[data-industry-row]').evaluateAll(rows=>rows.map(row=>({active:row.dataset.active==='true',expanded:row.querySelector('summary').getAttribute('aria-expanded')==='true',inert:row.querySelector('.industry-panel').inert})));
  assert.deepEqual(state.map(x=>x.active),state.map((_,i)=>i===index));
  assert.deepEqual(state.map(x=>x.expanded),state.map(x=>x.active));
  assert.deepEqual(state.map(x=>x.inert),state.map(x=>!x.active));
};
const inspectionSelection = async(page,index) => {
  const selected = await page.locator('.inspection-tab').evaluateAll(tabs=>tabs.map(tab=>({selected:tab.getAttribute('aria-selected')==='true',index:tab.tabIndex,disabled:tab.disabled})));
  assert.deepEqual(selected.map(x=>x.selected),selected.map((_,i)=>i===index));
  assert.deepEqual(selected.map(x=>x.index),selected.map((_,i)=>i===index?0:-1));
  assert.ok(selected.every(x=>!x.disabled));
  assert.deepEqual(await page.locator('.inspection-photo-panel').evaluateAll(panels=>panels.map(panel=>panel.hidden)),checks.map((_,i)=>i!==index));
};
try {
  for (const width of [1920,1280,1024,800,390,360]) {
    const page = await browser.newPage({viewport:{width,height:1080},hasTouch:width<=800,reducedMotion:'reduce'});
    await open(page);
    const labelStyles=await page.locator('.home-section-label').evaluateAll(labels=>labels.map(label=>{const s=getComputedStyle(label);return {text:label.textContent,size:parseFloat(s.fontSize),weight:s.fontWeight,leading:parseFloat(s.lineHeight),color:s.color,transform:s.textTransform};}));
    assert.ok(labelStyles.length>=3);
    for (const s of labelStyles) {assert.match(s.text,/^\(.+\)$/);assert.ok(Math.abs(s.size-(width>800?14*width/1920:14))<.02);assert.ok(Math.abs(s.leading-(width>800?17*width/1920:17))<.02);assert.equal(s.weight,'400');assert.equal(s.color,'rgb(88, 89, 89)');assert.equal(s.transform,'none');}
    assert.ok(await page.locator('[data-home-concise] h1,[data-home-concise] h2,[data-home-concise] h3').evaluateAll(nodes=>nodes.every(n=>getComputedStyle(n).textTransform==='capitalize')));
    assert.deepEqual(await page.locator('[data-industry-row]').evaluateAll(rows=>rows.map(row=>({count:row.querySelector('.industry-value').firstChild.textContent,title:row.querySelector('h3').textContent,description:row.querySelector('.industry-description').textContent}))),industries);
    assert.deepEqual(await page.locator('.inspection-tab').evaluateAll(tabs=>tabs.map(tab=>({title:tab.querySelector('.inspection-tab-title').textContent,description:tab.querySelector('.inspection-tab-description').textContent}))),checks);
    assert.equal(await page.locator('.industry-outro p').textContent(),industrySource.trim().split(/\n\n/).at(-1));
    await industrySelection(page,1);await inspectionSelection(page,2);
    const triggers = page.locator('.industry-trigger');
    if (width>800) { await triggers.first().hover();await industrySelection(page,0); }
    else { await triggers.first().tap();await industrySelection(page,0); }
    await triggers.first().focus();await page.keyboard.press('ArrowDown');await industrySelection(page,1);
    await page.keyboard.press('End');await industrySelection(page,3);
    await page.keyboard.press('Home');await industrySelection(page,0);
    if (width>800) {
      await page.locator('[data-active=true] .industry-detail .action').focus();
      await triggers.nth(1).hover();await industrySelection(page,0);
    }
    await triggers.nth(2).focus();await page.keyboard.press('Enter');await industrySelection(page,2);
    for (const i of [3,0,2,1]) await triggers.nth(i).dispatchEvent('click');
    await industrySelection(page,1);
    const tabs = page.locator('.inspection-tab');
    if (width>800) {await tabs.first().hover();await inspectionSelection(page,0);}
    else {await tabs.first().tap();await inspectionSelection(page,0);}
    await tabs.first().focus();await page.keyboard.press('ArrowRight');await inspectionSelection(page,1);
    await page.keyboard.press('End');await inspectionSelection(page,2);
    await page.keyboard.press('Home');await inspectionSelection(page,0);
    for (const i of [2,0,1,2]) await tabs.nth(i).dispatchEvent('click');
    await inspectionSelection(page,2);
    const geometry = await page.evaluate(()=>{
      const rect=s=>document.querySelector(s).getBoundingClientRect().toJSON();
      return {width:document.documentElement.scrollWidth,copy:rect('.inspection-copy'),photo:rect('.inspection-media'),tabs:rect('.inspection-tabs'),overflow:[...document.querySelectorAll('.industry-trigger,.industry-detail,.industry-description,.inspection-copy,.inspection-tab')].filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className)};
    });
    assert.equal(geometry.width,width);assert.deepEqual(geometry.overflow,[]);
    if (width>800) {assert.ok(geometry.copy.right<geometry.photo.left);assert.ok(Math.abs(geometry.copy.top-geometry.photo.top)<1);assert.ok(Math.abs(geometry.copy.bottom-geometry.photo.bottom)<1);}
    else assert.ok(geometry.photo.top>geometry.copy.bottom);
    assert.ok(geometry.tabs.top>=geometry.photo.bottom);
    const cta=page.locator('.inspection-bottom .action');await cta.scrollIntoViewIfNeeded();await page.mouse.move(0,0);
    assert.equal(await cta.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(29, 32, 35)');
    if (width>800) {await cta.hover();assert.equal(await cta.evaluate(n=>getComputedStyle(n).backgroundColor),'rgb(224, 69, 45)');}
    assert.deepEqual(await page.evaluate(()=>['.product-card','.solution-card','.process','.stat','.news-card'].map(s=>document.querySelectorAll(s).length)),[3,4,5,3,3]);
    if ([1920,390].includes(width)) {
      await page.mouse.move(0,0);await page.evaluate(()=>document.activeElement?.blur());
      for (const name of ['industries','inspection']) {
        const section=page.locator(`#home-${name}`);await section.scrollIntoViewIfNeeded();
        await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
        await section.screenshot({path:`${output}/${name}-reference-${width}.png`});
      }
    }
    reports.push({width,geometry});await page.close();
  }
  const native=await browser.newPage({viewport:{width:390,height:844},javaScriptEnabled:false});await open(native);
  assert.equal(await native.locator('[data-industry-row][open]').count(),1);
  await native.locator('.industry-trigger').first().click();
  assert.ok(await native.locator('[data-industry-row]').first().evaluate(row=>row.open));
  assert.equal(await native.locator('[data-industry-row][open]').count(),1);
  assert.equal(await native.locator('.inspection-tab-description').count(),3);
  assert.ok(await native.locator('.inspection-tab-description').first().isVisible());
  assert.equal(await native.locator('.inspection-photo-panel:not([hidden])').count(),1);
  await native.close();
  const animated=await browser.newPage({viewport:{width:1280,height:1000}});await open(animated);
  await animated.locator('#industry-title').scrollIntoViewIfNeeded();
  await animated.waitForFunction(()=>document.querySelector('#industry-title').dataset.titleRevealState==='complete');
  const target=animated.locator('.industry-trigger').first();await target.hover();
  await animated.waitForFunction(()=>[...document.querySelectorAll('.industry-panel')].every((p,i)=>i===0?getComputedStyle(p).opacity==='1'&&p.getBoundingClientRect().height>100:p.getBoundingClientRect().height<1));
  await animated.locator('.inspection-tab').first().scrollIntoViewIfNeeded();
  await animated.waitForFunction(()=>document.querySelector('.inspection-tab').dataset.contentRevealState==='complete');
  await animated.locator('.inspection-tab').first().hover();await inspectionSelection(animated,0);
  await animated.waitForFunction(()=>document.querySelector('#inspection-photo-0').getAnimations().length===0);
  assert.equal(await animated.locator('.industry-heading h3[data-title-reveal-state]').count(),0);
  await animated.close();
  assert.deepEqual(errors,[]);
  fs.writeFileSync(`${output}/home-reference-sections.json`,JSON.stringify({reports,errors},null,2));
  console.log(JSON.stringify({widths:reports.map(r=>r.width),content:true,pointer:true,keyboard:true,touch:true,rapidSwitch:true,nativeFallback:true,animation:true,errors}));
} finally { await browser.close(); }
