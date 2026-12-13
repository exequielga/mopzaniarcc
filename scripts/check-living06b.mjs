import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {captureBrowserVideo} from './browser-video-capture.mjs';
const base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)??'http://127.0.0.1:5176/';
const root='docs/evidencias/06b/living';await mkdir(root,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const selected=process.argv.find(a=>a.startsWith('--site='))?.slice(7);if(selected)assert(['bridge','road','water','airport'].includes(selected));
try{for(const site of selected?[selected]:['bridge','road','water','airport']){
 const context=await browser.newContext({viewport:{width:1280,height:720}}),page=await context.newPage(),errors=[],samples=[],markers=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 const read=()=>page.evaluate(()=>window.__MOPZANIA_CALIBRATION_QA__());
 await page.goto(base+`?dev=visual&mission=MISSION_${site.toUpperCase()}&calibration=inspect`);await page.locator('#calibration-play').waitFor();
 await page.locator('#ui').evaluate(el=>el.style.visibility='hidden');const recorder=await captureBrowserVideo(context,page,`${root}/${site}.webm`),start=Date.now();
 let pair=false,pause=false;
 while(Date.now()-start<32000){
  const at=Date.now()-start,q=await read();samples.push({at,fps:q.fps,living:q.world.worksite.polish.livingWorld,phase:q.world.ceremony.phase});
  if(!pair&&at>=5000){pair=true;await page.screenshot({path:`${root}/${site}-a.png`});await page.waitForTimeout(750);await page.screenshot({path:`${root}/${site}-b.png`});}
  if(!pause&&at>=16000){pause=true;await page.locator('#ui').evaluate(el=>el.style.visibility='');await page.locator('#pause-preview').click();const before=(await read()).world;await page.waitForTimeout(500);assert.deepEqual((await read()).world,before);await page.locator('#pause-preview').click();await page.locator('#ui').evaluate(el=>el.style.visibility='hidden');markers.push({phase:'pause verified',at:Date.now()-start});}
  await page.waitForTimeout(180);
 }
 await page.locator('#ui').evaluate(el=>el.style.visibility='');await page.locator('#calibration-play').click();await page.locator('#ui').evaluate(el=>el.style.visibility='hidden');markers.push({phase:'construction',at:Date.now()-start});
 const until=Date.now()+42000;let q;
 while(Date.now()<until){q=await read();samples.push({at:Date.now()-start,fps:q.fps,living:q.world.worksite.polish.livingWorld,phase:q.world.ceremony.phase});await page.waitForTimeout(180);}
 assert(q.world.readyForVictory);assert.equal(q.world.cinema.displayedFrames.length,site==='water'?60:45);assert.equal(q.world.worksite.polish.livingWorld.profile,'celebration');assert(q.world.worksite.polish.livingWorld.visible>0);assert.equal(q.world.worksite.polish.livingWorld.artwork.newTextures,0);
 await page.screenshot({path:`${root}/${site}-final.png`});await page.waitForTimeout(750);await page.screenshot({path:`${root}/${site}-final-b.png`});
 const video=await recorder.stop();assert(video.durationMs>=74000);assert.deepEqual(errors,[]);
 await writeFile(`${root}/${site}.json`,JSON.stringify({method:'Visual inspection only; no active round, scores or progression. Real32s collection backdrop, ordinary pause button, then canonical construction and inauguration; no clock injection.',base,site,video,markers,samples,final:q,errors},null,2));console.log(JSON.stringify({site,seconds:video.durationMs/1000,frames:q.world.cinema.displayedFrames.length,regions:q.world.worksite.polish.livingWorld.artwork.regions.length,errors}));await context.close();
}}finally{await browser.close();}
