import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const dir='docs/reconstruction/menu-4-2a/implementation/evidence';
const report=JSON.parse(await readFile(`${dir}/menu-continuous.json`,'utf8'));
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage();let firstOn;
try{
 await page.goto('http://127.0.0.1:5173/');await page.setContent(`<video muted preload="auto" src="http://127.0.0.1:5173/${dir}/menu-continuous-silent-original.webm"></video>`);
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2);
 firstOn=await page.locator('video').evaluate(async(video)=>{
  const canvas=document.createElement('canvas');canvas.width=1280;canvas.height=720;const ctx=canvas.getContext('2d'),samples=[];
  const color=async(time)=>{await new Promise(done=>{video.addEventListener('seeked',done,{once:true});video.currentTime=time;});ctx.drawImage(video,0,0);const pixels=ctx.getImageData(1188,39,8,10).data;let difference=0;for(let i=0;i<pixels.length;i+=4)difference+=pixels[i]-pixels[i+2];difference/=pixels.length/4;samples.push({time,redMinusBlue:difference});return difference>140;};
  let low=.001,high=8;if(!await color(high))throw Error('Sound-on visual marker not found');
  for(let i=0;i<10;i++){const middle=(low+high)/2;if(await color(middle))high=middle;else low=middle;}
  return {lower:low,upper:high,samples,precisionSeconds:1/25};
 });
}finally{await browser.close();}
const played=report.events.find(e=>e.name==='real-user-gesture-audio-playing').at;
const offset=firstOn.upper-(played-report.audio.startedAt)/1000;
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
const mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/menu-continuous-silent-original.webm`,'-itsoffset',String(offset),'-i',`${dir}/menu-continuous-direct-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy','-shortest','-metadata','comment=Music: Monkeys Spinning Monkeys by Kevin MacLeod (incompetech.com), CC BY 4.0 https://creativecommons.org/licenses/by/4.0/; interface SFX: Kenney CC0; actual in-game capture excerpts.',`${dir}/menu-continuous-with-audio.webm`],{encoding:'utf8'});
if(mux.status!==0)throw Error(mux.stderr);
report.rawWallClockAudioOffsetSeconds??=report.audioOffsetSeconds;
report.audioOffsetSeconds=offset;
report.synchronization={method:'First visible golden SONIDO-on frame aligned to the contemporaneous audio-playing event and recorder start. Stream copy, no video cuts or speed changes; audio outside the visual capture interval is omitted. Complete raw streams retained.',firstOn,originalOffsetSeconds:report.rawWallClockAudioOffsetSeconds,correctedOffsetSeconds:offset,uncertainty:'Start marker precision: one 25 fps video frame plus event scheduling. Independent captures may drift; not hardware sample timecode.'};
report.mux={status:mux.status,stderr:mux.stderr};
await writeFile(`${dir}/menu-continuous.json`,JSON.stringify(report,null,2));
await writeFile(`${dir}/AUDIO_SYNC.json`,JSON.stringify(report.synchronization,null,2));
console.log(JSON.stringify(report.synchronization));
