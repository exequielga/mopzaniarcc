import {test,expect} from '@playwright/test';
for(const site of ['BRIDGE','ROAD','AIRPORT'])test(`05-I.8 inspection ${site}: calibrated operation, pause and no progression`,async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto(`./?dev=visual&mission=MISSION_${site}&calibration=1`);await expect(page.locator('#calibration-play')).toBeVisible();
 const progress=await page.evaluate(()=>localStorage.getItem('mopzania.progress.v2'));
 const read=()=>page.evaluate(()=>(window as any).__MOPZANIA_CALIBRATION_QA__());await page.locator('#calibration-play').click();
 await expect.poll(async()=>(await read()).world.ceremony.phase,{timeout:30000}).toBe('functioning');
 await page.locator('#pause-preview').click();const paused=(await read()).world;await page.waitForTimeout(400);expect((await read()).world).toEqual(paused);await page.locator('#pause-preview').click();
 await expect.poll(async()=>(await read()).world.readyForVictory,{timeout:45000}).toBe(true);const w=(await read()).world;
 if(site==='BRIDGE'){expect(w.crossing.vehicle).toBe('dump-truck');expect(w.crossing.drawnFrames).toHaveLength(64);expect(w.crossing.visible).toBe(false);expect(w.worksite.workerC.clip).not.toBe('walk-left');}
 if(site==='ROAD'){expect(w.traffic.vehicles.map((v:any)=>v.drawnFrames.length)).toEqual([12,12]);for(const v of w.traffic.vehicles){expect(v.scaleX).toBe(v.scaleY);expect(v.rotation).toBe(0);expect(v.visible).toBe(true);}}
 if(site==='AIRPORT'){expect(w.aircraft.drawnFrames).toHaveLength(104);expect(w.aircraft.calibration).toBe('06-B');expect(w.aircraft.flipX).toBe(false);expect(w.aircraft.rotation).toBe(0);expect(w.aircraft.visible).toBe(false);expect(w.aircraft.visibleBounds[0]).toBeGreaterThan(1920);}
 expect(await page.evaluate(()=>localStorage.getItem('mopzania.progress.v2'))).toBe(progress);expect(await page.locator('.mission-results').count()).toBe(0);
 await page.locator('#home').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');expect(await page.evaluate(()=>'__MOPZANIA_CALIBRATION_QA__' in window)).toBe(false);expect(errors).toEqual([]);
});
