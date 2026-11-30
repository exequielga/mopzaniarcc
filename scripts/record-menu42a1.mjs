import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile,copyFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import {captureBrowserAudio} from './browser-audio-capture.mjs';
const dir='docs/reconstruction/menu-4-2a-1/evidence';await mkdir(dir,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({viewport:{width:1920,height:1080},recordVideo:{dir:'test-results/menu42a1-video',size:{width:1920,height:1080}}});await captureBrowserAudio(context);
const videoStartAt=Date.now(),page=await context.newPage(),video=page.video(),samples=[],events=[],errors=[],seen=new Set();let audio;
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
await page.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1')errors.push('External request: '+route.request().url());return route.continue();});
try{
 await page.goto('http://127.0.0.1:5173/?qa=1');await page.locator('#play').waitFor({timeout:30000});await page.evaluate(()=>window.__BRIDGE_CAPTURE__.arm());await page.locator('#sound').click();events.push({name:'sound-enabled',at:Date.now()});const start=Date.now();let invite1=false,invite2=false;
 while(Date.now()-start<72000){
  const s=await page.evaluate(()=>window.__MOPZANIA_MENU_QA__());samples.push({at:Date.now(),state:s});await page.evaluate(()=>window.__BRIDGE_CAPTURE__.sample());
  if(!invite1&&s.world.elapsed>12000){await page.locator('#play').hover();events.push({name:'real-pointer-invitation-1',at:Date.now(),elapsed:s.world.elapsed});invite1=true;}
  if(invite1&&s.world.elapsed>14500&&s.world.elapsed<15000)await page.mouse.move(960,1030);
  if(!invite2&&s.world.elapsed>43000){await page.locator('#play').hover();events.push({name:'real-pointer-invitation-2',at:Date.now(),elapsed:s.world.elapsed});invite2=true;}
  if(invite2&&s.world.elapsed>45500&&s.world.elapsed<46000)await page.mouse.move(960,1030);
  const nativeX=s.world.truck.x/(1920/1672),cycle=s.world.road.cycle,stage=s.world.road.waiting?'hidden-reset':nativeX>1438?'right-entry':nativeX>380?'bridge':nativeX>150?'left-curve':'occlusion',label=`${cycle}-${stage}`;
  if(!seen.has(label)){seen.add(label);events.push({name:label,at:Date.now(),elapsed:s.world.elapsed});await page.screenshot({path:`${dir}/record-${label}.png`});}
  if(s.world.hormigon.animation==='menu42-invite'&&!seen.has('invitation')){seen.add('invitation');await page.screenshot({path:`${dir}/invitation-final.png`});}
  if(s.world.elapsed>6000&&!seen.has('main-capture')){seen.add('main-capture');await page.screenshot({path:`${dir}/menu-final.png`});}
  await page.waitForTimeout(120);
 }
 audio=await page.evaluate(()=>window.__BRIDGE_CAPTURE__.finish());await writeFile(`${dir}/menu-continuous-direct-audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;
 if(errors.length)throw Error(errors.join('\n'));if(events.filter(e=>e.name.endsWith('-hidden-reset')).length<2)throw Error('Fewer than two completed truck routes');
}finally{await context.close();await copyFile(await video.path(),`${dir}/menu-continuous-silent-original.webm`);await browser.close();}
const audioOffsetSeconds=(audio.startedAt-videoStartAt)/1000,ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');const mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/menu-continuous-silent-original.webm`,'-itsoffset',String(audioOffsetSeconds),'-i',`${dir}/menu-continuous-direct-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy',`${dir}/menu-continuous-with-audio.webm`],{encoding:'utf8'});
const report={method:'Continuous real-time Playwright recording at1920x1080; normal menu, real pointer hover, no clock/position injection, at least72s of menu and two complete vehicle routes. Actual WebAudio master, stream-copy mux, no cuts or speed changes.',videoStartAt,audioOffsetSeconds,syncLimit:'Initial wall-clock alignment; not hardware/sample accurate',samples,events,audio,muxStatus:mux.status,errors};await writeFile(`${dir}/RECORDING.json`,JSON.stringify(report,null,2));if(mux.status!==0)throw Error(mux.stderr);console.log(JSON.stringify({completedRoutes:events.filter(e=>e.name.endsWith('-hidden-reset')).length,errors,audioBytes:audio.bytes,output:`${dir}/menu-continuous-with-audio.webm`}));
