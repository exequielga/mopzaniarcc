import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir='docs/evidencias/airport43/runtime',source=JSON.parse(await readFile(dir+'/validation.json','utf8'));
const file=dir+'/partida-completa.webm';
const metadata=spawnSync(resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe'),['-hide_banner','-i',file],{encoding:'utf8'}).stderr;
assert(metadata.includes('Video: vp8'));assert(metadata.includes('Audio: opus'));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 await page.setContent(`<video muted preload="auto" style="width:1280px;height:720px" src="http://127.0.0.1:5173/${file}"></video>`);
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 const duration=await page.locator('video').evaluate(v=>v.duration);assert(Number.isFinite(duration)&&duration>=source.durationMs/1000-.2,'The final video must retain the whole round and results');
 const times=[15,source.flightSamples.find(p=>p.phase==='lift-off').at/1000+.1,duration-1],samples=[];
 await mkdir(dir+'/decoded',{recursive:true});
 for(const [i,time] of times.entries()){
  await page.locator('video').evaluate(async(v,t)=>{v.pause();await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=t;});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));},time);
  await page.locator('video').screenshot({path:dir+'/decoded/frame-'+i+'.png'});
  samples.push(await page.locator('video').evaluate(v=>({at:v.currentTime,width:v.videoWidth,height:v.videoHeight,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames})));
 }
 await page.locator('video').evaluate(v=>{v.currentTime=15;return v.play();});await page.waitForTimeout(600);
 const audioDecodedBytes=await page.locator('video').evaluate(v=>v.webkitAudioDecodedByteCount??0);assert(audioDecodedBytes>0);
 const report={file,duration,audioOffsetSeconds:(source.audio.startedAt-source.startedAt)/1000,audioDecodedBytes,samples,audibleSamples:source.audio.samples.filter(s=>s.rms>.0001).length,method:'Actual continuous Playwright capture and contemporaneous browser master audio. FFmpeg stream copy only; no cuts, speed changes, generated frames or added sounds. Chrome decoded real frames and audio.',syncLimit:'Approximate same-process wall-clock alignment; not hardware sample-accurate.',streamMetadata:metadata};
 await writeFile(dir+'/VIDEO_VALIDATION.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({duration,audioDecodedBytes,samples:samples.length}));
}finally{await browser.close();}
