import {PlayerControls} from '../scripts/player-controls.mjs';
import {test,expect,type Page}from'@playwright/test';
import {mkdir,writeFile}from'node:fs/promises';
import {loadedMenuWithPausedClock} from './helpers/menu-clock';
const evidence='docs/phases/evidence/phase-04';
type QA={missionState:string;history:string[];score:number;requirements:Record<string,number>;constructionCount:number;bridgeStage:number;poolSize:number;listeners:number;result:{complete:boolean};items:{kind:string;x:number;y:number;arrivalAt:number}[];basket:{y:number};elapsed:number};
const qa=(page:Page)=>page.evaluate(()=>(window as unknown as {__MOPZANIA_QA__:()=>QA}).__MOPZANIA_QA__());
const advance=async(page:Page,ms:number)=>{await page.clock.fastForward(ms);await page.clock.runFor(50);};
const ensureQA=async(page:Page)=>{for(let n=0;n<80;n++){if(await page.evaluate(()=>typeof(window as any).__MOPZANIA_QA__==='function'))return;await page.clock.runFor(100);}throw Error('Mission loading did not expose read-only QA');};
const waitPlaying=async(page:Page)=>{await ensureQA(page);for(let step=0;step<8&&(await qa(page)).missionState!=='PLAYING';step++)await page.clock.runFor(1000);expect((await qa(page)).missionState).toBe('PLAYING');};
test.beforeAll(async()=>{await mkdir(evidence,{recursive:true});});
test('veinte rondas incompletas reproducibles: sin aprobación ni construcción y sin acumulación',async({page})=>{
 test.setTimeout(180000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.clock.install();
 await page.goto('./?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 const rounds:QA[]=[];
 for(let i=0;i<20;i++){
  await page.getByRole('button',{name:i===0?'¡JUGAR!':'¡JUGAR OTRA VEZ!',exact:true}).click({force:true});
  await page.clock.runFor(100);await waitPlaying(page);
  const box=(await page.locator('#game canvas').boundingBox())!;await page.mouse.move(box.x+840/1920*box.width,box.y+box.height*.7);
  await page.clock.fastForward(60000);await page.clock.runFor(2200);
  for(let step=0;step<5&&(await qa(page)).missionState!=='RESULTS';step++)await page.clock.runFor(1500);
  const state=await qa(page);rounds.push(state);expect(state.missionState).toBe('RESULTS');expect(state.result.complete).toBe(false);expect(state.constructionCount).toBe(0);expect(state.bridgeStage).toBe(0);expect(state.poolSize).toBe(28);expect(state.listeners).toBe(0);
  expect(state.history).not.toContain('REGISTRATION_APPROVED');expect(state.history).not.toContain('SIMULATED_AWARD');expect(state.history).not.toContain('CONSTRUCTION');
  if(i===0)await page.screenshot({path:`${evidence}/incomplete-results.png`});
 }
 expect(errors).toEqual([]);await writeFile(`${evidence}/twenty-rounds.json`,JSON.stringify({method:'Playwright virtual clock, 20 browser rounds with no guided collection. Separate from the real 60-second recording.',rounds,errors},null,2));
});
test('salir durante la construcción vuelve al menú y libera la secuencia anterior',async({page})=>{
 test.setTimeout(120000);await page.clock.install();await page.goto('./?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
 await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click({force:true});await page.clock.runFor(100);await waitPlaying(page);
 const controls=new PlayerControls(page);for(let tick=0;tick<900;tick++){
  const state=await qa(page);const target=state.items.filter(item=>item.y<state.basket.y).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
  if(state.missionState!=='PLAYING')break;
  await controls.collect(state);
  await page.clock.runFor(80);
 }
 await controls.release();expect((await qa(page)).result.complete).toBe(true);
 for(let i=0;i<10&&(await qa(page)).missionState!=='CONSTRUCTION';i++)await page.clock.runFor(1000);
 expect((await qa(page)).missionState).toBe('CONSTRUCTION');expect((await qa(page)).constructionCount).toBe(1);await page.screenshot({path:`${evidence}/construction-before-exit.png`});
 await page.getByRole('button',{name:'Pausar partida',exact:true}).click({force:true});await page.getByRole('button',{name:'VOLVER AL INICIO',exact:true}).click({force:true});await loadedMenuWithPausedClock(page);
 await advance(page,20000);await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');expect(await page.evaluate(()=>typeof(window as unknown as {__MOPZANIA_QA__?:unknown}).__MOPZANIA_QA__)).toBe('undefined');
 await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click({force:true});await page.clock.runFor(200);await ensureQA(page);expect((await qa(page)).score).toBe(0);expect((await qa(page)).bridgeStage).toBe(0);expect((await qa(page)).constructionCount).toBe(0);
});
