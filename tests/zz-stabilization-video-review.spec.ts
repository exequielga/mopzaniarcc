import{test,expect}from'@playwright/test';
import{mkdir,readFile,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
test.use({trace:'off'});
test('decodifica los cuatro vídeos técnicos íntegros y extrae fotogramas reales',async({page,browser})=>{
 test.setTimeout(45000);const root='docs/reconstruction/evidence/after';await mkdir(`${root}/video-review`,{recursive:true});const report:any[]=[];await page.goto('./__video-review__.html');
 const pause=JSON.parse(await readFile(`${root}/pause-five-seconds.json`,'utf8'));
 for(const[name,minDuration,start]of [['01-idle',10,8],['02-movement',15,8],['03-pause',15,pause.videoPauseStartSeconds+1],['04-complete-round',60,30]]as const){
  const metadata=await page.locator('video').evaluate(async(video:HTMLVideoElement,file)=>{video.src=`./__reconstruction__/after/${file}.webm`;await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=()=>reject(Error('Cannot decode video'));});return{duration:video.duration,width:video.videoWidth,height:video.videoHeight};},name);
  expect(metadata.duration).toBeGreaterThanOrEqual(minDuration);expect(metadata.width).toBe(1280);expect(metadata.height).toBe(720);const hashes:string[]=[];
  for(let i=0;i<8;i++){
   const bytes=Buffer.from(await page.locator('video').evaluate(async(video:HTMLVideoElement,time)=>{video.currentTime=time;await new Promise<void>(resolve=>{video.onseeked=()=>resolve();});await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d')!.drawImage(video,0,0,640,360);return c.toDataURL('image/png').split(',')[1]!;},Math.min(metadata.duration-.1,start+i/12)),'base64');
   hashes.push(createHash('sha256').update(bytes).digest('hex'));await writeFile(`${root}/video-review/${name}-${i}.png`,bytes);
  }
  if(name==='02-movement')expect(new Set(hashes).size).toBeGreaterThan(4);
  report.push({file:`${name}.webm`,...metadata,sampleStartSeconds:start,uniqueSamples:new Set(hashes).size,hashes,source:'Unedited Playwright recording'});
 }
 await writeFile(`${root}/video-validation.json`,JSON.stringify({browser:browser.version(),recordings:report},null,2));
});
