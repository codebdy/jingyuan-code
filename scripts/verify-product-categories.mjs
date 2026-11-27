import assert from 'node:assert/strict';
import fs from 'node:fs';
import {chromium} from '/Users/biliqun/.cache/codex-runtimes/codex-primary-runtime/dependencies/node/node_modules/playwright/index.mjs';
const cases=[
 ['Low Voltage Power Cables','JY-YJV-3×25'],['Low-Smoke Halogen-Free Cables',null],
 ['Mineral-Insulated Fire-Resistant Cables','JY-MI-3×10'],['Building Wires',null],
 ['Aluminum Alloy Cables',null],['Control Cables','JY-KVV-10×1.5'],
];
const b=await chromium.launch({channel:'chrome',headless:true}),results=[],errors=[],base='http://127.0.0.1:4321';
const check=async(p,category,model)=>{
 await p.waitForURL(u=>u.pathname==='/products/category/'&&u.searchParams.get('category')===category);
 await p.waitForFunction(category=>document.querySelector('[data-category-filter][aria-pressed=true]')?.getAttribute('data-category-filter')===category,category);
 assert.equal(await p.locator('[data-category-filter][aria-pressed=true]').count(),1);
 const models=await p.locator('[data-catalog-card]:visible').evaluateAll(ns=>ns.map(n=>n.dataset.catalogModel));
 if(model){assert.equal(models.length,3);assert.ok(models.every(value=>value===model),models.join(','));}
 else{assert.equal(models.length,0);assert.match(await p.locator('.catalog-status').innerText(),/No products in this category/);
  if(p.viewportSize().width>800){const bounds=await p.evaluate(()=>({sidebar:document.querySelector('[data-category-filter]').parentElement.getBoundingClientRect().bottom,next:document.querySelector('[data-node-id="275:1878"]').getBoundingClientRect().top}));assert.ok(bounds.next>bounds.sidebar+20,JSON.stringify(bounds));}
 }
 assert.ok((await p.locator('[data-node-id="271:161"]').innerText()).includes(category));
 assert.equal(await p.evaluate(()=>document.documentElement.scrollWidth>innerWidth),false);
};
try{
 for(const width of [1920,390]){
  const p=await b.newPage({viewport:{width,height:1000},reducedMotion:'reduce'});p.on('pageerror',e=>errors.push(e.message));
  for(let i=0;i<cases.length;i++)for(const part of ['image','name','button']){
   await p.goto(base+'/products/',{waitUntil:'networkidle'});await p.evaluate(()=>document.fonts.ready);
   const card=p.locator('[data-product-category-card]').nth(i);assert.equal(await card.getAttribute('data-product-category-card'),cases[i][0]);
   const entry=part==='image'?card.locator('a[data-image-stage]'):part==='name'?card.locator('[data-product-center-name]').locator('a').or(card.locator('a[data-product-center-name]')):card.locator('a[data-action]');
   assert.equal(new URL(await entry.getAttribute('href'),base).searchParams.get('category'),cases[i][0]);
   await entry.click();await check(p,...cases[i]);results.push({width,category:cases[i][0],entry:part});
  }
  // The non-control part of the card follows its category, too.
  await p.goto(base+'/products/');await p.locator('[data-product-category-card]').first().getByText('Designed for low-voltage power distribution across a wide range of applications.',{exact:true}).click();await check(p,...cases[0]);
  // Switching the existing sidebar updates both state and results.
  await p.locator('[data-category-filter="Control Cables"]').click();await check(p,...cases[5]);
  const link=p.locator('[data-catalog-card]:visible [data-action-kind=text]').first();await link.click();await p.waitForURL('**/products/jy-kvv-10x1-5/');
  await p.goto(base+'/products/category/?q=YJV');assert.equal(await p.locator('[data-catalog-card]:visible').count(),3);
  await p.goto(base+'/products/category/?category=LSZH%20Cables');await p.waitForFunction(()=>document.querySelector('[aria-pressed=true][data-category-filter]')?.getAttribute('data-category-filter')==='Low-Smoke Halogen-Free Cables');assert.equal(await p.locator('[data-catalog-card]:visible').count(),0);
  await p.goto(base+'/products/category/?category=Mineral%20Insulated%20Cables');await p.waitForFunction(()=>document.querySelector('[aria-pressed=true][data-category-filter]')?.getAttribute('data-category-filter')==='Mineral-Insulated Fire-Resistant Cables');assert.equal(await p.locator('[data-catalog-card]:visible').count(),3);
  await p.locator('[data-category-filter="Control Cables"]').scrollIntoViewIfNeeded();await p.screenshot({path:`/private/tmp/jingyuan-qa/product-category-selected-${width}.png`});
  await p.close();
 }
 const p=await b.newPage({javaScriptEnabled:false,viewport:{width:1280,height:900}});await p.goto(base+'/products/');const native=p.locator('[data-product-category-card] a[data-product-category-link]');assert.equal(await native.count(),18);await native.first().click();await p.waitForURL(u=>u.searchParams.get('category')==='Low Voltage Power Cables');await p.close();
 assert.deepEqual(errors,[]);console.log(JSON.stringify({passed:results.length,emptyCategories:true,searchPreserved:true,aliases:true,nativeLinks:18,errors}));
}finally{fs.writeFileSync('/private/tmp/jingyuan-qa/product-categories-report.json',JSON.stringify({results,errors},null,2));await b.close()}
