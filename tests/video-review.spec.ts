import {TEST_BASE_URL} from './helpers/test-server.mjs';
import { test,expect } from '@playwright/test';
import { mkdir,writeFile,copyFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import {returningPlayerStorage} from './helpers/returning-player';

test.use({trace:'off'});
test('Chrome decodifica dos clips breves regenerados y extrae muestras de movimiento',async({page,browser})=>{
  test.setTimeout(60000);
  await mkdir('docs/phases/evidence/phase-04/video-review',{recursive:true});
  // Self-contained lightweight evidence: no dependency on discarded deliveries
  // and no new full-round movies in phase5.1. Keep all12 decode/hash assertions.
  for(const name of ['gameplay-short','animation-catalog']){
    const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:640,height:360},recordVideo:{dir:'test-results/short-clips',size:{width:640,height:360}}}),capture=await context.newPage(),video=capture.video()!;
    await capture.goto(TEST_BASE_URL+(name==='animation-catalog'?'?dev=animations':'?qa=1&seed=42'));
    await capture.locator(name==='animation-catalog'?'#animation-select':'#play').waitFor();
    if(name==='animation-catalog'){await capture.locator('#animation-select').selectOption('run');await capture.waitForTimeout(2000);}
    else{await capture.locator('#play').click();await capture.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');await capture.keyboard.down('ArrowRight');await capture.waitForTimeout(1400);await capture.keyboard.up('ArrowRight');await capture.waitForTimeout(600);}
    await context.close();await copyFile(await video.path(),`docs/phases/evidence/phase-04/${name}.webm`);
  }
  await page.goto('./__video-review__.html');
  for(const name of ['gameplay-short','animation-catalog'] as const){
    await page.locator('video').evaluate(async(video:HTMLVideoElement,file)=>{
      video.src=`./__evidence__/phase-04/${file}.webm`;
      await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=()=>reject(new Error('Video cannot decode'));});
    },name);
    const metadata=await page.locator('video').evaluate((video:HTMLVideoElement)=>({duration:video.duration,width:video.videoWidth,height:video.videoHeight,buffered:video.buffered.length?video.buffered.end(0):0}));
    expect(metadata.width).toBe(640);expect(metadata.height).toBe(360);expect(metadata.duration).toBeGreaterThan(2);const start=metadata.duration-1.5;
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
