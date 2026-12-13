import {chromium} from '@playwright/test';
import {mkdir,writeFile,readFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {PlayerControls} from './player-controls.mjs';
import {captureBrowserVideo} from './browser-video-capture.mjs';
const base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)??'http://127.0.0.1:5186/',root='docs/evidencias/06b/feedback',seed=Number(process.argv.find(a=>a.startsWith('--seed='))?.slice(7)??947733);
const config=JSON.parse(await readFile('public/data/gameplay.json','utf8'));await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const page=await context.newPage(),errors=[],tiers=[],notices=[],observed=[];page.on('pageerror',e=>errors.push(e.message));let follower,video,final,passed=false;
try{
 await page.goto(base+`?qa=1&audit=1&seed=${seed}&mission=MISSION_BRIDGE`);await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 video=await captureBrowserVideo(context,page,root+'/combos.webm');follower=new PlayerControls(page).follow({categoriesOnly:true});const deadline=Date.now()+70000;
 while(Date.now()<deadline){
  if(follower.error)throw follower.error;
  // Read the committed notice and score in one browser task. Separate reads
  // can straddle the very capture that creates a combo. The notice can also
  // outlive the rolling streak, so validate its achieved maximum and own badge.
  const {s,current}=await page.evaluate(()=>{const s=window.__MOPZANIA_QA__(),node=document.querySelector('.arcade-callout');return{s,current:node?{event:node.dataset.event,tier:Number(node.dataset.tier),text:node.textContent}:null};});final=s;
  for(const n of s.feedback.history)if(!notices.some(old=>old.at===n.at&&old.id===n.id))notices.push(n);
  if(current?.event==='combo'&&!tiers.includes(current.tier)){assert(s.maxCombo>=config.comboThresholds[current.tier-1]);assert(current.text.includes('×'+(current.tier+1)));tiers.push(current.tier);observed.push({tier:current.tier,achievedMaxCombo:s.maxCombo,displayedMultiplier:current.tier+1,text:current.text});console.log(JSON.stringify(observed.at(-1)));await page.waitForTimeout(180);await page.screenshot({path:`${root}/combo-tier-${current.tier}.png`});}
  if(tiers.length===config.comboThresholds.length){passed=true;break;}
  if(s.state==='finished')break;await page.waitForTimeout(35);
 }
 await follower.stop();follower=undefined;
 assert.equal(final.score,final.collections.reduce((n,c)=>n+c.points,0));assert.deepEqual(errors,[]);
 if(final.state==='playing'){await page.keyboard.press('p');await page.locator('#pause-home').click();await page.locator('#play').waitFor();}else{await page.locator('#post-home').click();await page.locator('#play').waitFor();}
 assert.equal(await page.locator('.arcade-callout').count(),0);
}finally{
 if(follower)await follower.stop();const recording=video?await video.stop():undefined;
 await writeFile(root+'/combos.json',JSON.stringify({method:'Real classic collection, deliberately following all requirement categories through ordinary controls. Read-only snapshots; no score/state/clock injection. Exits using pause/home after observing the four real combo presentations; no victory is claimed by this inspection.',passed,seed,base,thresholds:config.comboThresholds,tiers,observed,notices,final,video:recording,errors},null,2));await context.close();await browser.close();
}
assert(passed,'All four real combo presentations must be observed');assert.deepEqual(tiers,[1,2,3,4]);console.log(JSON.stringify({passed,seed,maxCombo:final.maxCombo,tiers,score:final.score,errors}));
