import {chromium} from '@playwright/test';
import {mkdir,readFile,writeFile} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
const dir='docs/reconstruction/bridge-4-2b/evidence';await mkdir(`${dir}/decoded`,{recursive:true});
const names=['idle','run','catch','world','full-round','pause'];
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
const browser=await chromium.launch({channel:'chrome',headless:true});const reports=[];
try{for(const name of names){
 const file=`${dir}/${name}-with-audio.webm`,source=JSON.parse(await readFile(`${dir}/${name}-recording.json`,'utf8'));
 const metadata=spawnSync(ffmpeg,['-hide_banner','-i',file],{encoding:'utf8'}).stderr;
 if(!metadata.includes('Audio: opus')||!metadata.includes('Video: vp8'))throw Error('Missing actual streams: '+name);
 const page=await browser.newPage({viewport:{width:1280,height:720}});await page.goto('http://127.0.0.1:5173/');
 await page.setContent(`<video controls muted preload="auto" style="width:1280px;height:720px" src="http://127.0.0.1:5173/${file}"></video>`);
 await page.waitForFunction(()=>document.querySelector('video').readyState>=2,{timeout:30000});const duration=await page.locator('video').evaluate(v=>v.duration),samples=[];
 let times=[Math.min(duration-1,8),duration*.5,duration-1];
 if(name==='full-round')times=[8,18,35,55,Math.max(60,duration-16),duration-5];
 if(name==='catch'){
  const contact=source.samples.find(s=>s.score>0);
  if(contact){const t=source.videoPlayingStartSeconds!==undefined?source.videoPlayingStartSeconds+contact.elapsed/1000:(contact.at-source.videoStartAt)/1000;times=Array.from({length:24},(_,i)=>t-.4+i*.04);}
 }
 for(let i=0;i<times.length;i++){
  const time=Math.max(.1,Math.min(duration-.1,times[i]));await page.locator('video').evaluate(async(v,t)=>{v.pause();await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=t;});},time);
  await page.locator('video').screenshot({path:`${dir}/decoded/${name}-${i}.png`});samples.push(await page.locator('video').evaluate(v=>({time:v.currentTime,width:v.videoWidth,height:v.videoHeight,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames})));
 }
 await page.locator('video').evaluate(v=>{v.currentTime=2;return v.play();});await page.waitForTimeout(500);const audioDecodedBytes=await page.locator('video').evaluate(v=>v.webkitAudioDecodedByteCount??null);
 const report={name,file,duration,samples,audioDecodedBytes,actualAudioSamples:source.audio.samples.filter(s=>s.rms>.003).length,maxMeasuredPeak:Math.max(...source.audio.samples.map(s=>s.peak)),streamMetadata:metadata};reports.push(report);await page.close();console.log(JSON.stringify({name,duration,audioDecodedBytes,decodedSamples:samples.length}));
 }await writeFile(`${dir}/VIDEO_VALIDATION.json`,JSON.stringify({method:'Actual Chrome decoding of continuous recordings; contact frames sampled at 40ms intervals. No conceptual images. Audio captured from browser master output and stream-copy muxed. Alignment uses the actual VAMOS pixels in the original video (VIDEO_SYNC.json).',syncLimit:'Visual marker alignment, approximately one captured frame plus callback latency; not hardware sample-accurate.',videos:reports},null,2));
}finally{await browser.close();}
