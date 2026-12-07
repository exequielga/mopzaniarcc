import{chromium}from'@playwright/test';
import{readFile,writeFile,mkdir}from'node:fs/promises';
import assert from'node:assert/strict';
const option=(name,fallback)=>process.argv.find(a=>a.startsWith('--'+name+'='))?.slice(name.length+3)??fallback;
const root=option('root','docs/evidencias/animation52'),after=option('after','after'),out=option('out',root+'/review');await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage({viewport:{width:1320,height:860}}),base='http://127.0.0.1:5173/';
const clips=await Promise.all(['before','after'].map(async phase=>({phase,bytes:await readFile(root+'/'+(phase==='after'?after:phase)+'/water-ceremony.webm')})));
try{
 await page.route('**/review52-*.webm',async route=>{const clip=clips.find(c=>route.request().url().endsWith('review52-'+c.phase+'.webm')),match=route.request().headers().range?.match(/bytes=(\d+)-(\d*)/);assert(clip);const bytes=clip.bytes;if(match){const start=+match[1],end=Math.min(match[2]?+match[2]:bytes.length-1,bytes.length-1);await route.fulfill({status:206,contentType:'video/webm',headers:{'Content-Range':`bytes ${start}-${end}/${bytes.length}`,'Accept-Ranges':'bytes'},body:bytes.subarray(start,end+1)});}else await route.fulfill({contentType:'video/webm',body:bytes});});
 await page.route('**/review52.html',route=>route.fulfill({contentType:'text/html',body:`<!doctype html><meta charset="utf-8"><style>body{margin:0;padding:20px;background:#092348;color:#fff5d2;font:18px Segoe UI,sans-serif}h1{font-size:26px;margin:0 0 12px}.pair{display:flex;gap:12px}figure{margin:0;width:634px}video{width:634px}figcaption{font-weight:bold;padding:8px}.sheets{display:grid;grid-template-columns:repeat(4,1fr);gap:10px}.sheets img{max-width:100%;background:#062046}.tile{padding:6px;border:1px solid #70b8e9;border-radius:10px}</style><h1>Agua · partidas reales antes y después</h1><div class="pair">${clips.map(c=>`<figure><figcaption>${c.phase==='before'?'ANTES':'DESPUÉS'}</figcaption><video id="${c.phase}" muted preload="auto" src="${base}review52-${c.phase}.webm"></video></figure>`).join('')}</div><p>Capturas de las partidas reales. Vídeo de evidencia25FPS; la cadencia artística se mide con los dibujos confirmados del juego.</p><div class="sheets"></div>`}));
 await page.goto(base+'review52.html');await page.waitForFunction(()=>[...document.querySelectorAll('video')].every(v=>v.readyState>=2));const checks=[];
 for(const rate of [1,.5]){
  await page.evaluate(async rate=>{for(const v of document.querySelectorAll('video')){v.currentTime=0;v.playbackRate=rate;await v.play();}},rate);await page.waitForTimeout(1400);
  checks.push(await page.evaluate(()=>[...document.querySelectorAll('video')].map(v=>({clip:v.id,rate:v.playbackRate,time:v.currentTime,paused:v.paused,duration:v.duration,width:v.videoWidth,height:v.videoHeight,quality:v.getVideoPlaybackQuality().toJSON?.()??{total:v.getVideoPlaybackQuality().totalVideoFrames,dropped:v.getVideoPlaybackQuality().droppedVideoFrames}}))));
  await page.screenshot({path:out+'/'+(rate===1?'normal':'half-speed')+'.png'});await page.evaluate(()=>document.querySelectorAll('video').forEach(v=>v.pause()));
 }
 const inspection=await page.evaluate(async()=>{
  const results=[],sheet=document.querySelector('.sheets');
  for(const video of document.querySelectorAll('video')){
   const frames=Math.floor(video.duration*25),hashes=[];let prior=-1;
   for(let i=0;i<frames;i++){
    const time=Math.min(video.duration-.05,i/25+.001);if(Math.abs(video.currentTime-time)>.0001){await new Promise(resolve=>{video.onseeked=resolve;video.currentTime=time;});}await new Promise(requestAnimationFrame);
    const canvas=document.createElement('canvas');canvas.width=320;canvas.height=180;canvas.getContext('2d').drawImage(video,0,0,320,180);const bytes=canvas.getContext('2d').getImageData(0,0,320,180).data;const hash=await crypto.subtle.digest('SHA-256',bytes);hashes.push([...new Uint8Array(hash)].map(x=>x.toString(16).padStart(2,'0')).join(''));
    const bucket=Math.floor(i/frames*4);if(bucket!==prior){prior=bucket;const tile=document.createElement('div');tile.className='tile';tile.innerHTML=`<b>${video.id==='before'?'ANTES':'DESPUÉS'} · ${time.toFixed(2)}s</b><br>`;const im=document.createElement('img');im.src=canvas.toDataURL('image/png');tile.append(im);sheet.append(tile);}
   }
   results.push({clip:video.id,decodedFrames:frames,uniquePixelSamples:new Set(hashes).size,hashes,method:'All encoded video frames decoded and inspected sequentially. Pixel hashes are evidence samples, not artistic FPS.'});
  }return results;
 });
 for(const pair of checks)for(const c of pair){assert(c.time>c.rate);assert(c.width===1280&&c.height===720);}
 await page.locator('.sheets').screenshot({path:out+'/contact-sheet.png'});await writeFile(out+'/validation.json',JSON.stringify({checks,inspection,scope:'Recorded real rounds viewed at normal and half speed; every encoded frame decoded. This does not certify complete artistic approval or a physical device.'},null,2));console.log(JSON.stringify({reviewed:inspection.map(x=>({clip:x.clip,frames:x.decodedFrames})),normalAndHalfSpeed:true}));
}finally{await browser.close();}
