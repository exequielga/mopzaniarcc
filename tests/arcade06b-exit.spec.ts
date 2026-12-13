import {test,expect} from '@playwright/test';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {advanceConstruction} from './helpers/construction';
test('06-B exit during a paused stage transition removes presentation and starts a clean next visitor',async({page})=>{
 test.setTimeout(160000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./?qa=1&audit=1');await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();
 const qa=()=>page.evaluate(()=>(window as any).__MOPZANIA_QA__()),run=()=>page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__?.());const controls=new PlayerControls(page),actions:string[]=[];
 await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
 const follower=controls.follow({requirementsOnly:true});
 try{const until=Date.now()+120000;while(Date.now()<until){if(follower.error)throw follower.error;if((await run()).state==='transition')break;const action=await advanceConstruction(page);if(action)actions.push(action);await page.waitForTimeout(35);}}finally{await follower.stop();}
 if(follower.error)throw follower.error;
 expect(actions).toHaveLength(3);expect((await run()).state).toBe('transition');await page.keyboard.press('p');const paused=await qa();expect(paused.state).toBe('paused');expect(paused.camera.width).toBe(1920);await page.waitForTimeout(350);expect((await qa()).arcadePresentation).toEqual(paused.arcadePresentation);
 await page.setViewportSize({width:667,height:280});await page.waitForTimeout(150);const exit=page.locator('.stage06b-exit'),box=(await exit.boundingBox())!;expect(box.width).toBeLessThanOrEqual(90);expect(box.height).toBeGreaterThanOrEqual(44);await expect(exit).toHaveAccessibleName('Salir del desafío');await page.screenshot({path:'docs/evidencias/06b/e2e/paused-exit-667.png'});
 await exit.click();await expect(page.locator('#arcade-start')).toBeVisible();expect(await run()).toBeNull();await expect(page.locator('.stage06b,.arcade-callout,.interactive-build')).toHaveCount(0);await expect(page.locator('#ui')).not.toHaveClass(/arcade-transition-active/);expect(await page.evaluate(()=>(window as any).__MOPZANIA_LOBBY_QA__().ranking)).toHaveLength(0);
 await page.locator('#arcade-start').click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');const next=await run();expect(next.stage).toBe(0);expect(next.total).toBe(0);expect(next.lives).toBe(3);expect(next.completed).toEqual([]);expect(errors).toEqual([]);
 await page.keyboard.press('p');await page.locator('#pause-home').click();
});
