import {TEST_BASE_URL,TEST_ORIGIN} from './helpers/test-server.mjs';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {test,expect,type Page} from '@playwright/test';
import {advanceConstruction} from './helpers/construction';
import {writeFile,mkdir} from 'node:fs/promises';
const dir='docs/evidencias/water45/tests';
test.beforeAll(async()=>{await mkdir(dir,{recursive:true});});
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
const choose=async(page:Page,id:string)=>{await page.locator('#choose-work').click();await page.locator('#choose-'+id).click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');};
async function collectRound(page:Page){
 const deadline=Date.now()+70000, controls=new PlayerControls(page),follower=controls.follow();
 try{
 while(Date.now()<deadline){const s=await qa(page);if(s.state==='finished'){await controls.release();expect(s.elapsed).toBe(60000);expect(s.result.complete).toBe(true);return;}
  if(follower.error)throw follower.error;
  await page.waitForTimeout(65);
 }throw Error('La ronda no terminó dentro del límite real');
 }finally{await follower.stop();if(follower.error)throw follower.error;}
}
async function win(page:Page){
 await collectRound(page);const deadline=Date.now()+55000,actions:string[]=[],operations=new Set<string>();
 while(Date.now()<deadline){const s=await qa(page);if(s.world.aircraft?.visible)operations.add(s.world.aircraft.phase);const action=await advanceConstruction(page);if(action)actions.push(action);if(s.missionState==='RESULTS')break;await page.waitForTimeout(50);}
 const s=await qa(page);expect(s.missionState).toBe('RESULTS');expect(s.result.complete).toBe(true);expect(actions).toHaveLength(3);expect(s.world.cinema.complete).toBe(true);expect(s.world.cinema.displayedFrames).toHaveLength(s.missionId==='MISSION_WATER'?60:45);
 if(s.missionId==='MISSION_AIRPORT'){
  expect(s.world.aircraft.complete).toBe(true);expect(s.world.aircraft.drawnFrames).toHaveLength(104);expect(s.world.aircraft.visible).toBe(false);expect(s.world.readyForVictory).toBe(true);
  expect([...operations]).toEqual(['parked','taxi','aligned','accelerating','rotate','lift-off','climb']);
  await expect(page.locator('.result-award')).toHaveAttribute('style',/airport43\/medal.webp/);await expect(page.locator('#victory-heading')).toHaveText('¡MISIÓN COMPLETADA!');
 }
 if(s.missionId==='MISSION_ROAD'){expect(s.world.readyForVictory).toBe(true);expect(s.world.traffic.complete).toBe(true);for(const vehicle of s.world.traffic.vehicles){expect(vehicle.drawnFrames).toHaveLength(12);expect(vehicle.complete).toBe(true);expect(vehicle.visible).toBe(true);expect(vehicle.rotation).toBe(0);expect(vehicle.flipX).toBe(false);}await expect(page.locator('.result-award')).toHaveAttribute('style',/road44\/medal.webp/);await expect(page.locator('#victory-heading')).toHaveText('¡MISIÓN COMPLETADA!');}
 if(s.missionId==='MISSION_WATER'){expect(s.world.readyForVictory).toBe(true);expect(s.world.ceremony.complete).toBe(true);expect(s.world.ceremony.flowStopped).toBe(true);expect(s.world.ceremony.actors.map((a:any)=>a.drawnFrames.length)).toEqual([84,21,12]);expect(new Set(s.world.ceremony.cues.map((c:any)=>c.cue)).size).toBe(6);expect(s.audio.sounds.some((a:any)=>a.key==='sfx-water'&&a.playing)).toBe(false);await expect(page.locator('.result-award')).toHaveAttribute('style',/water45\/medal.webp/);await expect(page.locator('#victory-heading')).toHaveText('¡MISIÓN COMPLETADA!');}
 return{mission:s.missionId,score:s.score,actions,operations:[...operations],world:s.world,textures:s.textureCount,objects:s.sceneObjects,fps:s.fps};
}

test('cuatro obras, teclado y táctil: ocho victorias reales, tres botones, medallas y caché estable',async({browser})=>{
 const context=await browser.newContext({hasTouch:true,viewport:{width:1280,height:720},storageState:{cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]}}),page=await context.newPage();
 test.setTimeout(1200000);const errors:string[]=[],rounds:any[]=[],requests:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));
 await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');await expect(page.locator('#play')).toBeVisible();
 expect(requests.some(p=>p.includes('/airport43/manifest.json')||p.includes('/airport43/flight.json')||p.includes('/airport43/scene-'))).toBe(false);
 expect(requests.some(p=>p.includes('/road44/manifest.json')||p.includes('/road44/traffic.json')||p.includes('/road44/scene-'))).toBe(false);
 expect(requests.some(p=>p.includes('/water45/manifest.json')||p.includes('/water45/ceremony.json')||p.includes('/water45/scene-'))).toBe(false);
 for(const id of ['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER','MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER']){
  await page.locator('#control-settings').click();await page.locator('input[value="'+(rounds.length<4?'keyboard':'touch')+'"]').check();await page.locator('#control-done').click();await choose(page,id);rounds.push({...await win(page),inputMode:(await qa(page)).input.mode});
  console.log(JSON.stringify({round:rounds.length,mission:id,inputMode:rounds.at(-1).inputMode,score:rounds.at(-1).score,actions:rounds.at(-1).actions.length}));
  await expect(page.locator('.victory-guardian')).toHaveCount(rounds.length===4?1:0);
  if(rounds.length===4)await expect(page.locator('.victory-guardian')).toContainText('Guardián de las Obras de Chile');
  if(id==='MISSION_BRIDGE')await expect(page.locator('.award-name')).toHaveText('Constructor de Puentes');
  const grand=page.locator('.grand-victory-dialog');
  await expect(grand).toHaveCount(rounds.length===4?1:0);
  if(rounds.length===4){
   if(await grand.locator('#grand-victory-skip').isVisible())await grand.locator('#grand-victory-skip').click();
   await expect(grand.locator('.gv-award-copy h3')).toHaveText('Guardián de las Obras de Chile');
   await grand.locator('#grand-victory-next').click();await expect(grand).toHaveCount(0);
  }
  await page.locator('#finish-home').click();await expect(page.locator('#play')).toBeVisible();
 }
 for(let i=0;i<4;i++){expect(rounds[i+4].objects).toBe(rounds[i].objects);expect(rounds[i+4].textures).toBe(rounds[i].textures);}
 expect(errors).toEqual([]);
 await mkdir(dir,{recursive:true});await writeFile(dir+'/alternating-wins.json',JSON.stringify({method:'Eight ordinary real-time rounds; read-only snapshots; all three buttons clicked per victory',rounds,errors},null,2));await context.close();
});

for(const autoMission of ['MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'])test(`autoavance ${autoMission}: espera12 segundos, pausa y ninguna medalla prematura`,async({page})=>{
 test.setTimeout(120000);await page.goto('./?qa=1&audit=1&seed=42');await choose(page,autoMission);await collectRound(page);
 const panel=page.locator('.interactive-build');await expect(panel).toBeVisible({timeout:20000});
 const before=await qa(page);await page.keyboard.press('p');const paused=await qa(page);
 // The key can arrive one render after the observation. Only the new waiting
 // counter may advance before input is handled; all presentation fields stay
 // identical. Once paused, the complete diagnostics must freeze without exclusions.
 expect(paused.world.cinema.timing.interactiveWaitMs).toBeGreaterThanOrEqual(before.world.cinema.timing.interactiveWaitMs);
 expect(paused.world.cinema).toEqual({...before.world.cinema,timing:{...before.world.cinema.timing,interactiveWaitMs:paused.world.cinema.timing.interactiveWaitMs}});
 await page.waitForTimeout(1300);expect((await qa(page)).world.cinema).toEqual(paused.world.cinema);await expect(panel).toBeHidden();await page.keyboard.press('p');
 const start=Date.now();await expect(panel).toBeVisible();await expect(panel).toBeHidden({timeout:14000});expect(Date.now()-start).toBeGreaterThan(10500);
 await expect.poll(async()=>(await qa(page)).world.cinema.visualStage).toBeGreaterThan(0);
 const held=await qa(page);expect(held.missionState).toBe('CONSTRUCTION');expect(held.world.readyForVictory).toBe(false);expect((held.world.aircraft??held.world.traffic??held.world.ceremony).active).toBe(false);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain(autoMission.replace('MISSION_','').toLowerCase());
 await page.keyboard.press('p');await expect(page.getByRole('dialog',{name:'Partida en pausa'})).toBeVisible();await page.locator('#pause-home').click();await expect(page.locator('#play')).toBeVisible();
});

for(const failedMission of [{id:'MISSION_AIRPORT',ns:'airport43',badge:'airport'},{id:'MISSION_ROAD',ns:'road44',badge:'road'},{id:'MISSION_WATER',ns:'water45',badge:'water'}])test(`fotograma ausente/corrupto ${failedMission.id}: error local sin medalla`,async({page})=>{
 test.setTimeout(90000);
 for(const mode of ['missing','corrupt']){
  await page.route('**/assets/'+failedMission.ns+'/scene-*.webp',route=>mode==='missing'?route.fulfill({status:404,body:'missing local frame'}):route.fulfill({contentType:'image/webp',body:Buffer.from('corrupt local frame')}));
  await page.goto('./?qa=1&seed=42');await expect(page.locator('#choose-work')).toBeVisible();await page.locator('#choose-work').click();await page.locator('#choose-'+failedMission.id).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','error',{timeout:45000});
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain(failedMission.badge);await page.unroute('**/assets/'+failedMission.ns+'/scene-*.webp');
 }
});

for(const touchMission of ['MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'])test(`táctil ${touchMission}: sin arrastre, flechas, pausa, silencio y pantalla completa`,async({browser})=>{
 test.setTimeout(90000);
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,storageState:{cookies:[],origins:[{origin:TEST_ORIGIN,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]}});const page=await context.newPage();
 try{
  await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');await choose(page,touchMission);
  const start=(await qa(page)).x;const left=page.locator('#touch-left');await expect(left).toBeVisible();
  const box=(await left.boundingBox())!,cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await page.waitForTimeout(450);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const afterLeft=(await qa(page)).x;expect(afterLeft).toBeLessThan(start-100);
  const canvas=(await page.locator('#game canvas').boundingBox())!;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:canvas.x+canvas.width*.4,y:canvas.y+canvas.height*.7}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:canvas.x+canvas.width*.75,y:canvas.y+canvas.height*.7}]});await page.waitForTimeout(400);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const afterDrag=(await qa(page)).x;expect(Math.abs(afterDrag-afterLeft)).toBeLessThan(100);
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(300);await page.keyboard.up('ArrowRight');expect((await qa(page)).x).toBe(afterDrag);
  await page.locator('#pause-preview').click();const held=await qa(page);await page.waitForTimeout(400);expect((await qa(page)).elapsed).toBe(held.elapsed);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#pause-music').click();const music=await page.locator('#pause-music').getAttribute('aria-pressed');await page.locator('#pause-music').click();expect(await page.locator('#pause-music').getAttribute('aria-pressed')).not.toBe(music);
  await page.locator('#pause-effects').click();const effects=await page.locator('#pause-effects').getAttribute('aria-pressed');await page.locator('#pause-effects').click();expect(await page.locator('#pause-effects').getAttribute('aria-pressed')).not.toBe(effects);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.visual.v1')!));expect(saved.sound).toBe(true);expect(saved.musicEnabled).toBe(false);expect(saved.effectsEnabled).toBe(false);
  await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(true);
  await page.screenshot({path:dir+'/'+touchMission+'-touch-fullscreen-pause.png'});await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(false);
  await page.locator('#resume').click();expect((await qa(page)).state).not.toBe('paused');
 }finally{await context.close();}
});

test('agua: movimiento reducido, doble clic real de inauguración, pausa y medalla única tras todos los dibujos',async({page})=>{
 test.setTimeout(160000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.addInitScript(()=>localStorage.setItem('mopzania.visual.v1',JSON.stringify({sound:true,musicEnabled:true,effectsEnabled:true,reducedMotion:true})));
 await page.goto('./?qa=1&audit=1&seed=42');await choose(page,'MISSION_WATER');await page.keyboard.press('p');await page.waitForTimeout(500);await page.keyboard.press('p');await collectRound(page);
 for(let i=0;i<2;i++){await expect(page.locator('.interactive-build')).toBeVisible({timeout:20000});await advanceConstruction(page);}
 await expect(page.locator('.interactive-build')).toBeVisible({timeout:25000});const held=await qa(page);
 expect(held.world.cinema.displayedFrames).toHaveLength(60);expect(held.world.cinema.complete).toBe(true);expect(held.world.ceremony.active).toBe(false);expect(held.world.ceremony.waterStarted).toBe(false);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain('water');
 const button=(await page.locator('.interactive-build button').boundingBox())!;await page.mouse.click(button.x+button.width/2,button.y+button.height/2,{clickCount:2,delay:50});
 await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__().world.ceremony.waterStarted);await page.keyboard.press('p');const paused=await qa(page);await page.waitForTimeout(800);const still=await qa(page);expect(still.world.ceremony).toEqual(paused.world.ceremony);expect(still.audio.paused).toBe(true);expect(still.audio.sounds.every((s:any)=>!s.playing)).toBe(true);await page.keyboard.press('p');
 await expect.poll(async()=>(await qa(page)).missionState,{timeout:30000}).toBe('RESULTS');const s=await qa(page);
 expect(s.world.ceremony.actors.map((a:any)=>a.drawnFrames.length)).toEqual([84,21,12]);expect(s.world.ceremony.drawLog).toHaveLength(117);expect(s.world.ceremony.drawLog.every((f:any,i:number,log:any[])=>f.atMs>=0&&(i===0||f.atMs>=log[i-1].atMs))).toBe(true);expect(s.world.ceremony.cues).toHaveLength(6);expect(s.world.ceremony.flowStopped).toBe(true);expect(s.constructionCount).toBe(1);
 const progress=await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')!));expect(progress.badges.filter((b:string)=>b==='water')).toHaveLength(1);expect(progress.completed.filter((m:string)=>m==='MISSION_WATER')).toHaveLength(1);
 // Observe an actual subsequent drawing instead of sampling one fixed180ms
 // instant, which can land on the same pose again in the repeating result clip.
 const frame=s.world.ceremony.actors[0].frame;await expect.poll(async()=>(await qa(page)).world.ceremony.actors[0].frame,{timeout:2000,intervals:[50,75,100]}).not.toBe(frame);expect((await qa(page)).world.ceremony.cues).toHaveLength(6);expect(errors).toEqual([]);
 await writeFile(dir+'/water-reduced-rapid.json',JSON.stringify({method:'Ordinary60s collection and three real actions; double-click third; reducedMotion; no score/state injection',final:s,progress,errors},null,2));
});

test('agua: atlas final de Hormigón ausente impide comenzar y otorgar medalla',async({page})=>{
 await page.route('**/assets/water45/hero-14.webp',route=>route.fulfill({status:404,body:'missing final hero atlas'}));
 await page.goto('./?qa=1&seed=42');await page.locator('#choose-work').click();await page.locator('#choose-MISSION_WATER').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','error',{timeout:45000});
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain('water');
});
