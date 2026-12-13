import {TEST_BASE_URL} from './helpers/test-server.mjs';
import{test,expect}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
import{createHash}from'node:crypto';
import{captureBrowserVideo}from'../scripts/browser-video-capture.mjs';
import{PlayerControls}from'../scripts/player-controls.mjs';
import{advanceConstruction}from'./helpers/construction';
import{returningPlayerStorage}from'./helpers/returning-player';

test.use({trace:'off'});
test('decodifica cuatro clips técnicos breves actuales sin depender de vídeos anteriores',async({page,browser})=>{
 test.setTimeout(160000);const root='docs/reconstruction/evidence/after';await mkdir(`${root}/video-review`,{recursive:true});const report:any[]=[];
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720}}),game=await context.newPage(),controls=new PlayerControls(game),captures:any[]=[],actions:string[]=[];
 const read=()=>game.evaluate(()=>(window as any).__MOPZANIA_QA__());
 const clip=async(name:string,action?:()=>Promise<void>)=>{const recorder=await captureBrowserVideo(context,game,`${root}/${name}.webm`);if(action)await action();else await game.waitForTimeout(2200);captures.push({name,...await recorder.stop()});};
 try{
  await game.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');await game.locator('#play').click();await game.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  await clip('short-idle');
  await clip('short-movement',async()=>{await game.keyboard.down('ArrowLeft');await game.waitForTimeout(800);await game.keyboard.up('ArrowLeft');await game.keyboard.down('ArrowRight');await game.waitForTimeout(1400);await game.keyboard.up('ArrowRight');});
  await game.keyboard.press('Escape');const paused=await read();await clip('short-pause');expect((await read()).worldState).toEqual(paused.worldState);expect((await read()).elapsed).toBe(paused.elapsed);await game.keyboard.press('Escape');
  const deadline=Date.now()+100000;let filmed=false;
  while(Date.now()<deadline){const s=await read();await controls.collect(s);const action=await advanceConstruction(game);if(action){actions.push(action);if(!filmed){filmed=true;await clip('short-construction');}}if(s.missionState==='RESULTS')break;await game.waitForTimeout(45);}
  const final=await read();expect(final.result.complete).toBe(true);expect(final.missionState).toBe('RESULTS');expect(actions).toHaveLength(3);expect(final.world.cinema.displayedFrames).toHaveLength(45);
 }finally{await controls.release();await context.close();}
 await page.goto('./__video-review__.html');
 for(const name of ['short-idle','short-movement','short-pause','short-construction']){
  const metadata=await page.locator('video').evaluate(async(video:HTMLVideoElement,file)=>{video.src=`./__reconstruction__/after/${file}.webm`;await new Promise<void>((resolve,reject)=>{video.onloadeddata=()=>resolve();video.onerror=()=>reject(Error('Cannot decode video'));});return{duration:video.duration,width:video.videoWidth,height:video.videoHeight};},name);
  expect(metadata.duration).toBeGreaterThanOrEqual(2);expect(metadata.width).toBe(1280);expect(metadata.height).toBe(720);const hashes:string[]=[];
  for(let i=0;i<8;i++){
   const bytes=Buffer.from(await page.locator('video').evaluate(async(video:HTMLVideoElement,time)=>{video.currentTime=time;await new Promise<void>(resolve=>{video.onseeked=()=>resolve();});await new Promise<void>(resolve=>requestAnimationFrame(()=>requestAnimationFrame(()=>resolve())));const c=document.createElement('canvas');c.width=640;c.height=360;c.getContext('2d')!.drawImage(video,0,0,640,360);return c.toDataURL('image/png').split(',')[1]!;},.9+i/12),'base64');
   hashes.push(createHash('sha256').update(bytes).digest('hex'));await writeFile(`${root}/video-review/${name}-${i}.png`,bytes);
  }
  if(name==='short-movement')expect(new Set(hashes).size).toBeGreaterThan(4);
  report.push({file:`${name}.webm`,...metadata,uniqueSamples:new Set(hashes).size,hashes,source:'Actual current browser frames, captured only during the named state'});
 }
 await writeFile(`${root}/video-validation.json`,JSON.stringify({browser:browser.version(),recordings:report,captures,actions,method:'Four short current captures; ordinary keyboard collection and three real construction buttons. No score/state injection.'},null,2));
});
