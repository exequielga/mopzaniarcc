import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {test,expect} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {advanceConstruction} from './helpers/construction';
import {returningPlayerStorage} from './helpers/returning-player';
// Uses actual captures and read-only QA state. No score, clock or power injection.
test('Arcade04: HUD follows a real round and cleans up when it ends',async({browser})=>{
 test.setTimeout(150000);
 const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:844,height:390},hasTouch:true});
 const page=await context.newPage(),errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 try{
  await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');
  await page.locator('#control-settings').click();await page.locator('input[value="touch"]').check();await page.locator('#control-done').click();
  await page.locator('#choose-work').click();await page.locator('#choose-MISSION_BRIDGE').click();
  await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  const qa=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());const controls=new PlayerControls(page);
  let sawCombo=false,sawFinal=false;const deadline=Date.now()+75000;
  while(Date.now()<deadline){const state=await qa();if(state.state==='finished')break;
   // The feedback node is removed at round end. Read the current DOM without
   // waiting for a transient node to reappear after the snapshot was taken.
   if(state.streak>=2){const text=await page.locator('.arcade-combo-detail').evaluateAll(nodes=>nodes[0]?.textContent??'');if(text.includes('aciertos seguidos'))sawCombo=true;}
   if(state.remaining<=10000&&state.remaining>0&&await page.locator('.hud-clock.arcade-final').count())sawFinal=true;
   await controls.collect(state);await page.waitForTimeout(65);
  }
  await controls.release();expect(sawCombo).toBe(true);expect(sawFinal).toBe(true);
  await expect(page.locator('.arcade-callout')).toHaveCount(0);await expect(page.locator('#ui.arcade04-active')).toHaveCount(0);
  const finish=Date.now()+55000,actions:string[]=[];while(Date.now()<finish){if((await qa()).missionState==='RESULTS')break;const action=await advanceConstruction(page);if(action)actions.push(action);await page.waitForTimeout(80);}
  expect(actions).toHaveLength(3);await expect(page.locator('#victory-heading')).toBeVisible();expect(errors).toEqual([]);
 }finally{await context.close();}
});
