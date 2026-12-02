import {test,expect,type Page} from '@playwright/test';
import {advanceConstruction} from './helpers/construction';
import {writeFile,mkdir} from 'node:fs/promises';
const dir='docs/evidencias/airport43/tests';
test.beforeAll(async()=>{await mkdir(dir,{recursive:true});});
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
const choose=async(page:Page,id:string)=>{await page.locator('#choose-work').click();await page.locator('#choose-'+id).click();await page.waitForFunction(()=>(window as any).__MOPZANIA_QA__?.().missionState==='PLAYING');};
async function collectRound(page:Page){
 const deadline=Date.now()+70000;
 while(Date.now()<deadline){const s=await qa(page);if(s.state==='finished'){expect(s.elapsed).toBe(60000);expect(s.result.complete).toBe(true);return;}
  const item=s.items.filter((i:any)=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a:any,b:any)=>a.arrivalAt-b.arrivalAt)[0];
  if(item){const box=(await page.locator('canvas').boundingBox())!;await page.mouse.move(box.x+(item.x-(s.basket.x-s.x))/1920*box.width,box.y+box.height*.7);}
  await page.waitForTimeout(65);
 }throw Error('La ronda no terminó dentro del límite real');
}
async function win(page:Page){
 await collectRound(page);const deadline=Date.now()+55000,actions:string[]=[],operations=new Set<string>();
 while(Date.now()<deadline){const s=await qa(page);if(s.world.aircraft?.visible)operations.add(s.world.aircraft.phase);const action=await advanceConstruction(page);if(action)actions.push(action);if(s.missionState==='RESULTS')break;await page.waitForTimeout(50);}
 const s=await qa(page);expect(s.missionState).toBe('RESULTS');expect(s.result.complete).toBe(true);expect(actions).toHaveLength(3);expect(s.world.cinema.complete).toBe(true);expect(s.world.cinema.displayedFrames).toHaveLength(45);
 if(s.missionId==='MISSION_AIRPORT'){
  expect(s.world.aircraft.complete).toBe(true);expect(s.world.aircraft.drawnFrames).toHaveLength(20);expect(s.world.aircraft.visible).toBe(false);expect(s.world.readyForVictory).toBe(true);
  expect([...operations]).toEqual(['parked','taxi','aligned','accelerating','rotate','lift-off','climb']);
  await expect(page.locator('.result-award')).toHaveAttribute('style',/airport43\/medal.webp/);await expect(page.locator('#victory-heading')).toHaveText('¡MISIÓN COMPLETADA!');
 }
 return{mission:s.missionId,score:s.score,actions,operations:[...operations],world:s.world,textures:s.textureCount,objects:s.sceneObjects,fps:s.fps};
}

test('puente → aeropuerto → puente → aeropuerto: cuatro victorias reales, tres botones por obra, medallas y caché estable',async({page})=>{
 test.setTimeout(600000);const errors:string[]=[],rounds:any[]=[],requests:string[]=[];
 page.on('pageerror',e=>errors.push(e.message));page.on('request',r=>requests.push(new URL(r.url()).pathname));
 await page.goto('./?qa=1&audit=1&seed=42');await expect(page.locator('#play')).toBeVisible();
 expect(requests.some(p=>p.includes('/airport43/manifest.json')||p.includes('/airport43/flight.json')||p.includes('/airport43/scene-'))).toBe(false);
 for(const id of ['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_BRIDGE','MISSION_AIRPORT']){
  await choose(page,id);rounds.push(await win(page));
  await page.locator('#finish-home').click();await expect(page.locator('#play')).toBeVisible();
 }
 expect(rounds[2].objects).toBe(rounds[0].objects);expect(rounds[3].objects).toBe(rounds[1].objects);
 // One bounded shared legacy-shadow warm-up is allowed when leaving the first
 // illustrated worksite; subsequent complete airport visits must be identical.
 expect(rounds[3].textures).toBe(rounds[1].textures);expect(errors).toEqual([]);
 await mkdir(dir,{recursive:true});await writeFile(dir+'/alternating-wins.json',JSON.stringify({method:'Four ordinary real-time rounds; read-only snapshots; all three buttons clicked per victory',rounds,errors},null,2));
});

test('el autoavance espera12 segundos, se detiene en pausa y no concede medalla antes de terminar el vuelo',async({page})=>{
 test.setTimeout(120000);await page.goto('./?qa=1&audit=1&seed=42');await choose(page,'MISSION_AIRPORT');await collectRound(page);
 const panel=page.locator('.interactive-build');await expect(panel).toBeVisible({timeout:20000});
 const before=await qa(page);await page.keyboard.press('p');await page.waitForTimeout(1300);expect((await qa(page)).world.cinema).toEqual(before.world.cinema);await expect(panel).toBeHidden();await page.keyboard.press('p');
 const start=Date.now();await expect(panel).toBeVisible();await expect(panel).toBeHidden({timeout:14000});expect(Date.now()-start).toBeGreaterThan(10500);
 await expect.poll(async()=>(await qa(page)).world.cinema.visualStage).toBeGreaterThan(0);
 const held=await qa(page);expect(held.missionState).toBe('CONSTRUCTION');expect(held.world.readyForVictory).toBe(false);expect(held.world.aircraft.active).toBe(false);
 expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain('airport');
 await page.locator('#post-home').click();await expect(page.locator('#play')).toBeVisible();
});

test('un fotograma ausente o corrupto muestra error local, sin construcción ni medalla',async({page})=>{
 test.setTimeout(90000);
 for(const mode of ['missing','corrupt']){
  await page.route('**/assets/airport43/scene-*.webp',route=>mode==='missing'?route.fulfill({status:404,body:'missing local frame'}):route.fulfill({contentType:'image/webp',body:Buffer.from('corrupt local frame')}));
  await page.goto('./?qa=1&seed=42');await expect(page.locator('#choose-work')).toBeVisible();await page.locator('#choose-work').click();await page.locator('#choose-MISSION_AIRPORT').click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','error',{timeout:45000});
  expect(await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'{}').badges??[])).not.toContain('airport');await page.unroute('**/assets/airport43/scene-*.webp');
 }
});

test('aeropuerto táctil: arrastre, flechas, pausa, silencio y pantalla completa',async({browser})=>{
 test.setTimeout(90000);
 const context=await browser.newContext({viewport:{width:844,height:390},hasTouch:true,storageState:{cookies:[],origins:[{origin:'http://127.0.0.1:4173',localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]}});const page=await context.newPage();
 try{
  await page.goto('http://127.0.0.1:4173/mopzania/?qa=1&audit=1&seed=42');await choose(page,'MISSION_AIRPORT');
  const start=(await qa(page)).x;const left=page.locator('#touch-left');await expect(left).toBeVisible();
  const box=(await left.boundingBox())!,cdp=await context.newCDPSession(page);await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:box.x+box.width/2,y:box.y+box.height/2}]});await page.waitForTimeout(450);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const afterLeft=(await qa(page)).x;expect(afterLeft).toBeLessThan(start-100);
  const canvas=(await page.locator('canvas').boundingBox())!;
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:canvas.x+canvas.width*.4,y:canvas.y+canvas.height*.7}]});await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:canvas.x+canvas.width*.75,y:canvas.y+canvas.height*.7}]});await page.waitForTimeout(400);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const afterDrag=(await qa(page)).x;expect(afterDrag).toBeGreaterThan(afterLeft+100);
  await page.keyboard.down('ArrowRight');await page.waitForTimeout(300);await page.keyboard.up('ArrowRight');expect((await qa(page)).x).toBeGreaterThan(afterDrag);
  await page.locator('#pause-preview').click();const held=await qa(page);await page.waitForTimeout(400);expect((await qa(page)).elapsed).toBe(held.elapsed);
  await expect(page.getByRole('dialog')).toBeVisible();
  await page.locator('#pause-music').click();const music=await page.locator('#pause-music').getAttribute('aria-pressed');await page.locator('#pause-music').click();expect(await page.locator('#pause-music').getAttribute('aria-pressed')).not.toBe(music);
  await page.locator('#pause-effects').click();const effects=await page.locator('#pause-effects').getAttribute('aria-pressed');await page.locator('#pause-effects').click();expect(await page.locator('#pause-effects').getAttribute('aria-pressed')).not.toBe(effects);
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.visual.v1')!));expect(saved.sound).toBe(true);expect(saved.musicEnabled).toBe(false);expect(saved.effectsEnabled).toBe(false);
  await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(true);
  await page.screenshot({path:dir+'/touch-fullscreen-pause.png'});await page.locator('#bridge-fullscreen').click();await expect.poll(()=>page.evaluate(()=>Boolean(document.fullscreenElement))).toBe(false);
  await page.locator('#resume').click();expect((await qa(page)).state).not.toBe('paused');
 }finally{await context.close();}
});
