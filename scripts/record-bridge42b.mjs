import {chromium} from '@playwright/test';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {captureBrowserAudio} from './browser-audio-capture.mjs';
const selected=process.argv.find(a=>a.startsWith('--scenario='))?.split('=')[1];
const scenarios=selected?[selected]:['idle','run','catch','world','full-round','pause'];
const dir='docs/reconstruction/bridge-4-2b/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const stable=s=>({player:s.player,worldState:s.worldState,elapsed:s.elapsed,fallElapsed:s.fallElapsed,items:s.items,score:s.score,requirements:s.requirements,contacts:s.contacts,audio:s.audio});
try{for(const scenario of scenarios){
 const context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'test-results/bridge42b-video',size:{width:1920,height:1080}}});await captureBrowserAudio(context);
 const videoStartAt=Date.now(),page=await context.newPage(),video=page.video(),errors=[],events=[],samples=[],seen=new Set();let audio,final,pauseProof;
 const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await context.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1')errors.push('External request: '+route.request().url());return route.continue();});
 const sample=async()=>{await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());const s=await read();samples.push({at:Date.now(),elapsed:s.elapsed,state:s.missionState,player:s.player,requirements:s.requirements,score:s.score,power:s.power,fps:s.fps});return s;};
 const aim=async s=>{
  const good=s.items.filter(i=>(scenario==='catch'||!['banana','calcetin','lata','pez'].includes(i.kind))&&i.y+36<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
  const bad=scenario==='catch'?undefined:s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+36<s.basket.y+12&&i.y+36>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
  let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
  if(target!==undefined){const b=await page.locator('canvas').boundingBox();await page.mouse.move(b.x+(target-(s.basket.x-s.x))/1920*b.width,b.y+b.height*.7);}
 };
 try{
  await page.goto('http://127.0.0.1:5173/?qa=1&audit=1&seed=42');await page.locator('#play').waitFor({timeout:30000});await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());await page.locator('#sound').click();events.push({name:'voluntary-audio',at:Date.now()});
  if(scenario==='full-round'){await page.screenshot({path:`${dir}/menu-final.png`});await page.locator('#choose-work').click();await page.locator('#choose-MISSION_BRIDGE').waitFor();await page.screenshot({path:`${dir}/selection-final.png`});await page.locator('#choose-MISSION_BRIDGE').click();}else await page.locator('#play').click();
  await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');events.push({name:'playing',at:Date.now()});
  if(scenario==='idle'){
   await page.keyboard.down('ArrowLeft');await page.waitForTimeout(950);await page.keyboard.up('ArrowLeft');await page.waitForTimeout(500);const began=Date.now();
   while(Date.now()-began<10300){const s=await sample();if(!['idle','blink'].includes(s.animation))throw Error('Idle demonstration interrupted: '+s.animation);await page.waitForTimeout(100);}
   events.push({name:'uninterrupted-idle',durationMs:Date.now()-began});
  }else if(scenario==='run'){
   for(const key of ['ArrowRight','ArrowLeft','ArrowRight','ArrowLeft','ArrowRight','ArrowLeft']){await page.keyboard.down(key);const t=Date.now();while(Date.now()-t<1100){await sample();await page.waitForTimeout(60);}await page.keyboard.up(key);await page.waitForTimeout(350);}await page.waitForTimeout(600);
  }else if(scenario==='world'){
   const t=Date.now();while(Date.now()-t<12000){await sample();await page.waitForTimeout(100);}events.push({name:'world-running',durationMs:Date.now()-t});
  }else if(scenario==='pause'){
   await page.keyboard.down('ArrowRight');await page.waitForTimeout(450);await page.keyboard.up('ArrowRight');await page.waitForTimeout(4000);await page.keyboard.press('p');const a=stable(await read()),t=Date.now();await page.screenshot({path:`${dir}/pause-final.png`});
   while(Date.now()-t<5200){await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());await page.waitForTimeout(200);}const b=stable(await read());if(JSON.stringify(a)!==JSON.stringify(b))throw Error('Paused scene changed');pauseProof={durationMs:Date.now()-t,before:a,after:b};
   await page.keyboard.press('p');const resumed=await read();pauseProof.resumed=stable(resumed);await page.keyboard.down('ArrowLeft');await page.waitForTimeout(550);await page.keyboard.up('ArrowLeft');const t2=Date.now();while(Date.now()-t2<4000){await sample();await page.waitForTimeout(100);}
  }else{
   const t=Date.now(),full=scenario==='full-round';
   while(Date.now()-t<(full?95000:22500)){
    const s=await sample();if(s.missionState==='PLAYING')await aim(s);
    const label=s.missionState==='CONSTRUCTION'?`construction-${s.bridgeStage}`:s.power?'power':s.missionState==='PLAYING'&&s.elapsed>9000?'gameplay':s.missionState;
    if(!seen.has(label)){seen.add(label);await page.screenshot({path:`${dir}/${scenario}-${label.toLowerCase()}.png`});events.push({name:label,at:Date.now(),elapsed:s.elapsed});}
    if(s.missionState==='RESULTS'){await page.waitForTimeout(1800);break;}await page.waitForTimeout(60);
   }
  }
  final=await read();await page.screenshot({path:`${dir}/${scenario}-final.png`});
  audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());await writeFile(`${dir}/${scenario}-direct-audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;
  if(errors.length)throw Error(errors.join('\n'));if(scenario==='full-round'&&(!final.result?.complete||final.elapsed!==60000||final.missionState!=='RESULTS'))throw Error('Full round did not complete');
 }finally{await context.close();await copyFile(await video.path(),`${dir}/${scenario}-silent-original.webm`);}
 const offset=(audio.startedAt-videoStartAt)/1000,ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
 const mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/${scenario}-silent-original.webm`,'-itsoffset',String(offset),'-i',`${dir}/${scenario}-direct-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy',`${dir}/${scenario}-with-audio.webm`],{encoding:'utf8'});
 const report={scenario,method:'Continuous real-time Playwright browser video + contemporaneous actual WebAudio output. Stream copy mux only, no cuts, no speed edits, no reconstructed audio.',syncLimit:'Approximate wall-clock initial alignment; not sample-accurate hardware timecode.',videoStartAt,audioOffsetSeconds:offset,events,samples,final,pauseProof,audio,errors,muxStatus:mux.status,muxLog:mux.stderr};
 await writeFile(`${dir}/${scenario}-recording.json`,JSON.stringify(report,null,2));if(mux.status!==0||!audio.samples.some(s=>s.rms>.003))throw Error('Missing real video/audio');
 console.log(JSON.stringify({scenario,path:`${dir}/${scenario}-with-audio.webm`,complete:final.result?.complete,completedAt:final.requirementsCompletedAt,errors,muxStatus:mux.status,audioBytes:audio.bytes}));
}}finally{await browser.close();}
