import {test,expect} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {advanceConstruction} from './helpers/construction';
import {returningPlayerStorage} from './helpers/returning-player';
// Actual user input and read-only QA. No clock, scoring, or mission injection.
for(const [i,site] of ['bridge','airport','road','water'].entries())test(`Living Worlds 05-H: ${site}`,async({browser},info)=>{
 test.setTimeout(210000);
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:i%2?{width:844,height:390}:{width:1280,height:720},hasTouch:i%2===1});
 const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const qa=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());const controls=new PlayerControls(page);
 const living=async()=>(await qa()).world.worksite.polish.livingWorld;
 try{
  await page.goto(`./?qa=1&audit=1&seed=${42+i}&mission=MISSION_${site.toUpperCase()}`);
  await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();
  await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  const initial=await living();expect(initial.site).toBe(site);expect(initial.allocated).toBeLessThanOrEqual(9);expect(initial.newTextures).toBe(0);expect(initial.visible).toBeGreaterThan(0);
  await page.waitForTimeout(550);const later=await living();expect(later.time).toBeGreaterThan(initial.time);expect(later.allocated).toBe(initial.allocated);expect(later.layers.some((a:any,j:number)=>a.visible&&(a.x!==initial.layers[j].x||a.y!==initial.layers[j].y||a.frame!==initial.layers[j].frame))).toBe(true);
  await page.screenshot({path:info.outputPath('01-world.png')});
  await page.locator('#pause-preview').click();await expect(page.getByRole('dialog',{name:'Partida en pausa'})).toBeVisible();const paused=await living();await page.waitForTimeout(850);expect(await living()).toEqual(paused);await page.locator('#resume').click();
  const deadline=Date.now()+80000;let state=await qa();
  while(state.state!=='finished'&&Date.now()<deadline){await controls.collect(state);await page.waitForTimeout(60);state=await qa();}
  await controls.release();expect(state.state).toBe('finished');expect(state.result.complete).toBe(true);const score=state.result.score;
  const end=Date.now()+85000;
  while(Date.now()<end){state=await qa();expect(state.result.score).toBe(score);if(['CONSTRUCTION','VICTORY','RESULTS'].includes(state.missionState)){const env=state.world.worksite.polish.livingWorld;expect(env.active).toBe(true);expect(env.visible).toBeGreaterThan(0);expect(env.artwork.newTextures).toBe(0);}if(state.missionState==='RESULTS')break;await advanceConstruction(page);await page.waitForTimeout(70);}
  expect(state.missionState).toBe('RESULTS');const results=await living();expect(results.profile).toBe('results');expect(results.visible).toBeGreaterThan(0);expect((await qa()).livingWorldH2.layout.scale).toBeLessThan(1);await page.waitForTimeout(400);expect((await living()).time).toBeGreaterThan(results.time);await page.screenshot({path:info.outputPath('02-results.png')});
  await page.locator('#finish-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');expect(errors).toEqual([]);
 }finally{await controls.release().catch(()=>{});await context.close();}
});

test('Living Worlds 05-H: reduced motion never animates the background',async({browser})=>{
 const context=await browser.newContext({storageState:returningPlayerStorage,reducedMotion:'reduce'});
 const page=await context.newPage();
 try{
  await page.addInitScript(()=>{const key='mopzania.visual.v1';const settings=JSON.parse(localStorage.getItem(key)??'{}');localStorage.setItem(key,JSON.stringify({...settings,reducedMotion:true}));});
  await page.goto('./?qa=1&mission=MISSION_BRIDGE');await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__().world.worksite.polish.livingWorld);const before=await read();expect(before.reduced).toBe(true);await page.waitForTimeout(500);expect(await read()).toEqual(before);
 }finally{await context.close();}
});
