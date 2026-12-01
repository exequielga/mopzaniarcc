import {chromium} from '@playwright/test';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {captureBrowserAudio} from './browser-audio-capture.mjs';

const mode=process.argv.find(a=>a.startsWith('--mode='))?.slice(7)??'07';
assert(['01','02','03','04','07'].includes(mode));
const names={'01':'tutorial','02':'objetos-significados','03':'trabajadores-maquinaria','04':'pausa-reanudacion','07':'menu-resultados'};
const dir=process.argv.find(a=>a.startsWith('--out='))?.slice(6)??'docs/reconstruction/bridge-4-2b-1/evidence/final',stem=`${mode}-${names[mode]}`;
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'test-results/bridge42b1-video',size:{width:1280,height:720}}});
await captureBrowserAudio(context);
if(mode!=='01')await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const videoStartAt=Date.now(),page=await context.newPage(),video=page.video(),errors=[],requests=[],events=[],meanings=new Set(),frames=new Set(),samples=[];
const mark=name=>events.push({name,at:Date.now()});
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
page.on('response',r=>{requests.push({path:new URL(r.url()).pathname,status:r.status()});if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.route('**/*',route=>{assert.equal(new URL(route.request().url()).hostname,'127.0.0.1');return route.continue();});
const shot=name=>page.screenshot({path:`${dir}/${name}.png`});
const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());
let final,audio;
try{
 await page.goto('http://127.0.0.1:5173/?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();await page.waitForTimeout(500);mark('menu');
 await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());await page.locator('#sound').click();await page.locator('#fullscreen').click();assert(await page.evaluate(()=>!!document.fullscreenElement));
 await shot('menu');await page.waitForTimeout(1000);
 if(mode==='07'){await page.locator('#choose-work').click();await shot('seleccion-obras');await page.waitForTimeout(900);await page.locator('#choose-MISSION_BRIDGE').click();}
 else await page.locator('#play').click();
 if(mode==='01'){
  const d=page.locator('.learning-dialog');await d.waitFor();mark('tutorial-1');await shot('tutorial-1');await page.waitForTimeout(2300);await page.locator('#tutorial-next').click();mark('tutorial-2');await shot('tutorial-2');await page.waitForTimeout(3300);await page.locator('#tutorial-next').click();
  const canvas=page.locator('.tutorial-practice canvas');await canvas.waitFor();const began=Date.now();mark('practice-start');
  while(Date.now()-began<24000){const stage=await canvas.getAttribute('data-stage');if(stage==='complete')break;const item=Number(await canvas.getAttribute('data-item-x')),x=Number(await canvas.getAttribute('data-x')),basket=Number(await canvas.getAttribute('data-basket-x'));const target=stage==='collect'?item-(basket-x):item<960?item+330:item-330;const box=await canvas.boundingBox();await page.mouse.move(box.x+target/1920*box.width,box.y+box.height*.78);await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());await page.waitForTimeout(45);}
  assert.equal(await canvas.getAttribute('data-stage'),'complete');mark('practice-complete');await shot('practica-completa');await page.waitForTimeout(1200);await page.locator('#tutorial-next').click();
 }
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');mark('playing');await shot('partida');
 const began=Date.now();let paused=false,cinemaPaused=false;const cinemaFrames=new Set();
 while(Date.now()-began<120000){
  const s=await read();final=s;frames.add(s.frame);
  if(!samples.length||Date.now()-samples.at(-1).at>800)samples.push({at:Date.now(),elapsed:s.elapsed,missionState:s.missionState,score:s.score,power:s.power,world:s.world});
  await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());
  const meaning=await page.evaluate(()=>document.querySelector('.capture-meaning')?.getAttribute('data-kind'));
  if(meaning&&!meanings.has(meaning)){meanings.add(meaning);await shot('significado-'+meaning);}
  if(s.power&&!events.some(e=>e.name==='power')){mark('power');await shot('potenciador');}
  if(mode==='04'&&!paused&&s.elapsed>3500){
   paused=true;await page.keyboard.press('p');mark('pause');const before=await read();await shot('pausa');await page.waitForTimeout(5200);const after=await read();
   for(const key of ['player','items','worldState','elapsed','remaining','audio'])assert.deepEqual(after[key],before[key],key+' changed while paused');await page.keyboard.press('p');mark('resume');
  }
  if(mode==='01'&&s.elapsed>1500)break;
  if(mode==='03'&&s.elapsed>12000){await shot('trabajadores-maquinaria');break;}
  if(mode==='04'&&s.elapsed>8000)break;
  if(mode==='02'||mode==='07'){
   assert.deepEqual(s.components,[]);assert.equal(s.world.cinema.trafficEnabled,false);assert.equal(s.world.cinema.assembledBridgeParts,0);
   if(s.missionState==='CONSTRUCTION'){
    const c=s.world.cinema;assert.equal(c.renderer,'complete-scene-canvas');
    for(const id of c.displayedFrames)cinemaFrames.add(id);
    if(!events.some(e=>e.name==='construction-start')){mark('construction-start');await shot('construccion-inicio');}
    if(c.frameIndex>=18&&!events.some(e=>e.name==='construction-middle')){mark('construction-middle');await shot('construccion-intermedia');}
    if(mode==='07'&&!cinemaPaused&&c.frameIndex>=12){
     cinemaPaused=true;await page.keyboard.press('p');const before=await read();assert.equal(before.state,'paused');await shot('construccion-pausa');await page.waitForTimeout(5100);const after=await read();
     for(const key of ['world','elapsed','remaining','constructionElapsed','frame','x','score'])assert.deepEqual(after[key],before[key],key+' changed during construction pause');
     await page.keyboard.press('p');mark('construction-pause-resume');
    }
   }
   if(s.missionState==='VICTORY'&&!events.some(e=>e.name==='victory')){assert.equal(s.world.cinema.complete,true);mark('victory');await shot('puente-construido');}
   if(s.missionState==='RESULTS'){
    assert.equal(s.elapsed,60000);assert.equal(s.result.complete,true);assert.equal(s.constructionCount,1);assert.equal(s.bridgeStage,6);assert(s.history.includes('VICTORY'));assert(s.history.includes('CONSTRUCTION'));assert(!s.history.includes('CONSTRUCTION_UNAVAILABLE'));
    assert.equal(s.world.cinema.complete,true);assert.equal(s.world.cinema.displayedFrames.length,s.world.cinema.expectedFrames);assert.equal(s.world.cinema.frameId,s.world.cinema.finalFrameId);assert.equal(s.world.cinema.drawAcknowledgement,'post-render');
    assert.equal(meanings.size,4);await shot('resultados-requisitos');mark('results');await page.waitForTimeout(1800);break;
   }
   if(s.missionState==='PLAYING'){
    const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
    const bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y+12&&i.y+42>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
    let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
    if(target!==undefined){const box=await page.locator('#game canvas').boundingBox();await page.mouse.move(box.x+(target-(s.basket.x-s.x))/1920*box.width,box.y+box.height*.7);}
   }
  }
  await page.waitForTimeout(55);
 }
 if(mode==='02'||mode==='07')assert.equal(final.missionState,'RESULTS');
 audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());audio.stoppedAt=Date.now();await writeFile(`${dir}/${stem}-audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;assert(audio.samples.some(s=>s.rms>.0001),'No measured audible browser sound');
 assert.deepEqual(errors,[]);
}catch(error){console.error('Capture failed:',error);throw error;}
finally{await context.close();try{await copyFile(await video.path(),`${dir}/${stem}-video.webm`);}catch(error){console.error('Video unavailable:',String(error));}await browser.close();}
const report={method:'Continuous real browser recording and contemporaneous WebAudio capture. Mouse/keyboard buttons only; read-only QA observations. No clock, score, player-position or scene-state injection. Fullscreen1920x1080 viewport, video encoded1280x720.',status:'Construction and final bridge rendered in a complete won round; personal artistic approval remains pending.',videoStartAt,events,audio,meanings:[...meanings],uniqueHeroFrames:frames.size,final,samples,requests,errors};
await writeFile(`${dir}/${stem}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({mode,video:stem+'-video.webm',audio:audio?.bytes,elapsed:final?.elapsed,score:final?.score,meanings:[...meanings],errors}));
