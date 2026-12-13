import {TEST_BASE_URL} from './helpers/test-server.mjs';
import{test,expect}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
import{PlayerControls}from'../scripts/player-controls.mjs';
import{returningPlayerStorage}from'./helpers/returning-player';
const out='docs/evidencias/animation52/tests';
const qa=(page:any)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
const slowBitmap=()=>{
 const original=window.createImageBitmap.bind(window),close=ImageBitmap.prototype.close,owned=new WeakSet<ImageBitmap>();
 const counters={created:0,closed:0,live:0};Object.assign(window,{__BITMAP52__:counters});
 window.createImageBitmap=(async(...args:Parameters<typeof createImageBitmap>)=>{const bitmap=await(original as any)(...args);owned.add(bitmap);counters.created++;counters.live++;await new Promise(resolve=>setTimeout(resolve,450));return bitmap;})as typeof createImageBitmap;
 ImageBitmap.prototype.close=function(){if(owned.delete(this)){counters.closed++;counters.live--;}return close.call(this);};
};

test('5.2: el aviso vertical anima desde el primer RAF aunque su marca preceda a la carga',async({browser})=>{
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:390,height:844},hasTouch:true});
 try{
  await context.addInitScript(()=>{const raf=requestAnimationFrame.bind(window);window.requestAnimationFrame=cb=>raf(t=>cb(t-1000));});
  const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
  await page.goto(TEST_BASE_URL+'?qa=1');await page.locator('#play').click();await page.locator('.orientation-dialog[open]').waitFor();
  const canvas=page.locator('.orientation-dialog canvas');
  await expect.poll(()=>canvas.evaluate((c:HTMLCanvasElement)=>c.getContext('2d')!.getImageData(0,0,c.width,c.height).data.some(v=>v!==0))).toBe(true);
  const first=await canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL());
  await expect.poll(()=>canvas.evaluate((c:HTMLCanvasElement)=>c.toDataURL())).not.toBe(first);
  await page.waitForTimeout(650);expect(errors).toEqual([]);
  await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');expect(errors).toEqual([]);
 }finally{await context.close();}
});
test('5.2: decodificación lenta, giro y pausa preservan las60 escenas y117 dibujos antes de medalla',async({browser})=>{
 test.setTimeout(180000);await mkdir(out,{recursive:true});const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:844,height:390},hasTouch:true});await context.addInitScript(slowBitmap);
 const page=await context.newPage(),controls=new PlayerControls(page),errors:string[]=[],actions:string[]=[];page.on('pageerror',e=>errors.push(e.message));let rotated=false,final:any;
 try{
  await page.goto(TEST_BASE_URL+'?qa=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_WATER').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');const began=Date.now();
  while(Date.now()-began<150000){const s=await qa(page);await controls.collect(s);
   if(!rotated&&s.missionState==='CONSTRUCTION'&&s.world.cinema.timing.resourceWaitMs>30){
    await controls.release();rotated=true;await page.setViewportSize({width:390,height:844});await page.locator('.orientation-dialog[open]').waitFor();const held=await qa(page);await page.waitForTimeout(550);expect((await qa(page)).world.cinema).toEqual(held.world.cinema);expect((await qa(page)).score).toBe(held.score);
    await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').tap();expect((await qa(page)).missionState).toBe('CONSTRUCTION');
   }
   const button=page.locator('.interactive-build:visible button');if(await button.isVisible()){actions.push(await button.innerText());await button.tap();}
   if(s.missionState==='RESULTS'){final=s;break;}await page.waitForTimeout(45);
  }
  await controls.release();expect(final.result.complete).toBe(true);expect(final.elapsed).toBe(60000);expect(rotated).toBe(true);expect(actions).toHaveLength(3);
  const cinema=final.world.cinema;expect(cinema.displayedFrames).toHaveLength(60);expect(new Set(cinema.displayedFrames).size).toBe(60);expect(cinema.canvasUpdates).toHaveLength(60);expect(cinema.decodeMisses).toBeGreaterThan(0);expect(cinema.timing.resourceWaitMs).toBeGreaterThan(0);expect(cinema.decode.peakReservedRGBABytes).toBeLessThanOrEqual(cinema.decode.budgetBytes);
  expect(final.world.ceremony.actors.map((a:any)=>a.drawnFrames.length)).toEqual([84,21,12]);expect(final.world.ceremony.cues).toHaveLength(6);expect(new Set(final.world.ceremony.cues.map((c:any)=>c.cue)).size).toBe(6);expect(final.world.ceremony.flowStopped).toBe(true);expect(final.constructionCount).toBe(1);
  await page.locator('#finish-home').tap();await page.locator('#play').waitFor();await expect.poll(()=>page.evaluate(()=>(window as any).__BITMAP52__.live)).toBe(0);expect(errors).toEqual([]);await writeFile(out+'/slow-decode-water.json',JSON.stringify({method:'Artificial450ms decode service delay; real touch controls; ordinary60s round;3 real taps; orientation pause; no score/state injection',actions,final,errors},null,2));
 }finally{await context.close();}
});

test('5.2: abandonar la preparación cierra los bitmaps que terminan después y permite reiniciar',async({page})=>{
 await page.addInitScript(slowBitmap);await page.goto('./?qa=1&seed=42');await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__BITMAP52__.live>0);
 await page.locator('#pause-preview').click();await page.locator('#pause-home').click();await page.locator('#play').waitFor();await expect.poll(()=>page.evaluate(()=>(window as any).__BITMAP52__.live)).toBe(0);
 expect(await page.evaluate(()=>typeof(window as any).__MOPZANIA_QA__)).toBe('undefined');await page.locator('#play').click();await page.waitForFunction(()=>typeof(window as any).__MOPZANIA_QA__==='function');expect((await qa(page)).score).toBe(0);expect((await qa(page)).world.cinema.displayedFrames).toHaveLength(0);
});
