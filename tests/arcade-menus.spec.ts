import {test,expect,type Page} from '@playwright/test';
const progress={version:2,record:6500,bestCombo:15,completed:['MISSION_BRIDGE','MISSION_AIRPORT'],badges:['bridge','airport','explorer','combo'],records:{'MISSION_BRIDGE.constructor':6500}};
async function inside(page:Page,selector:string){
 const el=page.locator(selector);await expect(el).toBeVisible();
 const r=await el.evaluate(e=>{const b=e.getBoundingClientRect(),hit=document.elementFromPoint(b.x+b.width/2,b.y+b.height/2);return{x:b.x,y:b.y,right:b.right,bottom:b.bottom,h:b.height,w:b.width,viewportW:visualViewport?.width??innerWidth,viewportH:visualViewport?.height??innerHeight,hit:hit===e||e.contains(hit)};});
 expect(r.x,selector).toBeGreaterThanOrEqual(-1);expect(r.y,selector).toBeGreaterThanOrEqual(-1);expect(r.right,selector).toBeLessThanOrEqual(r.viewportW+1);expect(r.bottom,selector).toBeLessThanOrEqual(r.viewportH+1);expect(r.hit,selector).toBe(true);expect(r.h,selector).toBeGreaterThanOrEqual(43);
}
for(const [width,height] of [[667,280],[844,300],[932,390],[1311,519]])test(`05-D.3: portada, medallas reales y pasaporte ${width}x${height}`,async({browser})=>{
 test.setTimeout(90000);const context=await browser.newContext({viewport:{width,height},hasTouch:true,isMobile:true});const page=await context.newPage();
 try{
  await page.addInitScript(value=>{localStorage.setItem('mopzania.progress.qa.v2',JSON.stringify(value));localStorage.setItem('mopzania.tutorial.v2','seen');},progress);
  await page.goto('./?qa=1');await expect(page.locator('#play')).toBeVisible();await expect(page.locator('html')).toHaveAttribute('data-mopzania-build','05-D.3-r2');
  await expect.poll(()=>page.locator('.cover-action-art').evaluateAll(nodes=>nodes.length===3&&nodes.every(node=>node instanceof HTMLImageElement&&node.complete&&node.naturalWidth>0))).toBe(true);
  await expect.poll(()=>page.locator('#menu-passport .medal-image-source').evaluateAll(nodes=>nodes.length===9&&nodes.every(node=>node instanceof HTMLImageElement&&node.complete&&node.naturalWidth>0))).toBe(true);
  await expect(page.locator('#menu-passport [data-medal]')).toHaveCount(9);await expect(page.locator('#menu-passport [data-earned="true"]')).toHaveCount(4);await expect(page.locator('.medal-count')).toHaveText('4/9');
  await expect(page.locator('#menu-passport [data-medal="bridge"]')).toHaveAttribute('data-earned','true');await expect(page.locator('#menu-passport [data-medal="water"]')).toHaveAttribute('data-earned','false');
  for(const id of ['play','how-to','choose-work','menu-passport','sound','control-settings','motion','fullscreen','settings-open','menu-credits'])await inside(page,'#'+id);
  // The excavator's logical origin and workers' area must remain outside the central UI.
  const free=await page.evaluate(()=>{const c=document.querySelector('#game canvas')!.getBoundingClientRect(),hub=document.querySelector('.adventure-hub')!.getBoundingClientRect();return hub.right<=c.left+c.width*1200/1920;});expect(free).toBe(true);
  await page.locator('#menu-passport').tap();const dialog=page.locator('.arcade-passport');await expect(dialog).toBeVisible();await expect(dialog.locator('.passport-work.is-earned')).toHaveCount(2);await expect.poll(()=>dialog.locator('.medal-image-source').evaluateAll(nodes=>nodes.length===9&&nodes.every(node=>node instanceof HTMLImageElement&&node.complete&&node.naturalWidth>0))).toBe(true);
  for(const id of ['BRIDGE','AIRPORT','ROAD','WATER'])await inside(page,`[data-play="MISSION_${id}"]`);
  await inside(page,'#passport-close');await page.locator('[data-medal-page="extras"]').tap();await expect(dialog.locator('.passport-extras')).toBeVisible();await expect(dialog.locator('.passport-extra.is-earned')).toHaveCount(2);
  await page.locator('[data-medal-page="guardian"]').tap();await expect(dialog.locator('.passport-guardian')).toBeVisible();await expect(dialog.locator('.passport-guardian')).toHaveClass(/is-pending/);await page.locator('#passport-close').tap();
  await page.locator('#choose-work').tap();await expect(page.locator('.work-medal-token')).toHaveCount(4);await expect.poll(()=>page.locator('.work-medal-token .medal-image-source').evaluateAll(nodes=>nodes.length===4&&nodes.every(node=>node instanceof HTMLImageElement&&node.complete&&node.naturalWidth>0))).toBe(true);await expect(page.locator('.work-medal-token [data-earned="true"]')).toHaveCount(2);await inside(page,'#selection-home');await page.locator('#selection-home').tap();
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')!))).toEqual(progress);
 }finally{await context.close();}
});
