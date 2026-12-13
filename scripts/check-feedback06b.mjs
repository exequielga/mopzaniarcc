import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {PlayerControls} from './player-controls.mjs';
import {captureBrowserVideo} from './browser-video-capture.mjs';
const base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)??'http://127.0.0.1:5176/',out='docs/evidencias/06b/feedback';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const EARLY_SEED=947733;
try{for(const seed of [EARLY_SEED,42]){
 const context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
 const page=await context.newPage(),errors=[],seen=new Set(),notices=[];page.on('pageerror',e=>errors.push(e.message));
 const controls=new PlayerControls(page),read=()=>page.evaluate(()=>window.__MOPZANIA_QA__?.());
 await page.goto(base+`?qa=1&audit=1&seed=${seed}&mission=MISSION_BRIDGE`);await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const video=await captureBrowserVideo(context,page,`${out}/round-${seed}.webm`),started=Date.now();let last;
 while(Date.now()-started<75000){
  const s=await read();last=s;assert.equal(await page.locator('.arcade-callout').count(),s.feedback.disposed?0:1);assert.equal(await page.locator('#round-event').count(),0);
  const notice=s.feedback.history.at(-1);if(notice&&!seen.has(notice.at+':'+notice.id)){seen.add(notice.at+':'+notice.id);notices.push(notice);await page.screenshot({path:`${out}/${seed}-${notice.id}-${notice.tier}-${notices.length}.png`});}
  if(s.state==='finished')break;
  await controls.collect(s);
  await page.waitForTimeout(35);
 }
 await controls.release();assert.equal(last.state,'finished');assert.equal(last.score,last.collections.reduce((n,c)=>n+c.points,0));assert(last.feedback.history.length<=24);assert.deepEqual(errors,[]);
 const meta=await video.stop();await writeFile(`${out}/${seed}.json`,JSON.stringify({method:'Real classic60-second round and ordinary controls. Seed947733 was selected by searching the existing unchanged public spawn algorithm for early category opportunities and short travel; no scoring, state or clock injection.',seed,base,video:meta,notices,final:last,errors},null,2));
 if(seed===EARLY_SEED)assert(last.roundEvents.includes('star-rain'),'The real round must reach star-rain through complete requirements');else assert(last.roundEvents.includes('requirement-rush'));
 assert.equal(notices.filter(n=>n.id==='final-rush'||n.title==='¡RECTA FINAL!').length,1);console.log(JSON.stringify({seed,maxCombo:last.maxCombo,events:last.roundEvents,notices:notices.map(n=>[n.id,n.tier]),errors}));await page.locator('#post-home').click();await context.close();
}}finally{await browser.close();}
