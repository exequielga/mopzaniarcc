import {chromium} from '@playwright/test';
import {PlayerControls} from './player-controls.mjs';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const touch=process.argv.includes('--touch'),base='http://127.0.0.1:5173/',dir='docs/evidencias/controls51/'+(touch?'touch-victory':'keyboard-victory');
await mkdir(dir,{recursive:true});const browser=await chromium.launch({channel:'chrome',headless:true}),context=await browser.newContext({hasTouch:touch,viewport:touch?{width:844,height:390}:{width:1280,height:720}});
await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const page=await context.newPage(),driver=new PlayerControls(page),errors=[],actions=[],samples=[],layouts=[];page.on('pageerror',e=>errors.push(e.message));
const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());let final;
try{
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_WATER').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const began=Date.now();let shot=false,construction=false;
 while(Date.now()-began<130000){const s=await read();samples.push({state:s.missionState,fps:s.fps,textures:s.textureCount,objects:s.sceneObjects});
  if(s.missionState==='PLAYING'){await driver.collect(s);if(!shot&&s.elapsed>10000){shot=true;await page.screenshot({path:dir+'/playing.png'});}}
  else await driver.release();
  const button=page.locator('.interactive-build:visible button');
  if(await button.isVisible()){
   assert.equal(await page.locator('.direction-controls:visible').count(),0);
   if(!construction){construction=true;await page.screenshot({path:dir+'/construction.png'});}
   const method=touch?'tap':actions.length===0?'Enter':actions.length===1?'Space':'click';actions.push({text:await button.innerText(),method});
   if(touch)await button.tap();else if(method==='click')await button.click();else{await button.focus();await page.keyboard.press(method);}
  }
  if(s.missionState==='RESULTS'){final=s;break;}await page.waitForTimeout(45);
 }
 assert(final?.result.complete);assert.equal(actions.length,3);assert.equal(final.world.cinema.displayedFrames.length,60);assert.deepEqual(final.world.ceremony.actors.map(a=>a.drawnFrames.length),[84,21,12]);
 for(const [width,height] of [[1920,1080],[1366,768],[1280,720],[1024,768],[1180,820],[844,390],[932,430],[667,375]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(650);
  const boxes={};for(const selector of ['.result-award','.result-numbers','.result-requirements','#retry-round','#other-work','#finish-home']){
   const b=await page.locator(selector).boundingBox();boxes[selector]=b;assert(b&&b.x>=0&&b.y>=0&&b.x+b.width<=width+1&&b.y+b.height<=height+1,'Result clipping '+selector+' '+JSON.stringify({width,height,b}));
  }
  const texts=await page.locator('.result-numbers>div').evaluateAll(rows=>rows.map(row=>{const rect=tag=>{const range=document.createRange();range.selectNodeContents(row.querySelector(tag));const r=range.getBoundingClientRect();return{x:r.x,y:r.y,right:r.right,bottom:r.bottom};};return{number:rect('b'),label:rect('span')};}));
  for(const {number:n,label:l}of texts)assert(n.right<=l.x+1||n.bottom<=l.y+1||l.right<=n.x+1||l.bottom<=n.y+1,'Score and label overlap');
  const s=await read();assert.equal(s.score,final.score);assert.equal(s.missionState,'RESULTS');layouts.push({width,height,boxes,texts});
  if(width===667||width===844||width===1280)await page.screenshot({path:dir+`/results-${width}x${height}.png`});
 }
 if(touch){await page.setViewportSize({width:390,height:844});await page.locator('.orientation-dialog[open]').waitFor();const held=await read();assert.equal(held.state,'paused');await page.waitForTimeout(300);assert.deepEqual((await read()).world.ceremony,held.world.ceremony);await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').tap();assert.equal((await read()).score,final.score);assert.equal((await read()).missionState,'RESULTS');}
 await page.locator('#retry-round').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().score===0);assert.equal((await read()).input.touches,0);assert.deepEqual(errors,[]);
 await writeFile(dir+'/validation.json',JSON.stringify({browser:browser.version(),mode:touch?'TOUCH':'KEYBOARD',physicalDevice:false,actions,final,samples,layouts,errors},null,2));console.log(JSON.stringify({touch,score:final.score,actions,layouts:layouts.length,errors}));
}catch(e){await page.screenshot({path:dir+'/failure.png'});await writeFile(dir+'/failure.json',JSON.stringify({error:String(e),stack:e.stack,actions,layouts,final,errors},null,2));throw e;}finally{await browser.close();}
