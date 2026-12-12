import {test,expect,type Page} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {advanceConstruction} from './helpers/construction';
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
for(const mission of ['MISSION_BRIDGE','MISSION_ROAD','MISSION_AIRPORT'])test(`05-I ${mission}: reduced motion, real build, orientation, live results and restart`,async({page})=>{
 test.setTimeout(210000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('mopzania.visual.v1',JSON.stringify({reducedMotion:true,sound:true,musicEnabled:true,effectsEnabled:true})));
 await page.goto('./?qa=1&audit=1&seed=42&mission='+mission);await page.locator('#play').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const controls=new PlayerControls(page);const roundDeadline=Date.now()+75000;
 while(Date.now()<roundDeadline){const s=await qa(page);if(s.state==='finished')break;await controls.collect(s);await page.waitForTimeout(65);}await controls.release();expect((await qa(page)).result.complete).toBe(true);
 const actions:string[]=[];const deadline=Date.now()+65000;
 while(Date.now()<deadline&&actions.length<3){
  const s=await qa(page);expect(s.world.ceremony.active).toBe(false);const action=await advanceConstruction(page);if(action)actions.push(action);await page.waitForTimeout(40);
 }
 expect(actions).toHaveLength(3);
 await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__().world.ceremony.phase==='functioning');
 const active=await qa(page);expect(active.missionState).toBe('CONSTRUCTION');expect(active.world.cinema.complete).toBe(true);expect(active.world.readyForVictory).toBe(false);
 await page.keyboard.press('p');const paused=await qa(page);await page.waitForTimeout(550);expect((await qa(page)).world).toEqual(paused.world);await page.keyboard.press('p');
 await page.setViewportSize({width:390,height:844});await expect(page.locator('.orientation-dialog')).toBeVisible();const rotated=await qa(page);await page.waitForTimeout(500);expect((await qa(page)).world).toEqual(rotated.world);
 await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').click();
 // Exercise the browser lifecycle handler without changing game state/score.
 await page.evaluate(()=>window.dispatchEvent(new Event('blur')));const unfocused=await qa(page);expect(unfocused.state).toBe('paused');await page.waitForTimeout(350);expect((await qa(page)).world).toEqual(unfocused.world);await page.locator('#resume').click();
 await expect.poll(async()=>(await qa(page)).missionState,{timeout:50000}).toBe('RESULTS');
 const result=await qa(page),c=result.world.ceremony;expect(c.actors.map((a:any)=>a.drawnFrames.length)).toEqual([60,12]);expect(c.cues.map((e:any)=>e.event)).toEqual(['completed-work','expectation','opening','functioning','benefit','celebration','recognition','results']);expect(result.constructionCount).toBe(1);expect(result.world.readyForVictory).toBe(true);
 if(mission==='MISSION_BRIDGE'){expect(result.world.crossing.expectedFrames).toBe(64);expect(result.world.crossing.drawnFrames).toHaveLength(64);expect(result.world.crossing.vehicle).toBe('dump-truck');expect(result.world.crossing.frame).toMatch(/^truck-/);expect(result.world.crossing.visible).toBe(false);expect(result.world.crossing.bounds[2]).toBeLessThan(0);}
 if(mission==='MISSION_ROAD')expect(result.world.traffic.vehicles.map((v:any)=>v.drawnFrames.length)).toEqual([12,12]);
 if(mission==='MISSION_AIRPORT'){expect(result.world.aircraft.drawnFrames).toHaveLength(104);expect(result.world.aircraft.visible).toBe(false);}
 const frames={hero:new Set(),community:new Set()};for(let i=0;i<12;i++){for(const a of (await qa(page)).world.ceremony.actors)frames[a.role as keyof typeof frames].add(a.frame);await page.waitForTimeout(120);}expect(frames.hero.size).toBeGreaterThan(1);expect(frames.community.size).toBeGreaterThan(1);expect((await qa(page)).world.ceremony.cues).toEqual(c.cues);
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')!));expect(progress.completed.filter((id:string)=>id===mission)).toHaveLength(1);
 for(const id of ['retry-round','other-work','finish-home'])await expect(page.locator('#'+id)).toBeVisible();
 await page.locator('#retry-round').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');const reset=await qa(page);expect(reset.world.ceremony.active).toBe(false);expect(reset.world.ceremony.cues).toEqual([]);expect(reset.constructionCount).toBe(0);
 await page.keyboard.press('p');await page.locator('#pause-home').click();await expect(page.locator('#play')).toBeVisible();expect(errors).toEqual([]);
});
