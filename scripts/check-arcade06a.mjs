import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep} from 'node:path';
import assert from 'node:assert/strict';
import {PlayerControls} from './player-controls.mjs';
import {captureBrowserAudio} from './browser-audio-capture.mjs';
import {captureBrowserVideo} from './browser-video-capture.mjs';
const option=(key,fallback)=>process.argv.find(a=>a.startsWith(`--${key}=`))?.slice(key.length+3)??fallback;
const base=option('base','http://127.0.0.1:5175/'),out=option('out','docs/evidencias/06a/dev'),touch=process.argv.includes('--touch'),record=process.argv.includes('--record');
const exhibition=process.argv.includes('--exhibition'),reduced=process.argv.includes('--reduced');
const transitionChecks=process.argv.includes('--transition-checks'),transitionReviews=[];
if(!resolve(out).startsWith(resolve('.')+sep))throw Error('La evidencia debe quedar dentro del repositorio');
await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:touch});
await context.addInitScript(()=>{
 window.__ARCADE_CAPTURE_EVENTS__=[];
 const log=event=>window.__ARCADE_CAPTURE_EVENTS__.push({event:event.type,at:Date.now(),hidden:document.hidden});
 for(const type of ['webglcontextlost','webglcontextrestored','visibilitychange'])document.addEventListener(type,log,true);
 for(const type of ['blur','focus'])window.addEventListener(type,log);
 window.__GRAND_DRAW_OBSERVATION__=[];
 new MutationObserver(records=>{for(const record of records){if(record.target instanceof HTMLCanvasElement&&record.target.matches('.gv-hero')){const frame=Number(record.target.dataset.frame);if(Number.isInteger(frame)&&!window.__GRAND_DRAW_OBSERVATION__.includes(frame))window.__GRAND_DRAW_OBSERVATION__.push(frame);}}}).observe(document,{subtree:true,attributes:true,attributeFilter:['data-frame']});
});
if(record)await captureBrowserAudio(context);
const page=await context.newPage(),recorder=record?await captureBrowserVideo(context,page,out+'/partida-completa-video.webm'):undefined,errors=[],stages=[],actions=[[],[],[],[]],seen=new Set(),samples=[],loads=[],markers=[],phaseLog=[];
page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>loads.push({at:Date.now(),path:new URL(r.url()).pathname}));
page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
let final,passed=false,lastMission,lastPhase,audio,videoReport,grandPresentation;const started=Date.now();
const preservation=()=>page.evaluate(()=>Object.fromEntries(['mopzania.progress.v2','mopzania.progress.qa.v2','mopzania.record.v1','mopzania.visual.v1','mopzania.controls.v1'].map(k=>[k,localStorage.getItem(k)])));
try{
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();
 if(record)await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());
 if(await page.locator('#sound').getAttribute('aria-pressed')!=='true')await page.locator('#sound').click();
 if(reduced&&await page.locator('#motion').getAttribute('aria-pressed')!=='true')await page.locator('#motion').click();
 if(touch){await page.locator('#control-settings').click();await page.locator('input[value="touch"]').check();await page.locator('#control-done').click();}
 if(exhibition){await page.locator('#settings-open').click();await page.locator('#exhibition-open').click();await page.locator('[name="enabled"]').check();await page.locator('[name="idleSeconds"]').fill('15');if(reduced)await page.locator('[name="reducedMotion"]').check();await page.locator('#organizer-save').click();}
 const before=await preservation();await page.screenshot({path:out+'/menu.png'});await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').waitFor();await page.screenshot({path:out+'/presentacion.png'});await page.locator('#arcade-start').click();
 const controls=new PlayerControls(page);
 while(Date.now()-started<420000){
  const {s,r,screen}=await page.evaluate(()=>({s:window.__MOPZANIA_QA__?.(),r:window.__MOPZANIA_RUN_QA__?.(),screen:document.querySelector('#ui').dataset.screen}));
  if(record)await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());
  const phase=screen+'/'+s?.missionState+'/'+r?.state;if(phase!==lastPhase){phaseLog.push({at:Date.now(),phase,stage:r?.stage});console.log(JSON.stringify({phase,stage:r?.stage,errors}));lastPhase=phase;}
  if(screen==='error'||errors.length){await page.screenshot({path:out+'/error.png'});throw Error(await page.locator('#ui').innerText());}
  if(!r){await page.waitForTimeout(70);continue;}
  final=r;
  if(r.state==='lost'){await page.screenshot({path:out+'/derrota.png'});throw Error('El jugador de aceptación perdió: '+r.reason+' en '+r.missionId);}
  if(r.state==='collecting'&&s?.state==='playing'){
   if(lastMission!==s.missionId){lastMission=s.missionId;assert.equal(r.lives,3);assert.equal(s.score,0);assert.equal(await page.locator('.arcade-current-combo b').innerText(),'0 · ×1');markers.push({label:'recoleccion-'+r.stage,wallAt:Date.now()});await page.screenshot({path:`${out}/hud-${r.stage}.png`});console.log(JSON.stringify({stage:r.stage,mission:s.missionId,lives:r.lives,total:r.total}));}
   samples.push({stage:r.stage,at:Date.now()-started,elapsed:s.elapsed,fps:s.fps,textures:s.textureCount,textureBytes:s.estimatedTextureBytes,objects:s.sceneObjects,lives:r.lives,score:r.total});
   // A visitor can prioritize unfinished categories instead of chasing every
   // optional star/power across the screen. Decisions use read-only snapshots.
   const needed=s.items.filter(i=>Object.hasOwn(s.requirements,i.kind)&&s.requirements[i.kind]<3&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
   if(needed)await controls.steer(s,needed.x-(s.basket.x-s.x));else await controls.hold(0,s.input.mode);
  }else await controls.release();
  const button=page.locator('.interactive-build:visible button');if(await button.isVisible()){
   const label=await page.locator('.interactive-build:visible').getAttribute('aria-label');await button.click();actions[r.stage].push(label);
  }
  if(s){const w=s.world,operation=w.crossing?.active&&w.crossing.anchor[0]>700&&w.crossing.anchor[0]<1100?'tolva':w.traffic?.vehicles.some(v=>v.active&&v.poseIndex===5)?'vehiculos':w.aircraft?.phase==='rotate'?'despegue':w.ceremony?.phase==='jump'?'agua':undefined;
   if(operation&&!seen.has(operation)){seen.add(operation);markers.push({label:operation,wallAt:Date.now()});await page.screenshot({path:`${out}/operacion-${operation}.png`});}
   if((r.state==='transition'||r.state==='won')&&!stages.some(x=>x.stage===r.stage)){
    if(transitionChecks){
     await page.waitForTimeout(650);await page.keyboard.press('p');await page.waitForFunction(()=>window.__MOPZANIA_QA__().state==='paused');
     const paused=await page.evaluate(()=>window.__MOPZANIA_QA__());assert.deepEqual(paused.camera,{x:0,y:0,width:1920,height:1080,scrollX:0,scrollY:0});assert.equal(paused.world.resultsPresented,false);assert(paused.arcadePresentation);
     await page.waitForTimeout(450);const frozen=await page.evaluate(()=>window.__MOPZANIA_QA__());assert.deepEqual(frozen.arcadePresentation,paused.arcadePresentation);assert.deepEqual(frozen.worldState,paused.worldState);assert.equal(frozen.score,paused.score);
     const layouts=[];for(const viewport of [{width:1920,height:1080},{width:1280,height:720},{width:844,height:390},{width:667,height:280}]){
      await page.setViewportSize(viewport);await page.waitForTimeout(100);const boxes=await page.locator('.stage06b-reward,.stage06b-route,.stage06b-next,.stage06b-exit').evaluateAll(nodes=>nodes.map(n=>{const r=n.getBoundingClientRect();return{x:r.x,y:r.y,width:r.width,height:r.height};}));
      for(const box of boxes){assert(box.x>=-1&&box.y>=-1);assert(box.x+box.width<=viewport.width+1&&box.y+box.height<=viewport.height+1,JSON.stringify({viewport,box}));}
      const layout=await page.evaluate(()=>window.__MOPZANIA_LAYOUT_QA__());assert.equal(layout.geometry.cropTop,0);assert(layout.canvas.width<=viewport.width+1&&layout.canvas.height<=viewport.height+1);
      assert.equal(await page.locator('.hud-clock:visible,.requirement-hud:visible,.arcade-current-combo:visible').count(),0);await page.screenshot({path:`${out}/transition-${r.stage}-${viewport.width}.png`});layouts.push({viewport,boxes,layout});
     }
     await page.setViewportSize({width:1280,height:720});await page.keyboard.press('p');
     // Exercise the public browser lifecycle handler, as in the ceremony
     // regressions. This sends a blur event; it does not alter game state.
     await page.evaluate(()=>window.dispatchEvent(new Event('blur')));
     await page.waitForFunction(()=>window.__MOPZANIA_QA__().state==='paused');const focusPaused=await page.evaluate(()=>window.__MOPZANIA_QA__().arcadePresentation);await page.waitForTimeout(250);assert.deepEqual(await page.evaluate(()=>window.__MOPZANIA_QA__().arcadePresentation),focusPaused);await page.keyboard.press('p');
     await page.setViewportSize({width:390,height:844});await page.locator('.orientation-dialog').waitFor({state:'visible'});const rotated=await page.evaluate(()=>window.__MOPZANIA_QA__().arcadePresentation);await page.waitForTimeout(250);assert.deepEqual(await page.evaluate(()=>window.__MOPZANIA_QA__().arcadePresentation),rotated);await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').click();await page.setViewportSize({width:1280,height:720});
     transitionReviews.push({stage:r.stage,layouts,pause:true,focus:true,orientation:true,camera:paused.camera,resultsPresented:paused.world.resultsPresented});
    }
    assert.equal(s.missionState,'RESULTS');assert.equal(actions[r.stage].length,3);assert.equal(w.cinema.displayedFrames.length,r.stage===2?60:45);assert(w.readyForVictory);stages.push({stage:r.stage,at:Date.now(),run:r,world:w,score:s.score,objects:s.sceneObjects,textures:s.textureCount,audio:s.audio,heap:await page.evaluate(()=>performance.memory?.usedJSHeapSize??null)});markers.push({label:'completada-'+r.stage,wallAt:Date.now()});await page.screenshot({path:`${out}/etapa-${r.stage}.png`});
   }
  }
  if(r.state==='won'&&screen==='mopzania'){
   const grand=page.locator('.grand-victory-dialog');await grand.waitFor();
   const chapters=new Set(),heroFrames=new Set(),grandDeadline=Date.now()+25000;
   while(Date.now()<grandDeadline){
    const presentation=await grand.evaluate(node=>({chapter:Number(node.dataset.chapter),frame:node.querySelector('.gv-hero')?.dataset.frame}));chapters.add(presentation.chapter);if(presentation.frame!==undefined)heroFrames.add(Number(presentation.frame));if(presentation.frame==='11')break;await page.waitForTimeout(35);
   }
   grandPresentation={chapters:[...chapters],heroFrames:await page.evaluate(()=>window.__GRAND_DRAW_OBSERVATION__)};assert.deepEqual(grandPresentation.chapters,reduced?[4]:[0,1,2,3,4]);assert.deepEqual(grandPresentation.heroFrames,reduced?[11]:Array.from({length:12},(_,i)=>i));
   markers.push({label:'gran-victoria',wallAt:Date.now()});await page.screenshot({path:out+'/gran-victoria.png'});await page.locator('#grand-victory-next').click();await page.screenshot({path:out+'/resultado.png'});
   assert.equal(stages.length,4);assert.equal(r.completed.length,4);assert.equal(r.total,r.completed.reduce((n,x)=>n+x.score,0));assert.deepEqual(errors,[]);
   await page.locator('#arcade-home').click();await page.locator('#play').waitFor();assert.deepEqual(await preservation(),before);passed=true;break;
  }
  await page.waitForTimeout(35);
 }
 assert(passed,'El desafío no terminó en el límite de tiempo');
}finally{
 if(record){audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());await writeFile(out+'/audio.webm',Buffer.from(audio.base64,'base64'));delete audio.base64;videoReport=await recorder.stop();}
 const browserEvents=await page.evaluate(()=>window.__ARCADE_CAPTURE_EVENTS__??[]);
 await writeFile(out+'/validation.json',JSON.stringify({method:'Ordinary player controls and all12 real construction buttons; read-only diagnostics; no score, state, position or clock injection.',base,touch,exhibition,reduced,started,durationMs:Date.now()-started,passed,actions,stages,transitionReviews,final,grandPresentation,samples,loads,phaseLog,markers,audio,video:videoReport,browserEvents,errors},null,2));
 await context.close();await browser.close();
}
