import {PlayerControls} from '../scripts/player-controls.mjs';
import {test,expect} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/bridge-4-2b-1/evidence/block-a';
test.use({storageState:{cookies:[],origins:[]}});
test('first play teaches the same objects and uses actual controls and capture in practice',async({page})=>{
 test.setTimeout(65000);await mkdir(dir,{recursive:true});const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('./?qa=1&seed=42');await page.locator('#play').click();const tutorial=page.locator('.learning-dialog');await expect(tutorial).toHaveAttribute('data-step','1');await expect(page.locator('#ui')).not.toHaveAttribute('data-screen','game');await page.screenshot({path:`${dir}/tutorial-1.png`});
 await page.locator('#tutorial-next').click();await expect(tutorial).toHaveAttribute('data-step','2');const sources=await tutorial.locator('.tutorial-requirements img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));expect(new Set(sources).size).toBe(4);
 for(const size of [{width:1280,height:720},{width:1920,height:1080},{width:844,height:390}]){await page.setViewportSize(size);await expect.poll(async()=>{const b=(await tutorial.boundingBox())!;return b.x>=0&&b.y>=0&&b.x+b.width<=size.width&&b.y+b.height<=size.height;}).toBe(true);}
 await page.setViewportSize({width:1280,height:720});await page.screenshot({path:`${dir}/tutorial-2.png`});
 await page.locator('#tutorial-next').click();const canvas=page.locator('.tutorial-practice canvas');await expect(canvas).toHaveAttribute('data-stage','collect');const box=(await canvas.boundingBox())!;
 const controls=new PlayerControls(page);const move=async(target:number)=>controls.steer({x:Number(await canvas.getAttribute('data-x')),velocity:Number(await canvas.getAttribute('data-velocity'))},target);
 const start=Date.now();
 while(Date.now()-start<18000){const stage=await canvas.getAttribute('data-stage');if(stage==='complete')break;if(stage==='collect'){const item=Number(await canvas.getAttribute('data-item-x')),x=Number(await canvas.getAttribute('data-x')),basket=Number(await canvas.getAttribute('data-basket-x'));await move(item-(basket-x));}else if(stage==='avoid'){const item=Number(await canvas.getAttribute('data-item-x'));await move(item<960?item+330:item-330);}await page.waitForTimeout(45);}
 await controls.release();await expect(canvas).toHaveAttribute('data-stage','complete');await expect(page.locator('#practice-status')).toContainText('Recoge ✓');await page.screenshot({path:`${dir}/practice-complete.png`});await page.locator('#tutorial-next').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
 const hud=await page.locator('.requirement-hud img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));expect(hud).toEqual(sources);
 await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');await page.keyboard.down('ArrowRight');await page.waitForTimeout(400);await page.keyboard.up('ArrowRight');const moved=await page.evaluate(()=>(window as any).__MOPZANIA_QA__());expect(moved.x).toBeGreaterThan(1100);await page.screenshot({path:`${dir}/game-canonical-icons.png`});expect(errors).toEqual([]);await writeFile(`${dir}/first-use.json`,JSON.stringify({sources,hud,practiceComplete:true,practiceWallMs:Date.now()-start,movedX:moved.x,errors},null,2));
 await page.locator('#pause-preview').click();await page.locator('#pause-home').click();await page.locator('#play').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');await expect(tutorial).toHaveCount(0);
});
test('skip starts the game, Escape returns to menu, and manual instructions remain accessible',async({page})=>{
 await page.goto('./');await page.locator('#play').click();await expect(page.locator('.learning-dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.locator('#how-to').click();await expect(page.locator('.learning-dialog')).toBeVisible();await page.locator('#understood').click();await page.locator('#play').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
});
