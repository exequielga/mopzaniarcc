import { test,expect } from '@playwright/test';
import { mkdir,writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';

test.use({trace:'off'});
test('Chrome decodifica las grabaciones reales y extrae muestras de movimiento',async({page})=>{
  await mkdir('docs/phases/evidence/phase-04/video-review',{recursive:true});
  await page.goto('./__video-review__.html');
  for(const [name,start] of [['full-round',10],['animation-catalog',6.2]] as const){
    await page.locator('video').evaluate(async(video:HTMLVideoElement,file)=>{
      video.src=`./__evidence__/phase-04/${file}.webm`;
      await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=()=>reject(new Error('Video cannot decode'));});
    },name);
    console.log(name,await page.locator('video').evaluate((video:HTMLVideoElement)=>({duration:video.duration,width:video.videoWidth,height:video.videoHeight,buffered:video.buffered.length?video.buffered.end(0):0})));
    const hashes=new Set<string>();
    for(let i=0;i<12;i++){
      const base64=await page.locator('video').evaluate(async(video:HTMLVideoElement,time)=>{
        video.currentTime=time;
        await new Promise<void>(resolve=>{video.onseeked=()=>resolve();});
        await new Promise<void>(resolve=>{requestAnimationFrame(()=>requestAnimationFrame(()=>resolve()));});
        const canvas=document.createElement('canvas');canvas.width=640;canvas.height=360;canvas.getContext('2d')!.drawImage(video,0,0,640,360);
        return canvas.toDataURL('image/png').split(',')[1]!;
      },start+i/16);
      const bytes=Buffer.from(base64,'base64');hashes.add(createHash('sha256').update(bytes).digest('hex'));
      await writeFile(`docs/phases/evidence/phase-04/video-review/${name}-${i.toString().padStart(2,'0')}.png`,bytes);
    }
    expect(hashes.size).toBeGreaterThan(5);
  }
});
