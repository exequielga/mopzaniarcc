import {test,expect,type Page} from '@playwright/test';
import {execFile} from 'node:child_process';
import {promisify} from 'node:util';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {PlayerControls} from '../scripts/player-controls.mjs';
const exec=promisify(execFile),root='docs/evidencias/06b/e2e';
const observe=(page:Page)=>page.evaluate(()=>({game:(window as any).__MOPZANIA_QA__?.(),run:(window as any).__MOPZANIA_RUN_QA__?.(),lobby:(window as any).__MOPZANIA_LOBBY_QA__?.(),screen:document.querySelector<HTMLElement>('#ui')!.dataset.screen}));
async function launch(page:Page){await page.goto('./?qa=1&audit=1&seed=42');await page.locator('#mopzania-mode').click();await page.locator('#arcade-start').click();await expect.poll(async()=>(await observe(page)).run?.state,{timeout:45000}).toBe('collecting');}
test.beforeAll(()=>mkdir(root,{recursive:true}));
for(const touch of [false,true])test(`06-A four real stages,12 buttons, independent progress and grand victory · ${touch?'touch':'keyboard'}`,async()=>{
 test.setTimeout(480000);const out=`${root}/${touch?'touch':'keyboard'}`;
 const result=await exec(process.execPath,['scripts/check-arcade06a.mjs','--base=http://127.0.0.1:4173/mopzania/','--out='+out,'--record',...(touch?['--touch','--transition-checks']:['--exhibition','--reduced'])],{timeout:450000,maxBuffer:1000000,windowsHide:true});console.log(result.stdout);
 const r=JSON.parse(await readFile(out+'/validation.json','utf8'));expect(r.passed).toBe(true);expect(r.actions.map((a:string[])=>a.length)).toEqual([3,3,3,3]);expect(r.final.completed.map((s:any)=>s.missionId)).toEqual(['MISSION_BRIDGE','MISSION_ROAD','MISSION_WATER','MISSION_AIRPORT']);expect(r.final.grandPresented).toBe(true);expect(r.errors).toEqual([]);
 expect(r.stages[0].world.crossing.drawnFrames).toHaveLength(64);expect(r.stages[1].world.traffic.vehicles.map((v:any)=>v.drawnFrames.length)).toEqual([12,12]);expect(r.stages[2].world.ceremony.actors.map((a:any)=>a.drawnFrames.length)).toEqual([84,21,12]);expect(r.stages[3].world.aircraft.drawnFrames).toHaveLength(104);
 for(const s of r.stages){expect(s.run.stageActiveMs).toBeLessThan(45000);expect(s.run.stageScore).toBe(s.score);}
 expect(r.grandPresentation).toEqual(touch?{chapters:[0,1,2,3,4],heroFrames:Array.from({length:12},(_,i)=>i)}:{chapters:[4],heroFrames:[11]});
 if(touch){expect(r.transitionReviews).toHaveLength(4);for(const check of r.transitionReviews){expect(check.pause&&check.focus&&check.orientation).toBe(true);expect(check.camera.width).toBe(1920);expect(check.resultsPresented).toBe(false);}}
});
test('06-A three actual bad catches stop captures immediately and persist one ranking result',async({page})=>{
 test.setTimeout(110000);await launch(page);const controls=new PlayerControls(page),lives=new Set<number>();let last:any;
 const deadline=Date.now()+55000;
 while(Date.now()<deadline){const {game:s,run:r,screen}=await observe(page);if(r)lives.add(r.lives);last=r;
  if(screen==='mopzania'&&r?.state==='lost')break;
  if(s?.state==='playing'){
   const bad=s.items.filter((i:any)=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a:any,b:any)=>a.arrivalAt-b.arrivalAt)[0];
   if(bad)await controls.steer(s,bad.x-(s.basket.x-s.x));else await controls.hold(0,s.input.mode);
  }else await controls.release();
  await page.waitForTimeout(45);
 }
 await controls.release();expect([...lives]).toEqual([3,2,1,0]);expect(last.reason).toBe('lives');expect(last.completed).toHaveLength(0);expect(last.stageActiveMs).toBeLessThan(45000);await expect(page.locator('#arcade-end-reason')).toHaveText('¡Te quedaste sin vidas!');await expect(page.locator('.grand-victory-dialog')).toHaveCount(0);
 const frozen=(await observe(page)).run;await page.waitForTimeout(650);expect((await observe(page)).run).toEqual(frozen);await page.screenshot({path:root+'/game-over.png'});
 const board=(await observe(page)).lobby.ranking;expect(board.filter((e:any)=>e.id===last.id)).toHaveLength(1);await page.locator('#arcade-alias').fill('<img>ANA');await page.locator('#arcade-alias-form button').click();await page.locator('#arcade-ranking').click();await expect(page.locator('.arcade-ranking-dialog img')).toHaveCount(0);await expect(page.locator('.arcade-ranking-dialog')).toContainText('imgANA');await page.locator('.arcade-ranking-dialog button').click();
 await page.reload();await page.locator('#mopzania-mode').click();await page.locator('#arcade-ranking').click();await expect(page.locator('.arcade-ranking-dialog')).toContainText('imgANA');
});
test('06-A timeout with unmet requirements cannot build or award traditional medals',async({page})=>{
 test.setTimeout(100000);await launch(page);const controls=new PlayerControls(page);const until=Date.now()+55000;
 while(Date.now()<until){const {game:s,run:r,screen}=await observe(page);if(screen==='mopzania'&&r?.state==='lost')break;
  if(s?.state==='playing'){
   const imminent=s.items.filter((i:any)=>i.y+42<s.basket.y-3).sort((a:any,b:any)=>a.arrivalAt-b.arrivalAt)[0];
   if(imminent){const lane=imminent.x<960?1650:270;await controls.steer(s,lane-(s.basket.x-s.x));}
  }else await controls.release();await page.waitForTimeout(50);
 }
 await controls.release();const r=(await observe(page)).run;expect(r.state).toBe('lost');expect(r.reason).toBe('timeout');expect(r.completed).toHaveLength(0);expect(r.stageActiveMs).toBe(45000);await expect(page.locator('.interactive-build')).toHaveCount(0);expect(await page.evaluate(()=>localStorage.getItem('mopzania.progress.qa.v2'))).toBeNull();
});
test('06-A exhibition attract, explicit wake, inactivity warning and a clean next visitor',async({page})=>{
 test.setTimeout(120000);await page.goto('./?qa=1');await page.locator('#settings-open').click();await page.locator('#exhibition-open').click();await page.locator('[name="enabled"]').check();await page.locator('[name="menuSeconds"]').fill('10');await page.locator('[name="idleSeconds"]').fill('15');await page.locator('[name="resultsSeconds"]').fill('10');await page.locator('#organizer-save').click();await page.locator('#mopzania-mode').click();
 await expect.poll(async()=>(await observe(page)).lobby?.attracting,{timeout:18000}).toBe(true);expect((await observe(page)).lobby.ranking).toHaveLength(0);await page.screenshot({path:root+'/attract.png'});
 await page.keyboard.press('Enter');await expect.poll(async()=>(await observe(page)).run?.state,{timeout:45000}).toBe('collecting');await expect(page.locator('#arcade-idle-warning')).toBeVisible({timeout:15000});await expect.poll(async()=>(await observe(page)).screen,{timeout:7000}).toBe('mopzania');expect((await observe(page)).run).toBeNull();expect((await observe(page)).lobby.ranking).toHaveLength(0);
 await page.locator('#arcade-start').click();await expect.poll(async()=>(await observe(page)).run?.state,{timeout:45000}).toBe('collecting');const next=(await observe(page)).run;expect(next.lives).toBe(3);expect(next.total).toBe(0);expect(next.stage).toBe(0);
 await page.keyboard.press('p');const paused=(await observe(page)).run;await page.waitForTimeout(16000);expect((await observe(page)).run).toEqual(paused);await expect(page.getByRole('dialog',{name:'Partida en pausa'})).toBeVisible();await page.locator('#pause-home').click();await expect(page.locator('#arcade-start')).toBeVisible();
});
test('06-A organizer reset requires confirmation and leaves traditional settings untouched',async({page})=>{
 await page.goto('./?qa=1');const original=await page.evaluate(()=>({controls:localStorage.getItem('mopzania.controls.v1'),visual:localStorage.getItem('mopzania.visual.v1')}));await page.locator('#settings-open').click();await page.locator('#exhibition-open').click();await page.locator('[name="musicVolume"]').focus();await page.keyboard.press('Home');await page.keyboard.press('ArrowRight');await page.keyboard.press('ArrowRight');await page.locator('[name="controls"]').selectOption('keyboard');
 page.once('dialog',d=>d.dismiss());await page.locator('#ranking-erase').click();await expect(page.locator('#organizer-status')).toBeEmpty();page.once('dialog',d=>d.accept());await page.locator('#ranking-erase').click();await expect(page.locator('#organizer-status')).toHaveText('Ranking local borrado.');await page.locator('#organizer-save').click();expect(await page.evaluate(()=>({controls:localStorage.getItem('mopzania.controls.v1'),visual:localStorage.getItem('mopzania.visual.v1')}))).toEqual(original);
});
test('06-A corrupt local ranking remains playable and shows a temporary board',async({page})=>{
 await page.addInitScript(()=>localStorage.setItem('mopzania.arcade.qa.v1','{invalid'));await page.goto('./?qa=1');await page.locator('#mopzania-mode').click();await expect(page.locator('.arcade-ranking')).toContainText('Ranking temporal');await page.locator('#arcade-start').click();await expect.poll(async()=>(await observe(page)).run?.lives,{timeout:45000}).toBe(3);
});
test('06-A attract plays the complete canonical bridge film and crossing; wake during next load creates no record',async({page})=>{
 test.setTimeout(140000);await page.route('**/assets/road44/manifest.json',async route=>{await new Promise(done=>setTimeout(done,5000));await route.continue().catch(()=>{});});
 await page.goto('./?qa=1');await page.locator('#settings-open').click();await page.locator('#exhibition-open').click();await page.locator('[name="enabled"]').check();await page.locator('[name="menuSeconds"]').fill('10');await page.locator('#organizer-save').click();await page.locator('#mopzania-mode').click();
 await expect.poll(()=>page.evaluate(()=>(window as any).__MOPZANIA_ATTRACT_QA__?.().missionId),{timeout:40000}).toBe('MISSION_BRIDGE');
 await expect.poll(()=>page.evaluate(()=>(window as any).__MOPZANIA_ATTRACT_QA__?.().world.readyForVictory),{timeout:60000}).toBe(true);
 const demo=await page.evaluate(()=>(window as any).__MOPZANIA_ATTRACT_QA__());expect(demo.world.cinema.displayedFrames).toHaveLength(45);expect(demo.world.crossing.drawnFrames).toHaveLength(64);expect(await page.evaluate(()=>(window as any).__MOPZANIA_RUN_QA__?.()??null)).toBeNull();await page.screenshot({path:root+'/attract-cinema.png'});
 await expect(page.locator('#ui')).toHaveAttribute('data-screen','loading-mission',{timeout:12000});await page.keyboard.press('Space');await expect(page.locator('#arcade-start')).toBeVisible();await page.waitForTimeout(5500);await expect(page.locator('#ui')).toHaveAttribute('data-screen','mopzania');expect((await observe(page)).lobby.ranking).toHaveLength(0);expect((await observe(page)).run).toBeNull();await writeFile(root+'/attract-cinema.json',JSON.stringify({method:'Real-time showcase playback,45 construction frames and64 truck poses acknowledged. No active run or scoring. Ordinary Space input returns during delayed next-mission load; no late scene transition.',demo},null,2));
});
test('06-A five consecutive visitors, stable listeners/textures and automatic result return',async({page})=>{
 test.setTimeout(420000);await page.goto('./?qa=1&audit=1');await page.locator('#settings-open').click();await page.locator('#exhibition-open').click();await page.locator('[name="enabled"]').check();await page.locator('[name="resultsSeconds"]').fill('10');await page.locator('#organizer-save').click();await page.locator('#mopzania-mode').click();
 const control=new PlayerControls(page),cdp=await page.context().newCDPSession(page),runs:any[]=[],ids=new Set<string>();
 for(let i=0;i<5;i++){
  await page.locator(i?'#arcade-retry':'#arcade-start').click();await expect.poll(async()=>(await observe(page)).run?.state,{timeout:45000}).toBe('collecting');const initial=(await observe(page)).run;expect(initial.stage).toBe(0);expect(initial.lives).toBe(3);expect(initial.total).toBe(0);expect(ids.has(initial.id)).toBe(false);ids.add(initial.id);
  const until=Date.now()+55000;
  while(Date.now()<until){const {game:s,run:r,screen}=await observe(page);if(screen==='mopzania'&&r?.state==='lost')break;
   if(s?.state==='playing'){const bad=s.items.filter((x:any)=>['banana','calcetin','lata','pez'].includes(x.kind)&&x.y+42<s.basket.y-3).sort((a:any,b:any)=>a.arrivalAt-b.arrivalAt)[0];if(bad)await control.steer(s,bad.x-(s.basket.x-s.x));else await control.hold(0,s.input.mode);}else await control.release();await page.waitForTimeout(45);
  }
  await control.release();const result=await observe(page);expect(result.run?.reason).toBe('lives');expect(result.run.lives).toBe(0);expect(result.lobby.ranking.filter((r:any)=>r.id===initial.id)).toHaveLength(1);
  await cdp.send('HeapProfiler.collectGarbage');const heap=await cdp.send('Runtime.getHeapUsage'),doc=await cdp.send('Runtime.evaluate',{expression:'document'}),listeners=await cdp.send('DOMDebugger.getEventListeners',{objectId:doc.result.objectId!});
  runs.push({id:initial.id,score:result.run.total,activeMs:result.run.activeMs,textures:result.lobby.textures,heapUsed:heap.usedSize,documentListeners:listeners.listeners.map(l=>l.type).sort(),fps:result.lobby.fps});
  if(i){expect(runs[i].textures).toBe(runs[0].textures);expect(runs[i].documentListeners).toEqual(runs[0].documentListeners);}
 }
 expect(runs.at(-1).heapUsed-runs[0].heapUsed).toBeLessThan(64*1024*1024);await expect(page.locator('#arcade-start')).toBeVisible({timeout:15000});expect((await observe(page)).run).toBeNull();await writeFile(root+'/endurance.json',JSON.stringify({method:'Five actual three-hit defeats in one browser context. Ordinary controls. Heap measured after explicit browser garbage collection only in results; no game clock/state changes. Not an all-day hardware certification.',runs},null,2));
});
