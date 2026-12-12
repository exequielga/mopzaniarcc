import {chromium} from '@playwright/test';
import {writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
import {PlayerControls} from './player-controls.mjs';

// Development and preview URL integration. Full victories are checked by the
// production acceptance driver; this uses real input, pause and abandonment.
const browser=await chromium.launch({channel:'chrome',headless:true}),results=[];
try{
 for(const [base,touch] of [['http://127.0.0.1:5175/',false],['http://127.0.0.1:5176/',true]]){
  const context=await browser.newContext({viewport:{width:1280,height:720},hasTouch:touch}),page=await context.newPage(),errors=[];
  page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
  const observe=()=>page.evaluate(()=>({game:window.__MOPZANIA_QA__?.(),run:window.__MOPZANIA_RUN_QA__?.(),lobby:window.__MOPZANIA_LOBBY_QA__?.()}));
  await page.goto(base+'?qa=1');await page.locator('#mopzania-mode').waitFor();
  if(touch){await page.locator('#control-settings').click();await page.locator('input[value="touch"]').check();await page.locator('#control-done').click();}
  await page.locator('#mopzania-mode').click();const started=Date.now();await page.locator('#arcade-start').click();
  await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
  const first=await observe(),loadToPlayingMs=Date.now()-started;assert.equal(first.run.stage,0);assert.equal(first.run.lives,3);assert.equal(first.run.total,0);assert.equal(first.game.input.mode,touch?'TOUCH':'KEYBOARD');
  const control=new PlayerControls(page);await control.steer(first.game,1710);await page.waitForTimeout(350);await control.release();const moved=await observe();assert(moved.game.x>first.game.x+100);
  await page.screenshot({path:`docs/evidencias/06a/${touch?'preview':'development'}-hud.png`});
  await page.keyboard.press('p');await page.getByRole('dialog',{name:'Partida en pausa'}).waitFor();const paused=await observe();await page.waitForTimeout(500);assert.deepEqual((await observe()).run,paused.run);
  await page.locator('#pause-home').click();await page.locator('#arcade-start').waitFor();assert.equal((await observe()).run,null);assert.equal((await observe()).lobby.ranking.length,0);
  await page.locator('#arcade-home').click();await page.locator('#play').waitFor();assert.equal(await page.evaluate(()=>localStorage.getItem('mopzania.progress.qa.v2')),null);assert.deepEqual(errors,[]);
  results.push({base,input:touch?'TOUCH':'KEYBOARD',loadToPlayingMs,movedPixels:moved.game.x-first.game.x,pauseFrozen:true,abandonedWithoutRanking:true,traditionalMenuRestored:true,errors});await context.close();
 }
 await writeFile('docs/evidencias/06a/environments.json',JSON.stringify({method:'Actual development and preview servers, ordinary keyboard/CDP touch input, read-only snapshots, real pause and clean abandonment. No clock, score or state injection.',results},null,2));console.log(JSON.stringify(results));
}finally{await browser.close();}
