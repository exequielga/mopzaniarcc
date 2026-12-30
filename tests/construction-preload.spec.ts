import {test, expect} from '@playwright/test';
import {readFileSync} from 'node:fs';

const frames = JSON.parse(readFileSync('public/assets/bridge42b1/cinema/manifest.json','utf8')).frames;
const pending = '**/' + frames[12].path;
const state = () => (window as any).__MOPZANIA_QA__?.();

for(const leave of [false,true])test('P01.02 puede jugar con un fotograma pendiente y '+(leave?'salir':'terminar la precarga'),async({page})=>{
  test.setTimeout(110000);
  let resume!:()=>void;
  const gate=new Promise<void>(resolve=>{resume=resolve});
  const errors:string[]=[];
  page.on('pageerror',error=>errors.push(error.message));
  await page.route(pending,async route=>{await gate;await route.continue().catch(()=>{});});
  await page.goto('./?qa=1&seed=42');
  const request=page.waitForRequest(pending,{timeout:60000});
  try{
    await page.locator('#play').click();await request;
    await page.waitForFunction(()=> (window as any).__MOPZANIA_QA__?.().missionState==='PLAYING',null,{timeout:60000});
    const current=await page.evaluate(state);
    expect(current.world.cinema.ready).toBe(false);
    expect(current.constructionCount).toBe(0);
    if(leave){
      await page.keyboard.press('p');await page.locator('#pause-home').click();
      await expect(page.locator('#choose-work')).toBeVisible();
      resume();
      await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
    }else{
      resume();
      await page.waitForFunction(()=> (window as any).__MOPZANIA_QA__?.().world.cinema.ready);
      const prepared=await page.evaluate(state);
      expect(prepared.world.cinema.verifiedFrames).toBe(45);
      expect(prepared.world.cinema.frameIndex).toBe(-1);
    }
    expect(errors).toEqual([]);
  }finally{resume();}
});
