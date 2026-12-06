import {chromium} from '@playwright/test';
import {readFile,writeFile,mkdir} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {resolve} from 'node:path';
import assert from 'node:assert/strict';
const dir=process.argv.find(arg=>arg.startsWith('--dir='))?.slice(6)??'docs/evidencias/airport43/runtime',source=JSON.parse(await readFile(dir+'/validation.json','utf8'));
const file=dir+'/partida-completa.webm';
const metadata=spawnSync(resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe'),['-hide_banner','-i',file],{encoding:'utf8'}).stderr;
assert(metadata.includes('Video: vp8'));assert(metadata.includes('Audio: opus'));
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 await page.setContent(`<video muted preload="auto" style="width:1280px;height:720px" src="http://127.0.0.1:5173/${file}"></video>`);
 await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
 const duration=await page.locator('video').evaluate(v=>v.duration),origin=(source.startedAt-(source.video?.startedAt??source.startedAt))/1000;
 assert(Number.isFinite(duration)&&duration>=(source.video?.durationMs??source.durationMs)/1000-.2,'The final video must retain the whole round and results');
 if(source.video)assert(Math.abs(duration-source.video.encodedDurationMs/1000)<.1,'Cumulative capture timestamps must preserve real duration');
 const operation=source.mission==='MISSION_WATER'?source.ceremonySamples.find(p=>p.phase==='benefit'&&p.child>=12):source.mission==='MISSION_ROAD'?source.trafficSamples.find(p=>p.vehicles.some(v=>v.id==='bus'&&v.poseIndex===5)):source.flightSamples.find(p=>p.phase==='lift-off');
 assert(operation,'The complete recording must contain its mission operation');
 const times=[15+origin,operation.at/1000+origin+.1,duration-1],samples=[];
 const inspectedAirborne=process.argv.find(arg=>arg.startsWith('--airborne-time='))?.slice(16);
 if(source.mission==='MISSION_WATER'){const jump=source.ceremonySamples.find(p=>p.phase==='jump'),log=source.final.world.ceremony.drawLog,shown=log.find(f=>f.role==='hero'&&f.pose==='hero-'+String(jump?.hero).padStart(3,'0')),airborne=log.find(f=>f.role==='hero'&&f.pose==='hero-038');assert(jump&&shown&&airborne,'The actual recording must include an airborne whole-body drawing');const time=inspectedAirborne===undefined?(jump.at+airborne.atMs-shown.atMs)/1000+origin+.02:Number(inspectedAirborne);assert(Number.isFinite(time)&&time>0&&time<duration);times.splice(2,0,time);}
 await mkdir(dir+'/decoded',{recursive:true});
 for(const [i,time] of times.entries()){
  await page.locator('video').evaluate(async(v,t)=>{v.pause();await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=t;});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));},time);
  await page.locator('video').screenshot({path:dir+'/decoded/frame-'+i+'.png'});
  samples.push(await page.locator('video').evaluate(v=>({at:v.currentTime,width:v.videoWidth,height:v.videoHeight,decodedFrames:v.getVideoPlaybackQuality().totalVideoFrames})));
 }
 await page.locator('video').evaluate(v=>{v.currentTime=15;return v.play();});await page.waitForTimeout(600);
 const audioDecodedBytes=await page.locator('video').evaluate(v=>v.webkitAudioDecodedByteCount??0);assert(audioDecodedBytes>0);
 const report={file,duration,audioOffsetSeconds:(source.audio.startedAt-(source.video?.startedAt??source.startedAt))/1000,audioDecodedBytes,samples,audibleSamples:source.audio.samples.filter(s=>s.rms>.0001).length,method:source.video?'Actual continuous CDP browser capture on one cumulative25FPS timestamp grid and contemporaneous browser master audio; FFmpeg stream copy for muxing, no cuts, speed changes, generated art or added sounds. Chrome decoded real frames and audio.':'Actual continuous Playwright capture and contemporaneous browser master audio. FFmpeg stream copy only; no cuts, speed changes, generated frames or added sounds. Chrome decoded real frames and audio.',syncLimit:'Browser-frame/wall-clock alignment;25FPS temporal sampling and audio encoder latency remain, not hardware sample-accurate.',streamMetadata:metadata};
 report.airborneMarker=inspectedAirborne===undefined?'Estimated from read-only draw logs; snapshot/capture scheduling latency applies':'Selected by visual inspection of independently decoded actual video frames; not assumed solely from a QA timestamp';
 await writeFile(dir+'/VIDEO_VALIDATION.json',JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({duration,audioDecodedBytes,samples:samples.length}));
}finally{await browser.close();}
