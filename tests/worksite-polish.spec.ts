import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {test,expect} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';
import {advanceConstruction} from './helpers/construction';
const missions=['BRIDGE','ROAD','WATER','AIRPORT'] as const;
for(const [index,mission] of missions.entries())test(`05-E: obra real, progreso y celebración ${mission}`,async({browser},info)=>{
 test.setTimeout(200000);
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720}});
 const page=await context.newPage();const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 const qa=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
 const controls=new PlayerControls(page);
 try{
  await page.goto(`${TEST_BASE_URL}?qa=1&seed=${42+index}&mission=MISSION_${mission}`);
  await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();
  await expect(page.locator('#ui')).toHaveAttribute('data-worksite',mission.toLowerCase());
  await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING',{},{timeout:90000});
  const initial=await qa();expect(initial.world.worksite.polish.crewGrounded).toBe(true);
  expect(initial.world.worksite.polish.truckShadowVisible).toBe(mission!=='AIRPORT');
  await page.screenshot({path:info.outputPath('01-playing.png')});
  let state=initial;const started=Date.now();
  while(state.state!=='finished'){
   expect(Date.now()-started).toBeLessThan(75000);await controls.collect(state);await page.waitForTimeout(80);state=await qa();
  }
  await controls.release();expect(state.result.complete).toBe(true);
  const finalScore=state.result.score;let steps=0,seenMeter=false,previous=-1;
  const end=Date.now()+75000;
  while(Date.now()<end){
   state=await qa();expect(state.result.score).toBe(finalScore);
   // The banner becomes hidden when a construction button appears. Read its
   // visible value atomically: waiting on a newly hidden locator can consume
   // the12s auto-advance window and prevent an actual player click.
   const values=await page.locator('.worksite-milestone-track:visible').evaluateAll(nodes=>nodes.map(node=>node.getAttribute('aria-valuenow')));
   if(values.length){
    expect(values).toHaveLength(1);const current=Number(values[0]);expect(current).toBeGreaterThanOrEqual(previous);previous=current;seenMeter=true;
   }
   if(await advanceConstruction(page))steps++;
   if(state.missionState==='RESULTS')break;
   await page.waitForTimeout(80);
  }
  expect(state.missionState).toBe('RESULTS');expect(steps).toBe(3);expect(seenMeter).toBe(true);
  expect(state.world.worksite.polish.truckShadowVisible).toBe(false);expect(state.world.worksite.polish.ambientVisible).toBeGreaterThan(0);expect(state.world.worksite.polish.livingWorld.profile).toBe('results');expect(state.livingWorldH2.layout.scale).toBeLessThan(1);
  expect(state.history).toContain('VICTORY');expect(state.constructionCount).toBe(1);
  for(const size of [{width:1280,height:720},{width:844,height:390},{width:667,height:280}]){
   await page.setViewportSize(size);await page.waitForTimeout(150);
   for(const id of ['retry-round','other-work','finish-home']){
    const rect=await page.locator('#'+id).boundingBox();expect(rect).not.toBeNull();expect(rect!.x).toBeGreaterThanOrEqual(-1);expect(rect!.y).toBeGreaterThanOrEqual(-1);expect(rect!.x+rect!.width).toBeLessThanOrEqual(size.width+1);expect(rect!.y+rect!.height).toBeLessThanOrEqual(size.height+1);
   }
   await page.screenshot({path:info.outputPath(`result-${size.width}x${size.height}.png`)});
  }
  await page.locator('#finish-home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await expect(page.locator('#ui')).not.toHaveAttribute('data-worksite',/.+/);expect(errors).toEqual([]);
 }finally{await controls.release().catch(()=>{});await context.close();}
});
