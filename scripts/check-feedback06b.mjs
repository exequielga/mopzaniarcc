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
 const video=await captureBrowserVideo(context,page,`${out}/round-${seed}.webm`),started=Date.now(),follower=controls.follow();let last;
 try{
 while(Date.now()-started<75000){
  if(follower.error)throw follower.error;
  const s=await read();last=s;assert.equal(await page.locator('.arcade-callout').count(),s.feedback.disposed?0:1);assert.equal(await page.locator('#round-event').count(),0);
  const notice=s.feedback.history.at(-1);if(notice&&!seen.has(notice.at+':'+notice.id)){seen.add(notice.at+':'+notice.id);notices.push(notice);await page.screenshot({path:`${out}/${seed}-${notice.id}-${notice.tier}-${notices.length}.png`});}
  if(s.state==='finished')break;
  await page.waitForTimeout(35);
 }
 }finally{await follower.stop();}
 if(follower.error)throw follower.error;
 assert.equal(last.state,'finished');assert.equal(last.score,last.collections.reduce((n,c)=>n+c.points,0));assert(last.feedback.history.length<=24);assert.deepEqual(errors,[]);
 const requiredEvent=seed===EARLY_SEED?'star-rain':'requirement-rush',passed=last.roundEvents.includes(requiredEvent)&&notices.some(n=>n.id===requiredEvent)&&notices.filter(n=>n.id==='final-rush'||n.title==='¡RECTA FINAL!').length===1;
 const meta=await video.stop();await writeFile(`${out}/${seed}.json`,JSON.stringify({method:'Real classic60-second round and ordinary controls. Seed947733 was selected by searching the existing unchanged public spawn algorithm for early category opportunities and short travel; no scoring, state or clock injection.',passed,seed,base,video:meta,notices,final:last,errors},null,2));
 if(seed===EARLY_SEED)assert(last.roundEvents.includes('star-rain'),'The real round must reach star-rain through complete requirements');else assert(last.roundEvents.includes('requirement-rush'));
 assert(notices.some(n=>n.id===requiredEvent),'The real event must also be presented by the shared feedback component');
 assert.equal(notices.filter(n=>n.id==='final-rush'||n.title==='¡RECTA FINAL!').length,1);console.log(JSON.stringify({seed,maxCombo:last.maxCombo,events:last.roundEvents,notices:notices.map(n=>[n.id,n.tier]),errors}));await page.locator('#post-home').click();await context.close();
}
 const context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
 const page=await context.newPage(),errors=[],lives=[],notices=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const controls=new PlayerControls(page),follower=controls.follow({distractors:true}),video=await captureBrowserVideo(context,page,out+'/lives.webm'),started=Date.now();let final;
 try{while(Date.now()-started<55000){
  if(follower.error)throw follower.error;
  const q=await page.evaluate(()=>({game:window.__MOPZANIA_QA__?.(),run:window.__MOPZANIA_RUN_QA__?.(),screen:document.querySelector('#ui').dataset.screen}));
  if(q.run&&!lives.includes(q.run.lives)){lives.push(q.run.lives);if(q.game){notices.push(...q.game.feedback.history.filter(n=>!notices.some(old=>old.id===n.id&&old.at===n.at)));if(q.run.lives<3)await page.screenshot({path:out+`/lives-${q.run.lives}.png`});}}
  if(q.screen==='mopzania'&&q.run?.state==='lost'){final=q;break;}
  await page.waitForTimeout(35);
 }}finally{await follower.stop();}
 if(follower.error)throw follower.error;
 assert.deepEqual(lives,[3,2,1,0]);assert.equal(final.run.reason,'lives');assert(notices.some(n=>n.id==='life-lost'));assert(notices.some(n=>n.id==='last-life'));assert.equal(notices.at(-1).id,'game-over');assert.equal(await page.locator('.arcade-callout,.interactive-build,.stage06b').count(),0);assert.deepEqual(errors,[]);
 const meta=await video.stop();await writeFile(out+'/lives.json',JSON.stringify({method:'Ordinary controls deliberately catch three actual distractors. Real life notices, final game-over and complete removal after scene change; no score/state/clock injection.',passed:true,base,lives,notices,final,video:meta,errors},null,2));console.log(JSON.stringify({lives,notices:notices.map(n=>n.id),errors}));await context.close();
}finally{await browser.close();}
