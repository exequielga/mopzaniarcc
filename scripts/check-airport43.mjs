import {PlayerControls} from './player-controls.mjs';
import {chromium} from '@playwright/test';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {captureBrowserAudio} from './browser-audio-capture.mjs';
import {captureBrowserVideo} from './browser-video-capture.mjs';

const arg=(name,fallback)=>process.argv.find(a=>a.startsWith(`--${name}=`))?.split('=').slice(1).join('=')??fallback;
const mission=arg('mission','MISSION_AIRPORT'),base=arg('base','http://127.0.0.1:5173/');
const dir=arg('out','test-results/airport43'),record=process.argv.includes('--record');
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const timestampCapture=record;
const context=await browser.newContext({viewport:{width:1920,height:1080},...(record&&!timestampCapture?{recordVideo:{dir:`${dir}/raw`,size:{width:1280,height:720}}}:{})});
await captureBrowserAudio(context);await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const startedAt=Date.now(),page=await context.newPage(),video=page.video(),errors=[],requests=[],actions=[],fps=[],flightSamples=[],trafficSamples=[],crossingSamples=[],ceremonySamples=[],performanceSamples=[],controlResponses=[],timings={},stages=new Set();
const recorder=timestampCapture?await captureBrowserVideo(context,page,`${dir}/partida-completa-video.webm`):undefined;let videoReport;
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{requests.push({path:new URL(r.url()).pathname,status:r.status()});if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.route('**/*',r=>{assert.equal(new URL(r.request().url()).hostname,'127.0.0.1');return r.continue();});
const controls=new PlayerControls(page);
const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());
const shot=(name,clip)=>page.screenshot({path:`${dir}/${name}.png`,...(clip?{clip}:{})});
const heap=()=>page.evaluate(()=>performance.memory?{usedJSHeapSize:performance.memory.usedJSHeapSize,totalJSHeapSize:performance.memory.totalJSHeapSize,jsHeapSizeLimit:performance.memory.jsHeapSizeLimit}:null);
let final,audio;
try{
 const navigationAt=Date.now();await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();timings.menuReadyMs=Date.now()-navigationAt;timings.menuJSHeap=await heap();await page.waitForTimeout(450);await shot('menu');
 await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());await page.locator('#sound').click();
 await page.locator('#choose-work').click();await page.locator('#choose-'+mission).waitFor();await page.waitForFunction(()=>{const images=[...document.querySelectorAll('.works-art > img')];return images.length===4&&images.every(image=>image.complete&&image.naturalWidth>0&&!image.hidden);});await shot('seleccion');const chosenAt=Date.now();await page.locator('#choose-'+mission).click();
 await page.waitForFunction(()=>typeof window.__MOPZANIA_QA__==='function');timings.sceneReadyAfterChooseMs=Date.now()-chosenAt;timings.browserTimeOrigin=await page.evaluate(()=>performance.timeOrigin);
 const introduction=await read();if(['MISSION_INTRO','COUNTDOWN'].includes(introduction.missionState))await shot('introduccion');
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().world.cinema?.ready===true);timings.cinemaReadyAfterChooseMs=Date.now()-chosenAt;timings.preparationAfterSceneMs=timings.cinemaReadyAfterChooseMs-timings.sceneReadyAfterChooseMs;timings.sourcePreparationMs=(await read()).world.cinema.preparationMs;
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');timings.playingAfterChooseMs=Date.now()-chosenAt;timings.beforeRoundJSHeap=await heap();await shot('partida');
 if(mission==='MISSION_WATER')for(let i=0;i<6;i++){const s=await read(),key=i%2?'ArrowLeft':'ArrowRight',at=Date.now();await page.keyboard.down(key);await page.waitForFunction(x=>Math.abs(window.__MOPZANIA_QA__().x-x)>2,s.x);await page.keyboard.up(key);controlResponses.push(Date.now()-at);await page.waitForTimeout(40);}
 const began=Date.now();let paused=false,buildPaused=false,flightPaused=false,trafficPaused=false,ceremonyPaused=false;
 while(Date.now()-began<150000){
  const s=await read();final=s;fps.push(s.fps);await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());
  const performancePhase=s.world.ceremony?.active?'celebration':s.missionState==='PLAYING'?'playing':s.missionState==='CONSTRUCTION'?'construction':s.missionState.toLowerCase();performanceSamples.push({at:Date.now()-startedAt,phase:performancePhase,fps:s.fps,textureRGBAEstimate:s.estimatedTextureBytes,objects:s.sceneObjects});
  if(s.missionState==='PLAYING'&&s.elapsed>=20000&&!timings.duringRoundJSHeap)timings.duringRoundJSHeap=await heap();
  if(s.world.ceremony?.active&&!timings.duringCeremonyJSHeap)timings.duringCeremonyJSHeap=await heap();
  if(s.missionState==='PLAYING'){
   if(s.elapsed>8000&&!stages.has('playing')){stages.add('playing');await shot('partida');}
   if(s.power&&!stages.has(s.power.id)){stages.add(s.power.id);await shot(s.power.id);}
   if(s.elapsed>3000&&!paused){paused=true;await controls.release();await page.keyboard.press('p');const a=await read();await shot('pausa');await page.waitForTimeout(1100);const b=await read();assert.equal(b.elapsed,a.elapsed);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
   const bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y+12&&i.y+42>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
   let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
   if(target!==undefined)await controls.steer(s,target-(s.basket.x-s.x));else await controls.release();
  }
  if(s.missionState!=='PLAYING')await controls.release();const panel=page.locator('.interactive-build:visible');
  if(await panel.isVisible()){if(record){await shot('interaccion-'+(actions.length+1));await page.waitForTimeout(900);}actions.push({title:await panel.getAttribute('aria-label'),button:await panel.locator('button').innerText(),at:Date.now()});await panel.locator('button').click();}
  if(s.missionState==='CONSTRUCTION'){
   const c=s.world.cinema;if(c&&!stages.has(c.visualStage)){stages.add(c.visualStage);await shot('construccion-'+c.visualStage);}
   if(c?.frameIndex>8&&!buildPaused){buildPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(1300);const b=await read();assert.deepEqual(b.worldState,a.worldState);assert.deepEqual(b.world.cinema,a.world.cinema);await page.keyboard.press('p');}
   const plane=s.world.aircraft;
   if(plane?.visible){
    flightSamples.push({at:Date.now()-startedAt,...plane});
    if(!stages.has('flight-'+plane.phase)){stages.add('flight-'+plane.phase);await shot('vuelo-'+plane.phase);}
    if(plane.phase==='taxi'&&!flightPaused){flightPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(1100);const b=await read();assert.deepEqual(b.world.aircraft,a.world.aircraft);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   }
   const traffic=s.world.traffic;
   const crossing=s.world.crossing;
   if(crossing?.active&&!crossing.complete){crossingSamples.push({at:Date.now()-startedAt,...crossing});const section='cruce-'+Math.floor(crossing.anchor[0]/300);if(!stages.has(section)){stages.add(section);await shot(section);}}
   if(traffic?.active){
    trafficSamples.push({at:Date.now()-startedAt,...traffic});
    for(const vehicle of traffic.vehicles){const key='traffic-'+vehicle.id+'-'+vehicle.poseIndex;if([0,2,5,8,11].includes(vehicle.poseIndex)&&!stages.has(key)){stages.add(key);await shot('circulacion-'+vehicle.id+'-'+vehicle.poseIndex);}}
    if(traffic.vehicles[0].poseIndex>=4&&!traffic.vehicles[0].complete&&!trafficPaused){trafficPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(1200);const b=await read();assert.deepEqual(b.world.traffic,a.world.traffic);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   }
   const ceremony=s.world.ceremony;
   if(ceremony?.active&&mission!=='MISSION_WATER'){
    assert.equal(actions.length,3);assert(c.complete);ceremonySamples.push({at:Date.now()-startedAt,phase:ceremony.phase,complete:ceremony.complete});
    if(!stages.has('ceremony-'+ceremony.phase)){stages.add('ceremony-'+ceremony.phase);await shot('ceremony-'+ceremony.phase);}
    if(ceremony.phase==='functioning'&&!ceremonyPaused){ceremonyPaused=true;await page.keyboard.press('p');const a=await read();await page.waitForTimeout(800);const b=await read();assert.deepEqual(b.world.ceremony,a.world.ceremony);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   }
   if(ceremony?.active&&mission==='MISSION_WATER'){
    assert.equal(actions.length,3);assert(c.complete,'The tap waits for every complete construction frame');const hero=ceremony.actors.find(a=>a.role==='hero'),child=ceremony.actors.find(a=>a.role==='child');
    ceremonySamples.push({at:Date.now()-startedAt,phase:hero.phase,hero:hero.frameIndex,child:child.frameIndex,waterStarted:ceremony.waterStarted,complete:ceremony.complete});
    if(!stages.has('ceremony-'+hero.phase)){stages.add('ceremony-'+hero.phase);await shot('agua-'+hero.phase);}
    if([12,13,14].includes(child.frameIndex)&&!stages.has('water-level-'+child.frameIndex)){stages.add('water-level-'+child.frameIndex);await shot('llenado-'+child.frameIndex,{x:1150,y:650,width:500,height:400});}
    if(child.active&&!child.complete&&!ceremonyPaused){ceremonyPaused=true;await page.keyboard.press('p');const a=await read();await shot('pausa-agua');await page.waitForTimeout(1200);const b=await read();assert.deepEqual(b.world.ceremony,a.world.ceremony);assert.deepEqual(b.worldState,a.worldState);await page.keyboard.press('p');}
   }
  }
  if(s.missionState==='VICTORY'&&!stages.has('victory')){stages.add('victory');await shot('inauguracion');}
  if(s.missionState==='RESULTS'){await page.waitForTimeout(900);await shot('victoria');break;}
  await page.waitForTimeout(60);
 }
 assert.equal(final.missionState,'RESULTS');assert.equal(final.result.complete,true);assert.equal(final.elapsed,60000);assert.equal(final.constructionCount,1);assert.equal(final.world.cinema.complete,true);assert.equal(final.world.cinema.displayedFrames.length,final.world.cinema.expectedFrames);assert.equal(actions.length,3);assert.deepEqual(errors,[]);
 if(mission==='MISSION_BRIDGE'){assert.equal(final.world.crossing.vehicle,'dump-truck');assert.equal(final.world.crossing.drawnFrames.length,64);assert.equal(final.world.crossing.complete,true);assert.equal(final.world.crossing.visible,false);assert(final.world.crossing.bounds[2]<0);}
 if(mission==='MISSION_AIRPORT'){
  assert.equal(final.world.readyForVictory,true);assert.equal(final.world.aircraft.complete,true);assert.equal(final.world.aircraft.drawnFrames.length,104);assert.equal(final.world.aircraft.visible,false);
  assert.equal(final.world.aircraft.phase,'departed');assert.equal(final.world.aircraft.rotation,0);assert.equal(final.world.aircraft.calibration,'06-B');assert(Math.abs(final.world.aircraft.scaleX-.51)<1e-8);assert.equal(final.world.aircraft.flipX,false);assert(flightPaused);
  const medal=await page.locator('.result-award').getAttribute('style');assert(medal.includes('airport43/medal.webp'));assert.equal(final.world.resultsPresented,true);
 }
 if(mission!=='MISSION_WATER'&&final.world.ceremony){
  const c=final.world.ceremony;assert(c.complete);assert.deepEqual(c.cues.map(e=>e.event),['completed-work','expectation','opening','functioning','benefit','celebration','recognition','results']);assert.equal(c.actors.length,2);assert.equal(c.actors[0].drawnFrames.length,60);assert.equal(c.actors[1].drawnFrames.length,12);assert(ceremonyPaused);
  const seen={hero:new Set(),community:new Set()};for(let i=0;i<10;i++){const s=await read();for(const actor of s.world.ceremony.actors)seen[actor.role].add(actor.frame);await page.waitForTimeout(130);}assert(seen.hero.size>1);assert(seen.community.size>1);
 }
 if(mission==='MISSION_ROAD'){
  assert.equal(final.world.readyForVictory,true);assert.equal(final.world.traffic.complete,true);assert.equal(final.world.traffic.vehicles.length,2);assert(trafficPaused);
  for(const vehicle of final.world.traffic.vehicles){assert.equal(vehicle.complete,true);assert.equal(vehicle.visible,true);assert.equal(vehicle.drawnFrames.length,12);assert.equal(vehicle.rotation,0);assert.equal(vehicle.flipX,false);}
  assert.equal(final.world.resultsPresented,true);assert((await page.locator('.result-award').getAttribute('style')).includes('road44/medal.webp'));assert.equal(await page.locator('#victory-heading').innerText(),'¡MISIÓN COMPLETADA!');
 }
 if(mission==='MISSION_WATER'){
  assert.equal(final.world.readyForVictory,true);assert.equal(final.world.ceremony.complete,true);assert.equal(final.world.ceremony.flowStopped,true);assert(final.world.ceremony.drawLog.every((f,i,log)=>f.atMs>=0&&(i===0||f.atMs>=log[i-1].atMs)));assert(!final.audio.sounds.some(sound=>sound.key==='sfx-water'&&sound.playing));assert.deepEqual(final.world.ceremony.actors.map(a=>a.drawnFrames.length),[84,21,12]);assert.equal(new Set(final.world.ceremony.cues.map(c=>c.cue)).size,6);assert(ceremonyPaused);
  assert.equal(final.world.resultsPresented,true);assert((await page.locator('.result-award').getAttribute('style')).includes('water45/medal.webp'));assert.equal(await page.locator('#victory-heading').innerText(),'¡MISIÓN COMPLETADA!');
  const frames={hero:new Set(),community:new Set()};for(let i=0;i<8;i++){const s=await read();for(const role of Object.keys(frames))frames[role].add(s.world.ceremony.actors.find(a=>a.role===role).frame);await page.waitForTimeout(140);}assert(frames.hero.size>1);assert(frames.community.size>1);
 }
 if(['MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'].includes(mission)){
  for(const size of [{width:1366,height:768},{width:1280,height:720},{width:844,height:390}]){await page.setViewportSize(size);await page.evaluate(()=>new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done))));await shot('resultados-'+size.width+'x'+size.height);for(const id of ['retry-round','other-work','finish-home']){const box=await page.locator('#'+id).boundingBox();assert(box.y+box.height<=size.height+1,JSON.stringify({size,id,box}));assert(box.x+box.width<=size.width+1,JSON.stringify({size,id,box}));}}
  await page.setViewportSize({width:1920,height:1080});
  if(record){await page.waitForTimeout(1800);await shot('victoria');}
 }
 final=await read();timings.resultsJSHeap=await heap();
 audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());await writeFile(`${dir}/audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;
 const orderedFPS=[...fps].sort((a,b)=>a-b);
 const phasePerformance=Object.fromEntries([...new Set(performanceSamples.map(s=>s.phase))].map(phase=>{const samples=performanceSamples.filter(s=>s.phase===phase),values=samples.map(s=>s.fps).sort((a,b)=>a-b);return[phase,{samples:values.length,meanFPS:values.reduce((a,b)=>a+b,0)/values.length,medianFPS:values[Math.floor(values.length*.5)],p10FPS:values[Math.floor(values.length*.1)],maxTextureRGBAEstimate:Math.max(...samples.map(s=>s.textureRGBAEstimate))}];}));
 const finishedAt=Date.now();videoReport=await recorder?.stop();
 const summary={mission,base,method:'Actual 60-second round and real mouse/keyboard/button inputs, including all three interactive construction actions. Read-only QA; no score, time or state injection.',startedAt,durationMs:finishedAt-startedAt,video:videoReport,timings,controlResponsesMs:controlResponses,controlResponseMethod:'Browser keydown to observed movement >2 logical pixels; includes automation/IPC/polling overhead, not hardware input latency.',actions,final,flightSamples,trafficSamples,crossingSamples,ceremonySamples,phasePerformance,performanceSamples,fps:{samples:fps.length,mean:fps.reduce((a,b)=>a+b,0)/fps.length,median:orderedFPS[Math.floor(orderedFPS.length*.5)],p10:orderedFPS[Math.floor(orderedFPS.length*.1)],minimum:orderedFPS[0]},audio,requests,errors};
 await writeFile(`${dir}/validation.json`,JSON.stringify(summary,null,2));console.log(JSON.stringify({mission,score:final.score,frames:final.world.cinema.displayedFrames.length,actions:actions.map(a=>a.button),errors}));
}finally{if(recorder&&!videoReport)await recorder.stop().catch(()=>{});await context.close();if(video)await copyFile(await video.path(),`${dir}/partida-completa-video.webm`);await browser.close();}
