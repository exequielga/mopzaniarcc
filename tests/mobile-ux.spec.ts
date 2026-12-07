import {test,expect,type Page} from '@playwright/test';
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
async function reachable(page:Page,id:string){const b=page.locator('#'+id);await b.scrollIntoViewIfNeeded();await expect(b).toBeVisible();const r=await b.boundingBox();expect(r).not.toBeNull();expect(r!.height).toBeGreaterThanOrEqual(44);await b.click({trial:true});}
for(const [width,height] of [[320,568],[390,844],[430,932]])test(`mobile UX: portrait menu and missions ${width}x${height}`,async({browser})=>{
 const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});const page=await c.newPage();try{
  await page.goto('./?qa=1');await expect(page.locator('#play')).toBeVisible();await expect(page.locator('.orientation-dialog[open]')).toHaveCount(0);await expect(page.locator('#app')).toHaveClass(/portrait-menu/);
  for(const id of ['play','how-to','choose-work','menu-passport','sound','control-settings','motion','fullscreen'])await reachable(page,id);
  await page.locator('#choose-work').tap();await expect(page.locator('#ui')).toHaveAttribute('data-screen','mission-selection');
  for(const id of ['difficulty-explorador','difficulty-constructor','difficulty-experto','choose-MISSION_BRIDGE','choose-MISSION_AIRPORT','choose-MISSION_ROAD','choose-MISSION_WATER','selection-home'])await reachable(page,id);
  await page.locator('#selection-home').tap();await expect(page.locator('#play')).toBeVisible();await page.locator('#how-to').tap();await expect(page.locator('.learning-dialog')).toBeVisible();await expect(page.locator('.orientation-dialog[open]')).toHaveCount(0);
 }finally{await c.close();}
});
for(const [width,height] of [[667,375],[844,390],[932,430]])test(`mobile UX: maximal FIT and real touch ${width}x${height}`,async({browser})=>{
 test.setTimeout(90000);const c=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});const page=await c.newPage();try{
  await page.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
  await page.goto('./?qa=1');await page.locator('#play').tap();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');
  const canvas=page.locator('#game canvas');await expect.poll(async()=>{const r=await canvas.boundingBox();return Math.abs((r?.height??0)-Math.min(height,width*9/16));}).toBeLessThan(3);
  const r=(await canvas.boundingBox())!;expect(Math.abs(r.width/r.height-16/9)).toBeLessThan(.02);
  const left=page.locator('#touch-left'),right=page.locator('#touch-right');await expect(left).toBeVisible();await expect(right).toBeVisible();const l=(await left.boundingBox())!,rr=(await right.boundingBox())!;expect(l.height).toBeGreaterThanOrEqual(64);expect(rr.height).toBeGreaterThanOrEqual(64);expect(l.x+l.width).toBeLessThan(rr.x);expect(l.y+l.height).toBeLessThanOrEqual(height+1);
  const cdp=await c.newCDPSession(page);const p={x:l.x+l.width/2,y:l.y+l.height/2,id:1};await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[p]});await expect(left).toHaveAttribute('aria-pressed','true');await expect.poll(async()=>(await qa(page)).input.direction).toBe(-1);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});await expect.poll(async()=>(await qa(page)).input.direction).toBe(0);
  await page.locator('#pause-preview').tap();await expect(page.locator('#resume')).toBeVisible();await expect(left).toBeHidden();await page.locator('#resume').tap();await expect(left).toBeVisible();
  await page.setViewportSize({width:height,height:width});await expect(page.locator('.orientation-dialog[open]')).toBeVisible();const paused=await qa(page);expect(paused.state).toBe('paused');await page.setViewportSize({width,height});await page.locator('#orientation-resume').tap();await expect.poll(async()=>(await qa(page)).state).toBe('playing');expect((await qa(page)).score).toBe(paused.score);
 }finally{await c.close();}
});
