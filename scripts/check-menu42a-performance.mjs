import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
const dir='docs/reconstruction/menu-4-2a/implementation/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1280,height:720}});
const errors=[];page.on('pageerror',e=>errors.push(e.message));
try{
 await page.goto('http://127.0.0.1:5173/?qa=1');await page.locator('#play').waitFor({timeout:30000});
 if(process.argv.includes('--loop-only')){
  await page.locator('#sound').click();await page.waitForFunction(()=>window.__MOPZANIA_MENU_QA__().audio.playing);
  const samples=[],began=Date.now();let wrapped=false,previous=0,duration=0;
  while(Date.now()-began<140000){const s=await page.evaluate(()=>window.__MOPZANIA_MENU_QA__().audio);samples.push({at:Date.now(),...s});duration=s.duration;if(previous>duration-3&&s.seek<3){wrapped=true;break;}previous=s.seek;await page.waitForTimeout(600);}
  await writeFile(`${dir}/music-loop.json`,JSON.stringify({method:'Real-time MP3 playback through the natural end of the buffer, no seek/rate/clock changes',realDurationMs:Date.now()-began,wrapped,duration,samples,errors},null,2));if(!wrapped)throw Error('No natural music loop observed');console.log(JSON.stringify({naturalLoop:true,duration,realDurationMs:Date.now()-began,errors}));
 }else{
  const results=[];
  for(const viewport of [{width:1280,height:720},{width:1920,height:1080}]){
   await page.setViewportSize(viewport);await page.waitForTimeout(3500);
   const sample=await page.evaluate(()=>new Promise(resolve=>{const start=performance.now(),intervals=[],phaser=[];let previous=start;const frame=now=>{intervals.push(now-previous);previous=now;phaser.push(window.__MOPZANIA_MENU_QA__().fps);if(now-start>=15000){const ordered=intervals.slice(1).sort((a,b)=>a-b);resolve({durationMs:now-start,renderedFrames:intervals.length,measuredRafFps:intervals.length*1000/(now-start),phaserMean:phaser.reduce((a,b)=>a+b,0)/phaser.length,p50Interval:ordered[Math.floor(ordered.length*.5)],p95Interval:ordered[Math.floor(ordered.length*.95)],over33ms:ordered.filter(n=>n>33.4).length});}else requestAnimationFrame(frame);};requestAnimationFrame(frame);}));results.push({viewport,...sample});
  }
  await writeFile(`${dir}/performance.json`,JSON.stringify({method:'Chrome headless, real requestAnimationFrame intervals; 3.5 s warmup then 15 s per viewport. No recording or virtual clock.',results,errors},null,2));console.log(JSON.stringify({results,errors}));
 }
 if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
