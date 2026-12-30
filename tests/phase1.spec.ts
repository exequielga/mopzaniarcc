import { test,expect } from '@playwright/test';

for(const viewport of [{width:360,height:640},{width:844,height:390},{width:1280,height:720},{width:1366,height:768},{width:1920,height:1080}]){
  test(`FIT 1920x1080 y menú accesible a ${viewport.width}x${viewport.height}`,async({page})=>{
    await page.setViewportSize(viewport);await page.goto('./');
    await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
    await expect.poll(async()=>{
      const canvas=await page.locator('#game canvas').boundingBox(),overlay=await page.locator('#ui').boundingBox();
      const {width,height}=viewport;
      return !!canvas&&!!overlay&&Math.abs(canvas.width/canvas.height-16/9)<.01&&(height>width?Math.abs(overlay.width-width)<1&&Math.abs(overlay.y-(canvas.y+canvas.height))<1&&Math.abs(overlay.y+overlay.height-height)<1:width<1200||height<650?Math.abs(overlay.width-width)<1&&Math.abs(overlay.height-height)<1:Math.abs(canvas.x-overlay.x)<1&&Math.abs(canvas.y-overlay.y)<1&&Math.abs(canvas.width-overlay.width)<1);
    }).toBe(true);
    await page.getByRole('button',{name:'CÓMO JUGAR',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');
    await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
  });
}
for(const missing of ['assets/environments/common/sky.webp','assets/characters/hormigon/atlas/hormigon-0.webp','data/object-catalog.json','data/gameplay.json','data/animations.json']){
  test(`error y recuperación: ${missing}`,async({page})=>{
    const pattern=`**/mopzania/${missing}`;await page.route(pattern,route=>route.fulfill({status:404,body:'Fixture missing'}));
    const deferred=missing.startsWith('assets/');
    await page.goto('./');
    if(deferred){
      await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
      await page.locator('#play').click();
    }
    await expect(page.locator('#ui')).toHaveAttribute('data-screen','error');await expect(page.locator('#failures')).toContainText(missing);
    await page.unroute(pattern);await page.getByRole('button',{name:/Reintentar carga/}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
    if(deferred){
      await page.locator('#play').click();
      await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
    }
  });
}
test('configuración inválida muestra error, no inicia el motor',async({page})=>{
  await page.route('**/data/gameplay.json',route=>route.fulfill({json:{duration:-1}}));await page.goto('./');await expect(page.locator('#ui')).toHaveAttribute('data-screen','error');
});
