import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv.find(a=>a.startsWith('--out='))?.slice(6)??'docs/reconstruction/bridge-4-2b-1/evidence/final';
const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7);
const names=only?[only]:['01-tutorial','02-objetos-significados','03-trabajadores-maquinaria','04-pausa-reanudacion','07-menu-resultados'];
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
await mkdir(dir+'/decoded',{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),reports=[];
try{
 for(const name of names){
  const source=JSON.parse(await readFile(`${dir}/${name}.json`,'utf8'));
  const offset=(source.audio.startedAt-source.videoStartAt)/1000;
  const mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/${name}-video.webm`,'-itsoffset',String(offset),'-i',`${dir}/${name}-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy',`${dir}/${name}.webm`],{encoding:'utf8'});
  assert.equal(mux.status,0,mux.stderr);
  const metadata=spawnSync(ffmpeg,['-hide_banner','-i',`${dir}/${name}.webm`],{encoding:'utf8'}).stderr;
  assert(metadata.includes('Video: vp8'));assert(metadata.includes('Audio: opus'));
  const page=await browser.newPage({viewport:{width:1280,height:720}});await page.goto('http://127.0.0.1:5173/');
  await page.setContent(`<video muted preload="auto" style="width:1280px;height:720px" src="http://127.0.0.1:5173/${dir}/${name}.webm"></video>`);
  await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  const duration=await page.locator('video').evaluate(v=>v.duration);assert(Number.isFinite(duration)&&duration>10);
  const samples=[];
  for(const [i,t] of [Math.min(8,duration*.2),duration*.5,duration-1].entries()){
   await page.locator('video').evaluate(async(v,time)=>{v.pause();await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=time;});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));},t);
   await page.locator('video').screenshot({path:`${dir}/decoded/${name}-${i}.png`});samples.push(await page.locator('video').evaluate(v=>({at:v.currentTime,width:v.videoWidth,height:v.videoHeight,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames})));
  }
  await page.locator('video').evaluate(v=>{v.currentTime=Math.min(10,v.duration*.5);return v.play();});await page.waitForTimeout(450);
  const audioDecodedBytes=await page.locator('video').evaluate(v=>v.webkitAudioDecodedByteCount??null);assert(audioDecodedBytes>0);
  reports.push({name,file:`${dir}/${name}.webm`,duration,audioOffsetSeconds:offset,audibleSamples:source.audio.samples.filter(s=>s.rms>.0001).length,audioDecodedBytes,samples,streamMetadata:metadata});await page.close();console.log(JSON.stringify({name,duration,audioDecodedBytes}));
 }
 await writeFile(`${dir}/VIDEO_VALIDATION.json`,JSON.stringify({method:'Chrome decodes each real continuous recording and its contemporaneous direct WebAudio stream. FFmpeg only copies the streams with a timestamp offset: no cuts, speed changes, generated frames or added sound.',syncLimit:'Approximate wall-clock alignment from the same recording process; not sample-accurate or hardware timecode.',scope:'Only the named recordings were decoded in this run. Construction evidence is in evidence/victory-fix; road traffic remains pending.',videos:reports},null,2));
}finally{await browser.close();}
