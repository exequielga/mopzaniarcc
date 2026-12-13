import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {test,expect} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';

// Actual rounds only. No injected score, elapsed time, object or power.
for(const reduced of [false,true])test(`05-G: real round, ${reduced?'reduced motion':'normal motion'}, bounded effects and cleanup`,async({browser})=>{
 test.setTimeout(125000);
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:reduced?{width:844,height:390}:{width:1280,height:720},hasTouch:reduced});
 const page=await context.newPage(),errors:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.addInitScript((r)=>{const key='mopzania.visual.v1';const data=JSON.parse(localStorage.getItem(key)??'{}');localStorage.setItem(key,JSON.stringify({...data,reducedMotion:r}));},reduced);
  await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');
  await page.locator('#control-settings').click();await page.locator(`input[value="${reduced?'touch':'keyboard'}"]`).check();await page.locator('#control-done').click();
  await page.locator('#choose-work').click();await page.locator(reduced?'#choose-MISSION_AIRPORT':'#choose-MISSION_BRIDGE').click();
  await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  const qa=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());const controls=new PlayerControls(page);
  let sawCapture=false,sawFinal=false,sawNormalBurst=false,paused=false;const deadline=Date.now()+85000;
  const initial=await qa();const mix=initial.audio.mix;
  while(Date.now()<deadline){const s=await qa();if(s.state==='finished')break;
   expect(s.juice.activeBursts).toBeLessThanOrEqual(s.juice.maxBursts);expect(s.juice.maxBursts).toBeLessThanOrEqual(6);expect(s.juice.activeLabels).toBeLessThanOrEqual(12);expect(s.juice.particleCount).toBeLessThanOrEqual(96);
   expect(s.audio.mix).toEqual(mix);if(reduced)expect(s.juice.activeBursts).toBe(0);
   sawCapture ||= s.juice.captures>0;sawNormalBurst ||= s.juice.activeBursts>0;
   if(s.remaining<=9500&&s.remaining>500){const tier=await page.locator('.hud-clock').getAttribute('data-juice-final');sawFinal ||= tier==='final'||tier==='critical';}
   if(!paused&&s.elapsed>12000&&s.juice.captures>0){await controls.release();await page.locator('#pause-preview').click();await expect.poll(async()=>(await qa()).state).toBe('paused');const before=(await qa()).juice;await page.waitForTimeout(500);expect((await qa()).juice).toEqual(before);await page.locator('#resume').click();await expect.poll(async()=>(await qa()).state).not.toBe('paused');paused=true;}
   await controls.collect(await qa());await page.waitForTimeout(55);
  }
  await controls.release();const end=await qa();expect(end.state).toBe('finished');expect(end.elapsed).toBe(60000);expect(sawCapture).toBe(true);expect(sawFinal).toBe(true);expect(paused).toBe(true);if(!reduced)expect(sawNormalBurst).toBe(true);
  expect(end.juice.activeBursts).toBe(0);expect(end.juice.gameplayLabels).toBe(0);expect(end.juice.power).toBeNull();await expect(page.locator('.arcade-callout')).toHaveCount(0);expect(errors).toEqual([]);
 }finally{await context.close();}
});
