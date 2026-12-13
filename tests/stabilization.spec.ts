import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';
import {advanceConstruction} from './helpers/construction';
import {HERO_GEOMETRY} from '../src/bridge42b/HeroGeometry';
import{test,expect,type Page}from'@playwright/test';
import{mkdir,writeFile,copyFile}from'node:fs/promises';
const baseline=process.env.MOPZANIA_BASELINE==='1';
const evidence=`docs/reconstruction/evidence/${baseline?'before':'after'}`;
const read=async(page:Page)=>{await page.waitForFunction(()=>typeof(window as any).__MOPZANIA_QA__==='function');return page.evaluate(()=>(window as any).__MOPZANIA_QA__());};
async function start(page:Page){await page.goto(TEST_BASE_URL+'?qa=1&audit=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect.poll(async()=>(await read(page)).missionState).toBe('PLAYING');}
function stable(s:any){return{player:s.player,shadow:s.shadow,remaining:s.remaining,elapsed:s.elapsed,fallElapsed:s.fallElapsed,score:s.score,requirements:s.requirements,streak:s.streak,items:s.items,power:s.power,events:s.roundEvents,worldState:s.worldState,audio:s.audio,constructionElapsed:s.constructionElapsed};}
test.use({trace:'off'});
test.beforeAll(async()=>{await mkdir(evidence,{recursive:true});});
test('pausa real de cinco segundos congela personaje y mundo; vídeo de quince segundos',async({browser})=>{
 test.setTimeout(45000);const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})});const page=await context.newPage(),video=page.video()!,errors:string[]=[],videoBegan=Date.now();page.on('pageerror',e=>errors.push(e.message));
 try{await start(page);await page.keyboard.down('ArrowRight');await page.waitForTimeout(450);await page.keyboard.up('ArrowRight');await page.waitForTimeout(4600);await page.getByRole('button',{name:'Pausar partida',exact:true}).click();
  const first=stable(await read(page)),samples:any[]=[],began=Date.now();await page.screenshot({path:`${evidence}/pause-initial.png`});
  for(let i=0;i<10;i++){await page.waitForTimeout(500);samples.push(stable(await read(page)));}const realPauseMs=Date.now()-began;const last=samples.at(-1);await page.screenshot({path:`${evidence}/pause-after-five-seconds.png`});
  await writeFile(`${evidence}/pause-five-seconds.json`,JSON.stringify({baseline,realPauseMs,videoPauseStartSeconds:(began-videoBegan)/1000,first,last,samples,playerInvariant:samples.every(s=>JSON.stringify(s.player)===JSON.stringify(first.player)),worldInvariant:samples.every(s=>JSON.stringify(s.worldState)===JSON.stringify(first.worldState)),errors},null,2));
  expect(realPauseMs).toBeGreaterThanOrEqual(5000);if(!baseline)for(const sample of samples)expect(sample).toEqual(first);
  else expect(samples.some(s=>JSON.stringify(s.worldState)!==JSON.stringify(first.worldState))).toBe(true);
  await page.getByRole('button',{name:'SEGUIR JUGANDO',exact:true}).click();await page.waitForTimeout(100);const resumed=await read(page);expect(resumed.elapsed-first.elapsed).toBeLessThan(350);expect(resumed.elapsed).toBeGreaterThan(first.elapsed);await page.waitForTimeout(5200);expect((await read(page)).elapsed).toBeGreaterThan(first.elapsed+4800);expect(errors).toEqual([]);
 }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/03-pause.webm`);}
});

test('reposo real durante diez segundos sin escala acumulativa; vídeo 01',async({browser})=>{
 test.setTimeout(35000);const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})}),page=await context.newPage(),video=page.video()!;const samples:any[]=[];
 try{await start(page);const first=(await read(page)).player,began=Date.now();while(Date.now()-began<10200){const s=await read(page);samples.push(s.player);for(const key of ['x','y','scaleX','scaleY','rotation','originX','originY','displayWidth','displayHeight'])expect(s.player[key]).toBe(first[key]);expect(s.player.frameWidth).toBe(384);expect(s.player.frameHeight).toBe(384);await page.waitForTimeout(180);}await page.screenshot({path:`${evidence}/idle.png`});await writeFile(`${evidence}/idle-ten-seconds.json`,JSON.stringify({realDurationMs:Date.now()-began,samples},null,2));}
 finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/01-idle.webm`);}
});

test('movimiento real durante quince segundos con giros, frenado y límites; vídeo 02',async({browser})=>{
 test.setTimeout(40000);const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})}),page=await context.newPage(),video=page.video()!,samples:any[]=[];
 try{await start(page);const began=Date.now();for(let i=0;i<10;i++){
  const key=i%2?'ArrowLeft':'ArrowRight';await page.keyboard.down(key);for(const delay of [85,130,190,245,400]){await page.waitForTimeout(delay);const s=await read(page);samples.push({x:s.x,frame:s.frame,animation:s.animation,player:s.player,shadow:s.shadow});}await page.keyboard.up(key);await page.waitForTimeout(500);const stopped=await read(page);samples.push({x:stopped.x,frame:stopped.frame,animation:stopped.animation,player:stopped.player,shadow:stopped.shadow});
 }
 expect(Date.now()-began).toBeGreaterThanOrEqual(15000);expect(new Set(samples.map(s=>s.frame)).size).toBeGreaterThan(7);expect(Math.max(...samples.map(s=>s.x))-Math.min(...samples.map(s=>s.x))).toBeGreaterThan(700);
 for(const s of samples){expect(s.shadow.x).toBe(s.player.x);expect(s.player.scaleX).toBe(HERO_GEOMETRY.scale);expect(s.player.scaleY).toBe(HERO_GEOMETRY.scale);expect(s.player.rotation).toBe(0);expect(s.player.originX).toBe(.5);expect(s.player.originY).toBe(1);expect(s.player.starts).toBeLessThan(90);expect(s.x).toBeGreaterThanOrEqual(210);expect(s.x).toBeLessThanOrEqual(1710);expect(s.player.frameWidth).toBe(384);expect(s.player.frameHeight).toBe(384);}
 await page.screenshot({path:`${evidence}/movement.png`});await writeFile(`${evidence}/movement-fifteen-seconds.json`,JSON.stringify({realDurationMs:Date.now()-began,samples},null,2));
 }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/02-movement.webm`);}
});

test('partida completa REAL, pausa con potenciador y construcción, audio y reanudación; vídeo 04',async({browser})=>{
 test.setTimeout(150000);const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})}),page=await context.newPage(),video=page.video()!,errors:string[]=[],pauses:any[]=[],frames=new Set<string>();let powerPaused=false,buildPaused=false;const constructionActions:string[]=[],controls=new PlayerControls(page);
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',response=>{if(response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
 const pauseCheck=async(label:string)=>{await controls.release();
  await page.getByRole('button',{name:'Pausar partida',exact:true}).click();const a=stable(await read(page)),began=Date.now();await page.screenshot({path:`${evidence}/${label}-paused.png`});await page.waitForTimeout(5100);const b=stable(await read(page));expect(b).toEqual(a);expect((b.audio as any).sounds.every((s:any)=>!s.playing)).toBe(true);
  await page.keyboard.press('p');await page.waitForTimeout(100);const resumed=await read(page);expect(resumed.state).not.toBe('paused');expect(resumed.elapsed-a.elapsed).toBeLessThan(400);expect(resumed.constructionElapsed-a.constructionElapsed).toBeLessThan(400);pauses.push({label,realPauseMs:Date.now()-began,before:a,after:b,resumed:stable(resumed)});
 };
 try{await start(page);await page.keyboard.press('p');await page.getByRole('button',{name:'Activar música',exact:true}).click();await page.keyboard.press('p');const began=Date.now();
  while(Date.now()-began<110000){const s=await read(page);frames.add(s.frame);expect(s.shadow.x).toBe(s.player.x);expect(s.player.scaleX).toBe(HERO_GEOMETRY.scale);expect(s.player.scaleY).toBe(HERO_GEOMETRY.scale);expect(s.player.originX).toBe(.5);expect(s.player.originY).toBe(1);
   if(s.power&&!powerPaused){powerPaused=true;await pauseCheck('active-power');}
   if(s.missionState==='CONSTRUCTION'&&s.world.cinema.frameIndex>5&&!buildPaused){buildPaused=true;await pauseCheck('construction');}
   if(s.missionState==='CONSTRUCTION'){const action=await advanceConstruction(page);if(action)constructionActions.push(action);}
   if(s.missionState==='RESULTS')break;
   await controls.collect(s);
   await page.waitForTimeout(80);
  }
  const final=await read(page);expect(final.missionState).toBe('RESULTS');expect(final.result.complete).toBe(true);expect(final.elapsed).toBe(60000);expect(final.constructionCount).toBe(1);expect(final.bridgeStage).toBe(6);expect(final.components).toEqual([]);expect(final.world.cinema.complete).toBe(true);expect(final.world.cinema.displayedFrames).toHaveLength(45);expect(final.history).toContain('VICTORY');expect(powerPaused).toBe(true);expect(buildPaused).toBe(true);expect(constructionActions).toEqual(['¡Preparemos el terreno!','¡Unamos las dos orillas!','¡El puente está listo!']);await expect(page.locator('.victory-medal-copy')).toContainText('MEDALLA CONSEGUIDA');await expect(page.locator('.result-award')).toHaveAttribute('aria-label',/.+/);expect(errors).toEqual([]);await page.screenshot({path:`${evidence}/complete-results.png`});
  await writeFile(`${evidence}/complete-round.json`,JSON.stringify({method:'Real-time browser input; 60 active seconds, three construction buttons and two real pauses of at least five seconds. No score injection.',realDurationMs:Date.now()-began,uniqueFrames:frames.size,constructionActions,pauses,final,errors},null,2));
  await page.getByRole('button',{name:'¡JUGAR OTRA VEZ!',exact:true}).click();await expect.poll(async()=>(await read(page)).score).toBe(0);const reset=await read(page);expect(reset.elapsed).toBe(0);expect(reset.remaining).toBe(60000);expect(reset.bridgeStage).toBe(0);expect(['MISSION_INTRO','COUNTDOWN']).toContain(reset.missionState);
 }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/04-complete-round.webm`);}
});
