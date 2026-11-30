import {chromium} from '@playwright/test';
import {readFile,writeFile} from 'node:fs/promises';
import {createServer} from 'node:http';
import {resolve} from 'node:path';
import {spawnSync} from 'node:child_process';
const dir='docs/reconstruction/bridge-4-2b/evidence',names=['idle','run','catch','world','full-round','pause'];
const server=createServer(async(req,res)=>{try{
 const path=new URL(req.url,'http://127.0.0.1').pathname;
 if(path==='/review'){res.writeHead(200,{'Content-Type':'text/html'});res.end('<!doctype html><video muted preload="auto"></video>');return;}
 const name=path.slice(1).replace('.webm','');if(!names.includes(name))throw Error('Unknown video');const bytes=await readFile(`${dir}/${name}-silent-original.webm`),range=req.headers.range?.match(/^bytes=(\d+)-(\d*)$/);
 if(range){const start=Number(range[1]),end=Math.min(range[2]?Number(range[2]):bytes.length-1,bytes.length-1);res.writeHead(206,{'Content-Type':'video/webm','Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Content-Length':end-start+1,'Accept-Ranges':'bytes'});res.end(bytes.subarray(start,end+1));}else{res.writeHead(200,{'Content-Type':'video/webm','Content-Length':bytes.length});res.end(bytes);}
 }catch{res.writeHead(404);res.end();}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));const origin=`http://127.0.0.1:${server.address().port}`;
const browser=await chromium.launch({channel:'chrome',headless:true}),reports=[];
try{
 const templatePage=await browser.newPage({viewport:{width:1920,height:1080}});await templatePage.goto('http://127.0.0.1:5173/?qa=1');await templatePage.locator('#play').click();await templatePage.locator('#countdown img[alt="¡VAMOS!"]').waitFor({timeout:30000});
 const template=await templatePage.locator('#countdown img').evaluate(async img=>{
  const r=img.getBoundingClientRect(),image=new Image();image.src=img.src;await image.decode();const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const c=canvas.getContext('2d'),scale=Math.min(r.width/image.naturalWidth,r.height/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;
  c.drawImage(image,r.x+(r.width-w)/2,r.y+(r.height-h)/2,w,h);const data=c.getImageData(0,0,1920,1080).data,pixels=[];
  for(let y=Math.floor(r.y);y<r.bottom;y+=3)for(let x=Math.floor(r.x);x<r.right;x+=3){const i=(y*1920+x)*4;if(data[i+3]>250)pixels.push([x,y,data[i],data[i+1],data[i+2]]);}
  return{rect:{x:r.x,y:r.y,width:r.width,height:r.height},pixels};
 });if(template.pixels.length<100)throw Error('Missing opaque VAMOS reference pixels');await templatePage.close();
 const page=await browser.newPage({viewport:{width:1280,height:720}});await page.goto(origin+'/review');
 for(const name of names){
  const source=JSON.parse(await readFile(`${dir}/${name}-recording.json`,'utf8')),playing=source.events.find(e=>e.name==='playing'),estimated=(playing.at-source.videoStartAt)/1000;
  await page.locator('video').evaluate(async(v,url)=>{v.src=url;await new Promise((done,fail)=>{v.onloadeddata=done;v.onerror=fail;});},origin+'/'+name+'.webm');
  const score=async time=>page.locator('video').evaluate(async(v,{time,pixels})=>{
   v.pause();await new Promise(done=>{v.addEventListener('seeked',done,{once:true});v.currentTime=time;});await new Promise(done=>requestAnimationFrame(()=>requestAnimationFrame(done)));
   const canvas=document.createElement('canvas');canvas.width=1920;canvas.height=1080;const c=canvas.getContext('2d');c.drawImage(v,0,0);const data=c.getImageData(0,0,1920,1080).data;let sum=0;for(const[x,y,r,g,b]of pixels){const i=(y*1920+x)*4;sum+=Math.abs(data[i]-r)+Math.abs(data[i+1]-g)+Math.abs(data[i+2]-b);}return sum/(pixels.length*3);
  },{time,pixels:template.pixels});
  let best={error:Infinity,time:0};for(let t=Math.max(.1,estimated-3);t<estimated+3;t+=.12){const error=await score(t);if(error<best.error)best={error,time:t};}
  if(best.error>30)throw Error(`No visible VAMOS marker in ${name}: ${JSON.stringify(best)}`);
  let first;for(let t=Math.max(.1,best.time-.65);t<=best.time+.1;t+=.04){const error=await score(t);if(error<Math.min(30,best.error+8)){first={time:t,error};break;}}
  if(!first)throw Error('Marker edge not found: '+name);
  const offset=first.time-(playing.at-source.audio.startedAt)/1000;
  reports.push({name,videoPlayingStartSeconds:first.time,oldAudioOffsetSeconds:source.audioOffsetSeconds,audioOffsetSeconds:offset,markerError:first.error,bestMatch:best,referencePixels:template.pixels.length});console.log(JSON.stringify(reports.at(-1)));
 }
 const ffmpeg=resolve(process.env.LOCALAPPDATA,'ms-playwright/ffmpeg-1011/ffmpeg-win64.exe');
 for(const r of reports){const name=r.name,mux=spawnSync(ffmpeg,['-hide_banner','-y','-i',`${dir}/${name}-silent-original.webm`,'-itsoffset',String(r.audioOffsetSeconds),'-i',`${dir}/${name}-direct-audio.webm`,'-map','0:v:0','-map','1:a:0','-c','copy',`${dir}/${name}-with-audio.webm`],{encoding:'utf8'});if(mux.status!==0)throw Error(mux.stderr);
  const p=`${dir}/${name}-recording.json`,source=JSON.parse(await readFile(p,'utf8'));source.initialWallClockAudioOffsetSeconds=source.audioOffsetSeconds;source.audioOffsetSeconds=r.audioOffsetSeconds;source.videoPlayingStartSeconds=r.videoPlayingStartSeconds;source.syncLimit='Aligned to first visible VAMOS frame in original recording by pixel matching the actual UI asset; approximately one video frame plus user-wait callback latency, not hardware/sample timecode.';source.sync=r;source.muxLog=mux.stderr;await writeFile(p,JSON.stringify(source,null,2));
 }await writeFile(`${dir}/VIDEO_SYNC.json`,JSON.stringify({method:'Match actual VAMOS UI pixels in original continuous video. Only timestamp offset of the contemporaneous audio stream changes; both streams are copied, never cut, sped up or regenerated.',templateRect:template.rect,recordings:reports},null,2));
}finally{await browser.close();await new Promise(done=>server.close(done));}
