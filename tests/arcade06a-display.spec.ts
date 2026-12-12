import {test,expect} from '@playwright/test';
for(const [width,height]of [[1920,1080],[1280,720],[844,390],[667,280],[390,844],[320,568]])test(`06-A accessible menu and challenge entry ${width}x${height}`,async({page})=>{
 await page.setViewportSize({width:width!,height:height!});await page.goto('./?qa=1');
 for(const id of ['play','mopzania-mode','how-to','choose-work','menu-passport','settings-open']){
  await expect(page.locator('#'+id)).toBeVisible();const b=(await page.locator('#'+id).boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(-1);expect(b.y).toBeGreaterThanOrEqual(-1);expect(b.x+b.width).toBeLessThanOrEqual(width!+1);expect(b.y+b.height).toBeLessThanOrEqual(height!+1);
 }
 await page.locator('#mopzania-mode').click();await expect(page.locator('#arcade-start')).toBeVisible();await expect(page.locator('.arcade-works figure')).toHaveCount(4);
 for(const id of ['arcade-start','arcade-home','arcade-organizer','arcade-fullscreen','arcade-sound']){const b=(await page.locator('#'+id).boundingBox())!;expect(b.x).toBeGreaterThanOrEqual(-1);expect(b.x+b.width).toBeLessThanOrEqual(width!+1);expect(b.y).toBeGreaterThanOrEqual(-1);expect(b.y+b.height).toBeLessThanOrEqual(height!+1);}
 await page.screenshot({path:`docs/evidencias/06a/lobby-${width}x${height}.png`});
});
test('06-A load failure returns to a clean challenge without a ranking entry',async({page})=>{
 await page.route('**/assets/bridge42b1/cinema/frame-044-*.webp',r=>r.fulfill({status:404,body:'missing final scene'}));await page.goto('./?qa=1');await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','error',{timeout:45000});await page.locator('#arcade-error-home').click();await expect(page.locator('#arcade-start')).toBeVisible();expect(await page.evaluate(()=>(window as any).__MOPZANIA_LOBBY_QA__().ranking)).toHaveLength(0);expect(await page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__())).toBeNull();
});
test('06-A portrait rotation pauses the new mode and resumes the same session',async({page})=>{
 test.setTimeout(70000);await page.setViewportSize({width:844,height:390});await page.goto('./?qa=1');await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();await expect.poll(()=>page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__?.().state),{timeout:45000}).toBe('collecting');await page.setViewportSize({width:390,height:844});await expect(page.locator('.orientation-dialog')).toBeVisible();const r=await page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__());await page.waitForTimeout(900);expect(await page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__())).toEqual(r);await page.setViewportSize({width:844,height:390});await page.locator('#orientation-resume').click();await expect(page.locator('.orientation-dialog')).not.toBeVisible();expect(await page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__().id)).toBe(r.id);
});
