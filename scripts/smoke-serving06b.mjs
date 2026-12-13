import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const bases=process.argv.slice(2);assert.equal(bases.length,2,'Provide development and preview base URLs');
const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
try{for(const [i,base] of bases.entries()){
 const context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
 const page=await context.newPage(),errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());const initial=await read();await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');const moved=await read();assert(moved.x>initial.x+100);
 await page.locator('#pause-preview').click();const paused=await read();await page.waitForTimeout(400);const held=await read();assert.equal(held.elapsed,paused.elapsed);assert.deepEqual(held.worldState,paused.worldState);assert(held.audio.paused);await page.locator('#resume').click();await page.waitForTimeout(150);assert((await read()).elapsed>paused.elapsed);
 const fps=[],sampleUntil=Date.now()+8000;while(Date.now()<sampleUntil){fps.push((await read()).fps);await page.waitForTimeout(100);}fps.sort((a,b)=>a-b);
 await page.locator('#pause-preview').click();await page.locator('#pause-home').click();await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const run=await page.evaluate(()=>window.__MOPZANIA_RUN_QA__());assert.equal(run.lives,3);assert.equal(run.total,0);assert.equal(run.stage,0);assert.equal(await page.locator('.arcade-callout').count(),1);
 await page.keyboard.press('p');await page.locator('#pause-home').click();await page.locator('#arcade-start').waitFor();assert.equal(await page.evaluate(()=>window.__MOPZANIA_RUN_QA__?.()??null),null);assert.equal(await page.locator('.arcade-callout,.stage06b').count(),0);assert.deepEqual(errors,[]);
 results.push({mode:i?'preview':'development',base,ordinaryKeyboardMovement:moved.x-initial.x,pause:true,resume:true,arcadeInitialLives:run.lives,cleanExit:true,engineFPSSpotCheck:{seconds:8,samples:fps.length,p10:fps[Math.floor(fps.length*.1)],median:fps[Math.floor(fps.length*.5)],method:'Single browser, no recording or high-cadence acceptance driver;8-second runtime spot check, not a full-game or physical-device benchmark.'},errors});await context.close();
}}finally{await browser.close();}
await writeFile('docs/evidencias/06b/serving-modes.json',JSON.stringify({method:'Real Vite development and preview pages at their configured roots, ordinary movement, pause/resume and arcade exit. No game clock, position, score or victory-state injection. Complete victories and deployment under /mopzania/ are covered separately by production E2E.',results},null,2)+'\n');console.log(JSON.stringify(results));
