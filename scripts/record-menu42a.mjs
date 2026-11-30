import {chromium} from '@playwright/test';
import {mkdir,writeFile,copyFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const probe=process.argv.includes('--probe');
const dir='docs/reconstruction/menu-4-2a/implementation/evidence';await mkdir(dir,{recursive:true});
const name=probe?'capture-probe':'menu-continuous';
const browser=await chromium.launch({channel:'chrome',headless:true});
const context=await browser.newContext({viewport:{width:1280,height:720},recordVideo:{dir:'test-results/menu42a-recording',size:{width:1280,height:720}}});
// Tap the actual browser master output. This records the game's music/effects,
// including mute, pauses and scene changes. It does not synthesize/rebuild audio.
await context.addInitScript(()=>{
 const connect=AudioNode.prototype.connect,captures=[],armed={value:false};
 AudioNode.prototype.connect=function(destination,...args){
  const result=connect.call(this,destination,...args);
  if(destination instanceof AudioDestinationNode){
   const ctx=this.context,dest=ctx.createMediaStreamDestination(),analyser=ctx.createAnalyser();analyser.fftSize=2048;
   connect.call(this,dest);connect.call(this,analyser);
   const recorder=new MediaRecorder(dest.stream,{mimeType:'audio/webm;codecs=opus',audioBitsPerSecond:128000}),chunks=[],samples=[];
   const capture={ctx,recorder,chunks,samples,startedAt:null,analyser};captures.push(capture);
   recorder.ondataavailable=event=>{if(event.data.size)chunks.push(event.data);};
   const start=()=>{if(armed.value&&ctx.state==='running'&&recorder.state==='inactive'&&capture.startedAt===null){capture.startedAt=Date.now();recorder.start(1000);}};
   ctx.addEventListener('statechange',start);start();
  }
  return result;
 };
 window.__MENU_CAPTURE__={
  arm(){armed.value=true;for(const c of captures)if(c.ctx.state==='running'&&c.recorder.state==='inactive'&&c.startedAt===null){c.startedAt=Date.now();c.recorder.start(1000);}},
  sample(){for(const c of captures){const data=new Float32Array(c.analyser.fftSize);c.analyser.getFloatTimeDomainData(data);c.samples.push({at:Date.now(),rms:Math.sqrt(data.reduce((n,v)=>n+v*v,0)/data.length),peak:Math.max(...data.map(Math.abs)),context:c.ctx.state});}},
  async finish(){const c=captures.find(c=>c.startedAt!==null);if(!c)throw Error('No actual browser audio recording');await new Promise(done=>{c.recorder.onstop=done;c.recorder.stop();});const blob=new Blob(c.chunks,{type:c.recorder.mimeType});const base64=await new Promise(done=>{const reader=new FileReader();reader.onload=()=>done(reader.result.split(',')[1]);reader.readAsDataURL(blob);});return{base64,startedAt:c.startedAt,samples:c.samples,mime:c.recorder.mimeType,bytes:blob.size};}
 };
});
const videoStartAt=Date.now(),page=await context.newPage(),video=page.video(),errors=[],events=[],samples=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
let audio;
try{
 await page.goto('http://127.0.0.1:5173/?qa=1&audit=1&seed=42');await page.locator('#play').waitFor({timeout:30000});
 const start=Date.now();events.push({name:'menu-ready',at:start});await page.evaluate(()=>window.__MENU_CAPTURE__.arm());await page.locator('#sound').click();
 await page.waitForFunction(()=>window.__MOPZANIA_MENU_QA__().audio.playing);events.push({name:'real-user-gesture-audio-playing',at:Date.now()});
 const seconds=probe?14:70;
 for(let i=0;i<seconds*2;i++){
  if(i===8){await page.locator('#play').hover();events.push({name:'hover-play-invite',at:Date.now()});}
  if(!probe&&i===24){await page.locator('#how-to').hover();}
  if(!probe&&i===30){await page.locator('#how-to').click();events.push({name:'instructions-open',at:Date.now()});}
  if(!probe&&i===36){await page.locator('#understood').click();events.push({name:'instructions-close',at:Date.now()});}
  if(!probe&&i===44){await page.locator('#choose-work').hover();events.push({name:'celebration',at:Date.now()});}
  if(i===46)await page.mouse.move(5,5);
  await page.waitForTimeout(500);await page.evaluate(()=>window.__MENU_CAPTURE__.sample());samples.push({at:Date.now(),state:await page.evaluate(()=>window.__MOPZANIA_MENU_QA__?.())});
 }
 await page.screenshot({path:`${dir}/${name}-road-and-machinery.png`});
 if(!probe){
  events.push({name:'menu-continuous-end',at:Date.now(),elapsedMs:Date.now()-start});
  await page.locator('#choose-work').click();await page.locator('#selection-home').waitFor();events.push({name:'work-selection',at:Date.now()});await page.screenshot({path:`${dir}/selection-real.png`});await page.waitForTimeout(1400);await page.locator('#selection-home').click();await page.locator('#play').waitFor();
  await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');events.push({name:'game-playing',at:Date.now()});
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(700);await page.keyboard.up('ArrowRight');await page.screenshot({path:`${dir}/game-real.png`});await page.getByRole('button',{name:'Pausar partida',exact:true}).click();await page.waitForTimeout(1100);await page.locator('#pause-home').click();await page.locator('#play').waitFor();events.push({name:'returned-to-menu',at:Date.now()});await page.waitForTimeout(2200);
 }
 audio=await page.evaluate(()=>window.__MENU_CAPTURE__.finish());await writeFile(`${dir}/${name}-direct-audio.webm`,Buffer.from(audio.base64,'base64'));delete audio.base64;
 if(errors.length)throw Error(errors.join('\n'));
}finally{await context.close();await copyFile(await video.path(),`${dir}/${name}-silent-original.webm`);await browser.close();}
const audioOffsetSeconds=(audio.startedAt-videoStartAt)/1000;
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
const mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/${name}-silent-original.webm`,'-itsoffset',String(audioOffsetSeconds),'-i',`${dir}/${name}-direct-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy',`${dir}/${name}-with-audio.webm`],{encoding:'utf8'});
const report={method:'Uncut Playwright browser video plus contemporaneous actual WebAudio master output recorded with MediaRecorder; stream-copy mux only, no concept footage or reconstructed audio',videoStartAt,audioOffsetSeconds,syncLimit:'Wall-clock alignment; first browser frame is not hardware timecoded. Approximate start alignment, not sample-accurate.',events,samples,audio,errors,mux:{status:mux.status,stderr:mux.stderr},final:`${dir}/${name}-with-audio.webm`};
await writeFile(`${dir}/${name}.json`,JSON.stringify(report,null,2));
if(mux.status!==0)throw Error(mux.stderr);
if(!audio.samples.some(s=>s.rms>.003))throw Error('Audio did not contain measurable real output');
console.log(JSON.stringify({final:report.final,events,errors,audioBytes:audio.bytes,measurableAudioSamples:audio.samples.filter(s=>s.rms>.003).length,muxStatus:mux.status}));
