import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const correction=JSON.parse(await readFile('docs/water52a2/CORRECTIONS.json','utf8'));
const browser=await chromium.launch({channel:'chrome'}),checks=[];
try{for(const base of ['http://127.0.0.1:5173/','http://127.0.0.1:5174/']){
 const context=await browser.newContext();await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'?qa=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_WATER').click();
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const pages=[];for(const r of correction.records.filter(r=>r.kind==='served')){
  const response=await context.request.get(base+r.path.slice('public/'.length));assert(response.ok());const bytes=await response.body();assert.equal(createHash('sha256').update(bytes).digest('hex'),r.afterSHA256);pages.push({path:r.path,sha256:r.afterSHA256,bytes:bytes.length});
 }
 const state=await page.evaluate(()=>window.__MOPZANIA_QA__());assert.equal(state.missionId,'MISSION_WATER');assert.deepEqual(errors,[]);
 checks.push({base,menuAndWaterLoaded:true,correctedServedPages:pages,errors,scope:'Menu, work selection and actual loaded Water scene; no score/state injection. Full wins are recorded separately.'});await context.close();
}}finally{await browser.close();}
await writeFile('docs/evidencias/water52a2/served-checks.json',JSON.stringify({browser:browser.version(),checks},null,2));console.log(JSON.stringify(checks.map(c=>({base:c.base,menuAndWaterLoaded:c.menuAndWaterLoaded,pages:c.correctedServedPages.length,errors:c.errors}))));
