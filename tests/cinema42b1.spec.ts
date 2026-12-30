import {test,expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

const manifest=JSON.parse(readFileSync('public/assets/bridge42b1/cinema/manifest.json','utf8'));
const finalPath=manifest.frames.at(-1).path as string;

for(const failure of ['missing','corrupt'] as const)test(`cinematográfica: final ${failure} impide una victoria falsa y permite reintentar`,async({page})=>{
 test.setTimeout(120000);
 const route='**/'+finalPath;
 await page.route(route,r=>failure==='missing'?r.fulfill({status:404,body:'Missing local frame'}):r.fulfill({status:200,contentType:'application/octet-stream',body:Buffer.from('Invalid cinema frame')}));
 await page.goto('./?qa=1&seed=42');await page.locator('#play').click();
 await expect(page.locator('#ui')).toHaveAttribute('data-screen','error');
 await expect(page.locator('#failures')).toContainText(finalPath);
 await expect(page.locator('#ui')).not.toHaveAttribute('data-screen','results');
 await page.unroute(route);await page.locator('#retry').click();await page.locator('#play').click();
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 // Receiving control and finishing background verification are distinct milestones.
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().world.cinema.ready);
 const s=await page.evaluate(()=>window.__MOPZANIA_QA__!()) as any;
 expect(s.world.cinema.ready).toBe(true);expect(s.world.cinema.complete).toBe(false);expect(s.world.cinema.frameIndex).toBe(-1);expect(s.constructionCount).toBe(0);
});
