import {chromium} from '@playwright/test';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {captureBrowserAudio} from './browser-audio-capture.mjs';

const arg=(name,fallback)=>process.argv.find(a=>a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')??fallback;
const mission=arg('mission','MISSION_AIRPORT'),base=arg('base','http://127.0.0.1:5173/');
const dir=arg('out','test-results/airport43'),record=process.argv.includes('--record');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1920,height:1080},...(record?{recordVideo:{dir:`${dir}/raw`,size:{width:1280,height:720}}}:{})});
await captureBrowserAudio(context);await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const startedAt=Date.now(),page=await context.newPage(),video=page.video(),errors=[],requests=[],actions=[],fps=[],flightSamples=[],stages=new Set();
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{requests.push({path:new URL(r.url()).pathname,status:r.status()});if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.route('**/*',r=>{assert.equal(new URL(r.request().url()).hostname,'127.0.0.1');return r.continue();});
const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());
const shot=name=>page.screenshot({path:`${dir}/${name}.png`});
let final,audio;
try{
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();await shot('menu');
 await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());await page.locator('#sound').click();
 await page.locator('#choose-work').click();await shot('seleccion');await page.locator('#choose-'+mission).click();
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');await shot('partida');
 const began=Date.now();let paused=false,buildPaused=false,flightPaused=false;
 while(Date.now()-began<150000){
  const s=await read();final=s;fps.push(s.fps);await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());
  if(s.missionState==='PLAYING'){
   if(s.elapsed>8000&&!stages.has('playing')){stages.add('playing');await shot('partida');}
   if(s.power&&!stages.has(s.power.id)){stages.add(s.power.id);await shot(s.power.id);}
   if(s.elapsed>3000&&!paused){paused=true;await page.keyboard.press('p');const a=await read();await shot('pausa');await page.waitForTimeout(1100);const b=await read();assert.equal(b.elapsed,a.elapsed);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
   const bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y+12&&i.y+42>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
   let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
   if(target!==undefined){const b=await page.locator('#game canvas').boundingBox();await page.mouse.move(b.x+(target-(s.basket.x-s.x))/1920*b.width,b.y+b.height*.7);}
  }
  const panel=page.locator('.interactive-build:visible');
  if(await panel.isVisible()){actions.push({title:await panel.getAttribute('aria-label'),button:await panel.locator('button').innerText(),at:Date.now()});await panel.locator('button').click();}
  if(s.missionState==='CONSTRUCTION'){
   const c=s.world.cinema;if(c&&!stages.has(c.visualStage)){stages.add(c.visualStage);await shot('construccion-'+c.visualStage);}
   if(c?.frameIndex>8&&!buildPaused){buildPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(1300);const b=await read();assert.deepEqual(b.worldState,a.worldState);assert.deepEqual(b.world.cinema,a.world.cinema);await page.keyboard.press('p');}
   const plane=s.world.aircraft;
   if(plane?.visible){
    flightSamples.push({at:Date.now()-startedAt,...plane});
    if(!stages.has('flight-'+plane.phase)){stages.add('flight-'+plane.phase);await shot('vuelo-'+plane.phase);}
    if(plane.phase==='taxi'&&!flightPaused){flightPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(1100);const b=await read();assert.deepEqual(b.world.aircraft,a.world.aircraft);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   }
  }
  if(s.missionState==='VICTORY'&&!stages.has('victory')){stages.add('victory');await shot('inauguracion');}
  if(s.missionState==='RESULTS'){await page.waitForTimeout(900);await shot('victoria');break;}
  await page.waitForTimeout(60);
 }
 assert.equal(final.missionState,'RESULTS');assert.equal(final.result.complete,true);assert.equal(final.elapsed,60000);assert.equal(final.constructionCount,1);assert.equal(final.world.cinema.complete,true);assert.equal(final.world.cinema.displayedFrames.length,final.world.cinema.expectedFrames);assert.equal(actions.length,3);assert.deepEqual(errors,[]);
 if(mission==='MISSION_AIRPORT'){
  assert.equal(final.world.readyForVictory,true);assert.equal(final.world.aircraft.complete,true);assert.equal(final.world.aircraft.drawnFrames.length,20);assert.equal(final.world.aircraft.visible,false);
  assert.equal(final.world.aircraft.phase,'departed');assert.equal(final.world.aircraft.rotation,0);assert.equal(final.world.aircraft.scaleX,.83);assert(flightPaused);
  const medal=await page.locator('.result-award').getAttribute('style');assert(medal.includes('airport43/medal.webp'));assert.equal(final.world.resultsPresented,true);
  for(const size of [{width:1366,height:768},{width:1280,height:720},{width:844,height:390}]){await page.setViewportSize(size);await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));await shot('resultados-'+size.width+'x'+size.height);for(const id of ['retry-round','other-work','finish-home']){const box=await page.locator('#'+id).boundingBox();assert(box.y+box.height<=size.height+1,JSON.stringify({size,id,box}));assert(box.x+box.width<=size.width+1,JSON.stringify({size,id,box}));}}
  await page.setViewportSize({width:1920,height:1080});
 }
 audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());await writeFile(`${dir}/audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;
 const summary={mission,base,method:'Actual 60-second round and real mouse/button inputs, including all three interactive construction actions. Read-only QA; no score, time or state injection.',startedAt,durationMs:Date.now()-startedAt,actions,final,flightSamples,fps:{samples:fps.length,mean:fps.reduce((a,b)=>a+b,0)/fps.length},audio,requests,errors};
 await writeFile(`${dir}/validation.json`,JSON.stringify(summary,null,2));console.log(JSON.stringify({mission,score:final.score,frames:final.world.cinema.displayedFrames.length,actions:actions.map(a=>a.button),errors}));
}finally{await context.close();if(video)await copyFile(await video.path(),`${dir}/partida-completa-video.webm`);await browser.close();}
