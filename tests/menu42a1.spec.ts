import{test,expect}from'@playwright/test';
test('A.1 initial reduced motion shows a planted static truck and resumes without repositioning',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await page.goto('./?qa=1');await page.locator('#play').waitFor();const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_MENU_QA__());const a=await read();expect(a.world.reducedMotion).toBe(true);expect(a.world.truck.x).toBeGreaterThan(1600);expect(a.world.truck.x).toBeLessThan(1850);await page.waitForTimeout(600);expect((await read()).world.truck).toEqual(a.world.truck);
 await page.locator('#motion').click();await page.waitForTimeout(500);const b=await read();expect(b.world.reducedMotion).toBe(false);expect(a.world.truck.x-b.world.truck.x).toBeGreaterThan(20);expect(a.world.truck.x-b.world.truck.x).toBeLessThan(60);
});
test('A.1 visible mascot stays prominent, planted and clear of unchanged controls at every requested size',async({page})=>{
 await page.goto('./?qa=1');await page.locator('#play').waitFor();await page.waitForTimeout(1000);
 const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_MENU_QA__());const first=await read();
 for(const size of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720}]){
  await page.setViewportSize(size);await page.waitForTimeout(120);const s=await read(),canvas=(await page.locator('#game canvas').boundingBox())!,button=(await page.locator('#play').boundingBox())!;
  expect(s.world.hormigonVisibleBounds.height/1080).toBeGreaterThan(.35);expect(s.world.hormigonVisibleBounds.height/1080).toBeLessThan(.38);expect(s.world.hormigonVisibleBounds.right*canvas.width/1920+canvas.x).toBeLessThan(button.x);
  expect(s.world.hormigon.scaleX).toBe(first.world.hormigon.scaleX);expect(s.world.hormigon.scaleY).toBe(first.world.hormigon.scaleX);expect(s.world.hormigon.rotation).toBe(0);expect(Math.abs(s.world.hormigonVisibleBounds.bottom-995)).toBeLessThan(1.1);expect(s.world.road.debug).toBe(false);
 }
 await page.locator('#play').hover();await page.waitForTimeout(200);expect((await read()).world.hormigon.animation).toBe('menu42-invite');
});
test('A.1 road starts off-screen, follows the same logical surface on resize and enables diagnostics only by explicit parameter',async({page})=>{
 await page.goto('./?qa=1&menu-road=1');await page.locator('#play').waitFor();const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_MENU_QA__());
 const before=await read();expect(before.world.road.debug).toBe(true);await page.locator('#motion').click();const a=await read();
 for(const size of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720}]){await page.setViewportSize(size);await page.waitForTimeout(100);const b=await read();expect(b.world.truck).toEqual(a.world.truck);expect(b.world.road.point).toEqual(a.world.road.point);}
 await page.locator('#motion').click();await page.waitForTimeout(300);const b=await read();expect(b.world.elapsed).toBeGreaterThan(a.world.elapsed);expect(b.world.truck.rotation).toBe(0);expect(b.world.truck.scaleX).toBe(b.world.truck.scaleY);
});
