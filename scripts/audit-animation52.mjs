import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {PlayerControls} from './player-controls.mjs';
import {captureBrowserVideo} from './browser-video-capture.mjs';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
const arg=(key,fallback)=>process.argv.find(s=>s.startsWith('--'+key+'='))?.slice(key.length+3)??fallback;
const phase=arg('phase','before'),base=arg('base','http://127.0.0.1:5173/'),out=arg('out','docs/evidencias/animation52/'+phase);
assert(['before','after'].includes(phase),'Fase de medición inválida');
const baseline=JSON.parse(await readFile('docs/evidencias/animation52/inventory-before.json','utf8')),sourceHashes={};
for(const [path,hash]of Object.entries(baseline.sources)){sourceHashes[path]=createHash('sha256').update(await readFile(path)).digest('hex');if(phase==='before')assert.equal(sourceHashes[path],hash,'La medición before exige las fuentes originales auditadas; no etiquetar el reproductor nuevo como baseline');}
if(phase==='after')for(const path of ['src/animation/PresentationClock.ts','src/animation/BitmapWindow.ts','src/education/TutorialPractice.ts'])sourceHashes[path]=createHash('sha256').update(await readFile(path)).digest('hex');
const missions=process.argv.includes('--all')?['BRIDGE','AIRPORT','ROAD','WATER']:[arg('mission','WATER')];await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const sources=JSON.parse(await readFile('public/assets/water45/ceremony.json','utf8'));
try{for(const mission of missions){
 const context=await browser.newContext({viewport:{width:1280,height:720}});
 await context.addInitScript(()=>{
  localStorage.setItem('mopzania.tutorial.v2','seen');
  performance.setResourceTimingBufferSize(10000);
  const a={frames:[],engine:[],decode:[],audio:[],longTasks:[],liveBitmaps:0,peakBitmaps:0,canvasUploads:0,states:[],heap:[],completions:[],waits:[],playerFrames:[],uploads:[]};window.__ANIMATION52_AUDIT__=a;
  const bitmap=window.createImageBitmap.bind(window),close=ImageBitmap.prototype.close,owned=new WeakSet();
  window.createImageBitmap=async(...args)=>{const at=performance.now(),b=await bitmap(...args);owned.add(b);a.liveBitmaps++;a.peakBitmaps=Math.max(a.peakBitmaps,a.liveBitmaps);a.decode.push({at,ms:performance.now()-at,width:b.width,height:b.height});return b;};
  ImageBitmap.prototype.close=function(){if(owned.delete(this))a.liveBitmaps--;return close.call(this);};
  const draw=CanvasRenderingContext2D.prototype.drawImage;CanvasRenderingContext2D.prototype.drawImage=function(...args){if(args[0] instanceof ImageBitmap)a.canvasUploads++;return draw.apply(this,args);};
  if(window.AudioBufferSourceNode){const start=AudioBufferSourceNode.prototype.start;AudioBufferSourceNode.prototype.start=function(...args){a.audio.push({at:performance.now(),duration:this.buffer?.duration??null});return start.apply(this,args);};}
  try{new PerformanceObserver(list=>{for(const e of list.getEntries())a.longTasks.push({at:e.startTime,ms:e.duration});}).observe({entryTypes:['longtask']});}catch{}
  for(const Type of [window.WebGLRenderingContext,window.WebGL2RenderingContext])if(Type)for(const name of ['texImage2D','texSubImage2D']){const original=Type.prototype[name];Type.prototype[name]=function(...args){const source=args.at(-1),at=performance.now(),result=original.apply(this,args);if(source instanceof HTMLCanvasElement&&source.width>=1280)a.uploads.push({at,ms:performance.now()-at,width:source.width,height:source.height});return result;};}
  const raf=window.requestAnimationFrame.bind(window),seen=new Map();let lastTick=-1,lastState='',lastSample=0;
  window.requestAnimationFrame=callback=>raf(stamp=>{
   callback(stamp);const read=window.__MOPZANIA_QA__;if(!read)return;const s=read();const at=performance.now();for(const[k,active]of [['interactive',document.querySelector('#ui').classList.contains('interactive-build-wait')],['pause',s.state==='paused']]){if(seen.get('wait-'+k)!==active){seen.set('wait-'+k,active);a.waits.push({kind:k,active,at});}}if(s.timing.lastNow===lastTick)return;lastTick=s.timing.lastNow;
   const now=performance.now();if(s.missionState!==lastState){lastState=s.missionState;a.states.push({at:now,state:lastState});}
   if(now-lastSample>200){a.engine.push({at:now,state:s.missionState,fps:s.fps,rgba:s.estimatedTextureBytes,objects:s.sceneObjects});if(performance.memory)a.heap.push({at:now,bytes:performance.memory.usedJSHeapSize});lastSample=now;}
   const record=(track,id,index,extra={})=>{if(id==null||seen.get(track)===id)return;seen.set(track,id);a.frames.push({track,id,index,at:now,...extra});};
   if(s.missionState==='PLAYING'&&seen.get('player')!==s.frame){seen.set('player',s.frame);a.playerFrames.push({at:now,id:s.frame,animation:s.animation,velocity:s.velocity});}
   for(const[track,complete]of [['cinema',s.world.cinema?.complete],['aircraft',s.world.aircraft?.complete],...(s.world.traffic?.vehicles??[]).map(v=>[v.id,v.complete]),...(s.world.ceremony?.actors??[]).map(v=>[v.role,v.complete])])if(complete&&!seen.has('done-'+track)){seen.set('done-'+track,true);a.completions.push({track,at:now});}
   if(s.world.cinema?.active)record('cinema',s.world.cinema.frameId,s.world.cinema.frameIndex,{stage:s.world.cinema.visualStage});
   if(s.world.aircraft?.active)record('aircraft',s.world.aircraft.drawnFrames.at(-1),s.world.aircraft.poseIndex);
   for(const v of s.world.traffic?.vehicles??[])if(v.active)record(v.id,v.drawnFrames.at(-1),v.poseIndex);
   for(const v of s.world.ceremony?.actors??[])if(v.active)record(v.role,v.drawnFrames.at(-1),v.frameIndex,{phase:v.phase});
  });
 });
 const page=await context.newPage(),controls=new PlayerControls(page),errors=[],actions=[];let recorder,clipReport,final;
 page.on('pageerror',e=>errors.push(e.message));const loadedAt=Date.now();
 try{
  await page.goto(base+'?qa=1&seed=42');await page.locator('#play').waitFor();const menuMs=Date.now()-loadedAt;await page.locator('#sound').click();await page.locator('#choose-work').click();const chooseAt=Date.now();await page.locator('#choose-MISSION_'+mission).click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');const readyMs=Date.now()-chooseAt;
  const began=Date.now();while(Date.now()-began<150000){const s=await page.evaluate(()=>window.__MOPZANIA_QA__());await controls.collect(s);
   const button=page.locator('.interactive-build:visible button');if(await button.isVisible()){actions.push(await button.innerText());if(mission==='WATER'&&actions.length===3)recorder=await captureBrowserVideo(context,page,out+'/water-ceremony.webm');await button.click();}
   if(s.missionState==='RESULTS'){final=s;break;}await page.waitForTimeout(45);
  }
  await controls.release();assert(final?.result.complete);assert.equal(final.elapsed,60000);assert.equal(actions.length,3);assert.equal(final.world.cinema.displayedFrames.length,mission==='WATER'?60:45);
  if(recorder)clipReport=await recorder.stop();await page.screenshot({path:out+'/'+mission.toLowerCase()+'-results.png'});
  const resources=await page.evaluate(()=>performance.getEntriesByType('resource').map(r=>({name:r.name,ms:r.duration,transfer:r.transferSize,encoded:r.encodedBodySize})));await page.locator('#finish-home').click();await page.locator('#play').waitFor();await page.waitForTimeout(250);const audit=await page.evaluate(()=>window.__ANIMATION52_AUDIT__);assert.equal(audit.liveBitmaps,0);const film=JSON.parse(await readFile(mission==='BRIDGE'?'src/bridge42b/cinema.generated.json':'public/assets/'+({AIRPORT:'airport43',ROAD:'road44',WATER:'water45'}[mission])+'/manifest.json','utf8'));
  const plans={cinema:film.frames.map(f=>({id:f.id,ms:f.holdMs}))};if(mission==='WATER')for(const a of sources.actors)plans[a.id]=a.poses.map(p=>({id:p.id,ms:p.holdMs}));
  const report={phase,mission,browser:browser.version(),base,sourceHashes,resources,method:'Fresh ordinary60s keyboard round and all3 real construction buttons. Browser instrumentation only observes resource calls and snapshots after original RAF callbacks; no game-state injection.',menuMs,readyMs,actions,final,audit,plans,clipReport,errors};
  await writeFile(out+'/'+mission.toLowerCase()+'.json',JSON.stringify(report,null,2));assert.deepEqual(errors,[]);console.log(JSON.stringify({phase,mission,score:final.score,draws:final.world.cinema.displayedFrames.length,actorDraws:final.world.ceremony?.drawLog.length,decode:audit.decode.length,peakBitmaps:audit.peakBitmaps,errors}));
 }finally{if(recorder&&!clipReport)await recorder.stop().catch(()=>{});await context.close();}
}}finally{await browser.close();}
