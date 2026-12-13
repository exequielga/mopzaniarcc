import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';
import {advanceConstruction} from './helpers/construction';
import { test,expect,type Page } from '@playwright/test';
import { mkdir,writeFile,copyFile } from 'node:fs/promises';

type Snapshot={missionId:string;state:string;missionState:string;history:string[];result:{score:number;requirements:Record<string,number>;complete:boolean};constructionCount:number;constructionElapsed:number;components:{id:string;at:number;dependencies:string[]}[];x:number;velocity:number;score:number;elapsed:number;remaining:number;frame:string;animation:string;collected:number;collections:{id:number;points:number}[];poolSize:number;listeners:number;bridgeStage:number;requirements:Record<string,number>;fps:number;complete:boolean;basket:{x:number;y:number;width:number;height:number};items:{id:number;kind:string;x:number;y:number;arrivalAt:number}[]};
const snapshot=async(page:Page):Promise<Snapshot>=>{
  await page.waitForFunction(()=>typeof(window as unknown as {__MOPZANIA_QA__?:unknown}).__MOPZANIA_QA__==='function');
  return page.evaluate(()=>(window as unknown as {__MOPZANIA_QA__:()=>Snapshot}).__MOPZANIA_QA__());
};
const evidence='docs/phases/evidence/phase-04';
test.use({trace:'off'}); // Local video files are retained directly, avoiding redundant large trace streams.
test.beforeAll(async()=>{await mkdir(evidence,{recursive:true});});
test.beforeEach(async({context})=>{
  await context.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1')throw new Error('Solicitud externa');return route.continue();});
});
test('inicio, teclado, giro, freno, pausa, sonido y reinicio sin listeners duplicados',async({page})=>{
  test.setTimeout(120000); // Menu textures/audio are now released and reloaded on each return.
  const errors:string[]=[];page.on('pageerror',error=>errors.push(error.message));
  await page.goto('./?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
  await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
  await expect.poll(async()=>(await snapshot(page)).state).toBe('playing');
  const first=await snapshot(page);await page.keyboard.down('ArrowRight');await page.waitForTimeout(600);await page.keyboard.up('ArrowRight');
  const right=await snapshot(page);expect(right.x).toBeGreaterThan(first.x+250);expect(right.frame).not.toBe(first.frame);
  await page.keyboard.down('a');await page.waitForTimeout(850);await page.keyboard.up('a');expect((await snapshot(page)).x).toBeLessThan(right.x-200);
  await page.getByRole('button',{name:'Pausar partida',exact:true}).click();const paused=await snapshot(page);await page.waitForTimeout(300);expect((await snapshot(page)).elapsed).toBe(paused.elapsed);
  await page.screenshot({path:`${evidence}/pause.png`});await page.getByRole('button',{name:'SEGUIR JUGANDO',exact:true}).click();
  // Chromium headless keeps focus emulation enabled across pages. Exercise the real
  // application's blur listener explicitly; physical-window focus remains a manual check.
  await page.evaluate(()=>window.dispatchEvent(new Event('blur')));await expect.poll(async()=>(await snapshot(page)).state).toBe('paused');expect((await snapshot(page)).state).toBe('paused');await page.getByRole('button',{name:'SEGUIR JUGANDO',exact:true}).click();
  await page.keyboard.press('p');await page.getByRole('button',{name:'Activar música',exact:true}).click();await expect(page.getByRole('button',{name:'Desactivar música',exact:true})).toHaveAttribute('aria-pressed','true');await page.keyboard.press('p');
  await page.keyboard.press('p');await expect.poll(async()=>(await snapshot(page)).state).toBe('paused');
  await page.getByRole('button',{name:'VOLVER AL INICIO',exact:true}).click();
  for(let i=0;i<10;i++){
    await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
    const current=await snapshot(page);expect(current.poolSize).toBe(28);expect(current.listeners).toBe(0);
    await page.getByRole('button',{name:'Pausar partida',exact:true}).click();await page.getByRole('button',{name:'VOLVER AL INICIO',exact:true}).click();
  }
  expect(errors).toEqual([]);
});
test('inspector reproduce, pausa, avanza y muestra los 29 clips reales',async({page})=>{
  await page.goto('./?dev=animations');await expect(page.locator('#ui')).toHaveAttribute('data-screen','animation-lab');
  for(const name of ['idle','blink','run-start','run','run-stop','turn','catch','bonus','hit','recover','celebrate','wave','victory','encourage','review-documents','approval-stamp','start-construction','watch-construction','clap','victory-jump','trophy','powerup-activate','magnet-catch','shield-impact','super-combo','star-catch','record-celebration','mission-complete','tired-idle']){
    await page.locator('#animation-select').selectOption(name);const before=await page.locator('#animation-frame').textContent();
    await expect.poll(()=>page.locator('#animation-frame').textContent()).not.toBe(before);
    await page.getByRole('button',{name:'Pausar',exact:true}).click();const paused=await page.locator('#animation-frame').textContent();await page.waitForTimeout(80);expect(await page.locator('#animation-frame').textContent()).toBe(paused);
    await page.getByRole('button',{name:'Siguiente fotograma',exact:true}).click();
  }
  await page.screenshot({path:`${evidence}/animation-lab.png`});
  await page.locator('#animation-select').selectOption('run');await page.getByRole('button',{name:'Pausar',exact:true}).click();await page.getByLabel('Mirar hacia la izquierda').check();await page.screenshot({path:`${evidence}/left-helmet.png`});
});
test('ratón no mueve; teclado desplaza con aceleración, sin teletransporte',async({page})=>{
  await page.goto('./?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect.poll(async()=>(await snapshot(page)).state).toBe('playing');
  const canvas=(await page.locator('#game canvas').boundingBox())!;
  await page.mouse.move(canvas.x+canvas.width*.88,canvas.y+canvas.height*.7);const first=await snapshot(page);expect(first.x).toBeLessThan(1200);
  await page.waitForTimeout(400);expect((await snapshot(page)).x).toBe(first.x);await page.keyboard.down('ArrowRight');await expect.poll(async()=>(await snapshot(page)).x).toBeGreaterThan(1500);await page.keyboard.up('ArrowRight');
  await expect(page.getByRole('button',{name:'Mover a la izquierda',exact:true})).toBeHidden();await page.keyboard.down('ArrowLeft');await page.waitForTimeout(400);await page.keyboard.up('ArrowLeft');expect((await snapshot(page)).x).toBeLessThan(1500);
});

test('arrastre táctil no mueve; botones táctiles desplazan sin teletransporte',async({browser})=>{
  const context=await browser.newContext({storageState:returningPlayerStorage,hasTouch:true,viewport:{width:844,height:390}});
  const page=await context.newPage();
  try{
    await page.goto(TEST_BASE_URL+'?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.getByRole('button',{name:'¡JUGAR!',exact:true}).tap();await expect.poll(async()=>(await snapshot(page)).state).toBe('playing');
    const box=(await page.locator('#game canvas').boundingBox())!,cdp=await context.newCDPSession(page);
    const x=box.x+box.width*.25,y=box.y+box.height*.72;
    await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});
    const initial=await snapshot(page);expect(Math.abs(initial.x-960)).toBeLessThan(10);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:x+100,y}]});
    await page.waitForTimeout(300);expect((await snapshot(page)).x).toBe(initial.x);await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});const right=(await page.locator('#touch-right').boundingBox())!;await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:right.x+right.width/2,y:right.y+right.height/2}]});await expect.poll(async()=>(await snapshot(page)).x).toBeGreaterThan(1200);
    await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
    await page.screenshot({path:`${evidence}/touch-844x390.png`});
  }finally{await context.close();}
});

test('ronda completa REAL de 60 segundos, captura única, categorías, récord y vídeo',async({browser})=>{
  test.setTimeout(160000);
  const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})});
  await context.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1')throw new Error('Solicitud externa');return route.continue();});
  const page=await context.newPage(),controls=new PlayerControls(page),errors:string[]=[],samples:number[]=[],states=new Set<string>();
  page.on('pageerror',error=>errors.push(error.message));
  const video=page.video()!;
  let result:Snapshot|undefined;
  try{
    await page.goto(TEST_BASE_URL+'?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect.poll(async()=>(await snapshot(page)).state).toBe('playing');
    const start=Date.now();let screenshot=false,lastCount=0;
    while(Date.now()-start<68000){
      const state=await snapshot(page);result=state;samples.push(state.fps);states.add(state.animation);
      expect(state.collected).toBeGreaterThanOrEqual(lastCount);lastCount=state.collected;
      expect(state.poolSize).toBe(28);expect(state.bridgeStage).toBe(0);
      if(state.state==='finished')break;
      const target=state.items.filter(item=>item.y<state.basket.y).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
      await controls.collect(state);
      if(state.elapsed>15000&&!screenshot){for(const viewport of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:844,height:390}]){await page.setViewportSize(viewport);await page.screenshot({path:`${evidence}/gameplay-${viewport.width}x${viewport.height}.png`});}await page.setViewportSize({width:1280,height:720});screenshot=true;}
      await page.waitForTimeout(85);
    }
    await controls.release();expect(result?.state).toBe('finished');expect(result?.elapsed).toBe(60000);expect(Date.now()-start).toBeGreaterThanOrEqual(59000);
    expect(result!.score).toBeGreaterThan(1000);expect(result!.collected).toBeGreaterThan(15);expect(Object.values(result!.requirements)).toEqual([3,3,3,3]);
    expect(new Set(result!.collections.map(event=>event.id)).size).toBe(result!.collections.length);expect(result!.collections.length).toBe(result!.collected);expect(result!.collections.reduce((sum,event)=>sum+event.points,0)).toBe(result!.score);
    const frozen=JSON.stringify(result!.result),seen=new Set<string>(),postStart=Date.now();
    while(Date.now()-postStart<65000){
      const post=await snapshot(page);expect(JSON.stringify(post.result)).toBe(frozen);
      await advanceConstruction(page);
      const label=post.missionState==='CONSTRUCTION'?`construction-${post.bridgeStage}`:post.missionState;
      if(!seen.has(label)){seen.add(label);await page.screenshot({path:`${evidence}/${label.toLowerCase()}.png`});}
      if(post.missionState==='RESULTS')break;await page.waitForTimeout(90);
    }
    const final=await snapshot(page);expect(final.missionState).toBe('RESULTS');expect(final.constructionCount).toBe(1);expect(final.bridgeStage).toBe(6);expect(final.components).toEqual([]);
    expect(final.history).toEqual(['MENU','MISSION_INTRO','COUNTDOWN','PLAYING','ROUND_FINISHED','REQUIREMENT_VALIDATION','REGISTRATION_APPROVED','SIMULATED_AWARD','CONSTRUCTION','VICTORY','RESULTS']);
    for(const part of final.components)for(const id of part.dependencies)expect(final.components.find(p=>p.id===id)!.at).toBeLessThan(part.at);
    for(const viewport of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:844,height:390}]){await page.setViewportSize(viewport);await page.screenshot({path:`${evidence}/results-${viewport.width}x${viewport.height}.png`});const home=await page.locator('#finish-home').boundingBox();expect(home!.y+home!.height).toBeLessThanOrEqual(viewport.height);}
    await expect(page.getByRole('button',{name:'¡JUGAR OTRA VEZ!',exact:true})).toBeVisible();
    await page.screenshot({path:`${evidence}/round-finished.png`});
    await page.getByRole('button',{name:'¡JUGAR OTRA VEZ!',exact:true}).click();await expect.poll(async()=>(await snapshot(page)).state).toBe('countdown');expect((await snapshot(page)).score).toBe(0);
    expect(errors).toEqual([]);
    samples.sort((a,b)=>a-b);
    await writeFile(`${evidence}/performance.json`,JSON.stringify({environment:'Local Windows / Chrome headless / 1280x720 output, logical1920x1080; not reference kiosk hardware',sampleCount:samples.length,medianFPS:samples[Math.floor(samples.length*.5)],p10FPS:samples[Math.floor(samples.length*.1)],meanFPS:samples.reduce((a,b)=>a+b,0)/samples.length,wallDurationMs:Date.now()-start,activeDurationMs:60000,animationsSeen:[...states],final:result,errors},null,2));
  }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/full-round.webm`);}
});

test('grabación real del catálogo de animaciones y avance por fotograma',async({browser})=>{
  test.setTimeout(60000);
  const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})});
  const page=await context.newPage(),video=page.video()!;
  try{
    await page.goto(TEST_BASE_URL+'?dev=animations');await expect(page.locator('#ui')).toHaveAttribute('data-screen','animation-lab');
    for(const name of ['idle','blink','run-start','run','run-stop','turn','catch','bonus','hit','recover','celebrate','wave','victory','encourage','review-documents','approval-stamp','start-construction','watch-construction','clap','victory-jump','trophy','powerup-activate','magnet-catch','shield-impact','super-combo','star-catch','record-celebration','mission-complete','tired-idle']){
      await page.locator('#animation-select').selectOption(name);await page.waitForTimeout(1500);
    }
    await page.getByRole('button',{name:'Pausar',exact:true}).click();await page.getByRole('button',{name:'Siguiente fotograma',exact:true}).click();
  }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/animation-catalog.webm`);}
});

test('música y efectos solo comienzan por gesto, con controles independientes',async({page})=>{
  await page.addInitScript(()=>{
    const original=AudioBufferSourceNode.prototype.start;
    Object.assign(window,{playedBuffers:[]});
    AudioBufferSourceNode.prototype.start=function(...args){
      (window as unknown as {playedBuffers:number[]}).playedBuffers.push(this.buffer?.duration??0);
      return original.apply(this,args);
    };
  });
  await page.goto('./?qa=1');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
  expect(await page.evaluate(()=>(window as unknown as {playedBuffers:number[]}).playedBuffers.some(n=>n>1))).toBe(false);
  await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');
  await page.keyboard.press('p');await page.getByRole('button',{name:'Activar música',exact:true}).click();await page.keyboard.press('p');
  await expect.poll(()=>page.evaluate(()=>(window as unknown as {playedBuffers:number[]}).playedBuffers.some(n=>n>10))).toBe(true);
  await page.getByRole('button',{name:'Pausar partida',exact:true}).click();
  await page.locator('#pause-music').click();await expect(page.locator('#pause-music')).toHaveAttribute('aria-pressed','false');
  await page.locator('#pause-effects').click();await expect(page.locator('#pause-effects')).toHaveAttribute('aria-pressed','true');
  const preferences=await page.evaluate(()=>JSON.parse(localStorage.getItem('mopzania.visual.v1')!));expect(preferences.musicEnabled).toBe(false);expect(preferences.effectsEnabled).toBe(true);
  await page.getByRole('button',{name:'SEGUIR JUGANDO',exact:true}).click();
});
