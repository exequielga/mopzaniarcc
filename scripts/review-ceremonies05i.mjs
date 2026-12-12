import {chromium} from '@playwright/test';
import {readFile,writeFile,access} from 'node:fs/promises';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
import {createHash} from 'node:crypto';
import assert from 'node:assert/strict';
const only=process.argv.find(a=>a.startsWith('--only='))?.slice(7),stage=process.argv.find(a=>a.startsWith('--stage='))?.slice(8);
const root=process.argv.find(a=>a.startsWith('--root='))?.slice(7)??'docs/evidencias/05i',integration=process.argv.includes('--integration');
const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');await access(ffmpeg);
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}});
 for(const phase of stage?[stage]:['before','after'])for(const site of only?[only]:['bridge','road','water','airport']){
  const dir=`${root}/${phase}/${site}`,source=JSON.parse(await readFile(dir+'/validation.json','utf8'));
  const offset=(source.audio.startedAt-(source.video?.startedAt??source.startedAt))/1000,movie=dir+'/partida-completa.webm';
  const sources=await Promise.all([access(dir+'/partida-completa-video.webm').then(()=>true,()=>false),access(dir+'/audio.webm').then(()=>true,()=>false)]);
  if(sources.every(Boolean)){const mux=spawnSync(ffmpeg,['-hide_banner','-loglevel','error','-i',dir+'/partida-completa-video.webm','-itsoffset',String(offset),'-i',dir+'/audio.webm','-map','0:v:0','-map','1:a:0','-c','copy','-y',movie],{encoding:'utf8',windowsHide:true});assert.equal(mux.status,0,mux.stderr);}else await access(movie); // Retained reviewed movie can regenerate the contact after intermediate cleanup.
  await page.goto('http://127.0.0.1:5175/');
  await page.setContent('<video muted preload="auto" style="width:1280px;height:720px"></video>');
  await page.locator('video').evaluate((v,url)=>{v.src=url;},'http://127.0.0.1:5175/'+movie);await page.waitForFunction(()=>document.querySelector('video')?.readyState>=2);
  const duration=await page.locator('video').evaluate(v=>v.duration);assert(Number.isFinite(duration));
  const origin=(source.startedAt-(source.video?.startedAt??source.startedAt))/1000,markers=[];
  const phases=new Set(),ceremony=source.final.world.ceremony,hero=ceremony?.actors.find(a=>a.role==='hero');
  const drawnTime=id=>{const draw=hero?.playback.timing.draws.find(d=>d.id===id);return draw&&source.timings.browserTimeOrigin?(source.timings.browserTimeOrigin+draw.wallMs-(source.video?.startedAt??source.startedAt))/1000:undefined;};
  for(const sample of source.ceremonySamples??[])if(!phases.has(sample.phase)){phases.add(sample.phase);const pose=ceremony?.drawLog.find(d=>d.role==='hero'&&d.phase===sample.phase)?.pose;markers.push({label:sample.phase,time:(drawnTime(pose)??sample.at/1000+origin)+.04});}
  if(!markers.length){const samples=site==='road'?source.trafficSamples:site==='airport'?source.flightSamples:[];for(const s of samples??[]){const key=s.phase??s.vehicles.find(v=>v.active&&!v.complete)?.id;if(key&&!phases.has(key)){phases.add(key);markers.push({label:key,time:s.at/1000+origin+.1});}}}
  const first=markers[0]?.time??duration-7;markers.unshift({label:'obra terminada',time:Math.max(0,first-1.1)});
  const jump=markers.find(m=>m.label===(site==='water'?'jump':'celebration'));if(jump)markers.push({label:'salto corporal completo',time:(drawnTime(site==='water'?'hero-038':'celebration-record-celebration-005')??jump.time+(site==='water'?.55:.32))+.04});
  markers.push({label:'resultados vivos',time:duration-1.4});
  if(integration&&site!=='water'){
   markers.length=0;const operationTime=(actor,draw)=>source.timings.browserTimeOrigin&&draw?(source.timings.browserTimeOrigin+draw.wallMs-(source.video?.startedAt??source.startedAt))/1000+.08:undefined;
   if(site==='bridge'){
    const op=source.final.world.crossing,draws=op.playback.timing.draws;
    for(const ratio of [.1,.22,.38,.50,.65,.80,.95]){const d=draws[Math.floor((draws.length-1)*ratio)];markers.push({label:(op.vehicle?'tolva':'peatón')+' · '+d.id,time:operationTime(op,d)});}
   }else if(site==='road'){
    for(const op of source.final.world.traffic.vehicles)for(const i of [0,2,3,5,8,11]){const d=op.playback.timing.draws[i];markers.push({label:op.id+' · '+d.id,time:operationTime(op,d)});}
   }else{
    const op=source.final.world.aircraft,seen=new Set();for(const s of source.flightSamples)if(!seen.has(s.phase)){seen.add(s.phase);const d=op.playback.timing.draws.find(d=>d.index===s.poseIndex);markers.push({label:s.phase,time:operationTime(op,d)??s.at/1000+origin+.08});}
    const climb=source.flightSamples.filter(s=>s.phase==='climb');for(const ratio of [.25,.5,.75]){const s=climb[Math.floor((climb.length-1)*ratio)],d=op.playback.timing.draws.find(d=>d.index===s.poseIndex);markers.push({label:'ascenso · x='+Math.round(s.anchor[0]),time:operationTime(op,d)??s.at/1000+origin+.08});}
   }
   markers.push({label:'resultados vivos',time:duration-1.4});
  }
  const chosen=markers.slice(0,integration?16:11),frames=[];
  for(const marker of chosen){
   const time=Math.max(.05,Math.min(duration-.1,marker.time));
   const frame=await page.locator('video').evaluate(async(v,time)=>{v.pause();if(Math.abs(v.currentTime-time)>.001)await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=time;});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d').drawImage(v,0,0,640,360);return c.toDataURL('image/png');},time);
   frames.push({...marker,time,image:frame});
  }
  const contact=await page.evaluate(async frames=>{const c=document.createElement('canvas');c.width=1280;c.height=Math.ceil(frames.length/2)*390;const ctx=c.getContext('2d');ctx.fillStyle='#10234d';ctx.fillRect(0,0,c.width,c.height);for(const [i,f]of frames.entries()){const im=new Image();im.src=f.image;await im.decode();const x=i%2*640,y=Math.floor(i/2)*390;ctx.drawImage(im,x,y);ctx.fillStyle='white';ctx.font='18px sans-serif';ctx.fillText(f.time.toFixed(2)+' s · '+f.label,x+8,y+383);}return c.toDataURL('image/png');},frames);
  await writeFile(dir+(integration?'/revision-integracion.png':'/revision-cinematica.png'),Buffer.from(contact.split(',')[1],'base64'));
  const bytes=await readFile(movie);await writeFile(dir+(integration?'/INTEGRATION_REVIEW.json':'/VIDEO_REVIEW.json'),JSON.stringify({movie,duration,sha256:createHash('sha256').update(bytes).digest('hex'),audioOffsetSeconds:offset,method:'Actual uninterrupted browser video and contemporaneous master audio, stream-copy mux only; contact frames decoded by Chrome. No generated scenes, speed edits or cuts.',syncLimit:source.video?'One cumulative 25FPS CDP timestamp grid; browser/audio encoding latency remains.':'Playwright video start is approximated by capture harness start; wall-clock/screencast latency remains. Not sample-accurate synchronization.',frames:frames.map(({image,...f})=>f)},null,2));
  console.log(JSON.stringify({phase,site,duration,frames:frames.length}));
 }
}finally{await browser.close();}
