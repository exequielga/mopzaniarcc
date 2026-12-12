import {test,expect} from '@playwright/test';
const completed=['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'];
const progress={version:2,record:6500,bestCombo:18,completed,badges:['bridge','airport','road','water','guardian'],records:{}};
test('03: colección completa permite repetir el recorrido sin otorgar premios nuevos',async({page})=>{
 await page.addInitScript(p=>{localStorage.setItem('mopzania.progress.qa.v2',JSON.stringify(p));localStorage.setItem('mopzania.visual.v1',JSON.stringify({sound:false,reducedMotion:false}));},progress);
 await page.goto('./?qa=1');await page.locator('#menu-passport').click();await page.locator('[data-medal-page="guardian"]').click();await page.locator('#passport-grand-replay').click();
 const dialog=page.locator('.grand-victory-dialog');await expect(dialog).toBeVisible();await dialog.locator('#grand-victory-pause').click();await expect(dialog).toHaveAttribute('data-chapter','0');
 for(let i=1;i<=4;i++){await dialog.locator('#grand-victory-next').click();await expect(dialog).toHaveAttribute('data-chapter',String(i));}
 await expect(dialog.locator('.gv-gallery figure')).toHaveCount(4);await expect(dialog.locator('.gv-award-copy h3')).toHaveText('Guardián de las Obras de Chile');await expect(dialog.locator('.gv-hero')).toHaveAttribute('data-frame','11',{timeout:15000});
 await dialog.locator('#grand-victory-next').click();await expect(dialog).toHaveCount(0);await expect(page.locator('.passport-dialog')).toBeVisible();
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')!))).toEqual(progress);
});
test('03: movimiento reducido muestra el final sin reproducción automática',async({page})=>{
 await page.addInitScript(p=>{localStorage.setItem('mopzania.progress.qa.v2',JSON.stringify(p));localStorage.setItem('mopzania.visual.v1',JSON.stringify({sound:false,reducedMotion:true}));},progress);
 await page.setViewportSize({width:667,height:375});await page.goto('./?qa=1');await page.locator('#menu-passport').click();await page.locator('[data-medal-page="guardian"]').click();await page.locator('#passport-grand-replay').click();
 const dialog=page.locator('.grand-victory-dialog');await expect(dialog).toHaveAttribute('data-chapter','4');await expect(dialog.locator('.gv-hero')).toHaveAttribute('data-frame','11',{timeout:15000});
 expect(await dialog.evaluate(el=>el.scrollWidth<=el.clientWidth+2)).toBe(true);await page.keyboard.press('Escape');await expect(dialog).toHaveCount(0);await expect(page.locator('.passport-dialog')).toBeVisible();
});
test('03: una colección incompleta no permite repetir la gran victoria',async({page})=>{
 await page.addInitScript(p=>localStorage.setItem('mopzania.progress.qa.v2',JSON.stringify(p)),{...progress,completed:completed.slice(0,3),badges:['bridge','airport','road']});await page.goto('./?qa=1');await page.locator('#menu-passport').click();await expect(page.locator('#passport-grand-replay')).toHaveCount(0);await expect(page.locator('.grand-victory-dialog')).toHaveCount(0);
});
