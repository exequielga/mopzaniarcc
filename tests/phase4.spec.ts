import {TEST_BASE_URL} from './helpers/test-server.mjs';
import {PlayerControls} from '../scripts/player-controls.mjs';
import {returningPlayerStorage} from './helpers/returning-player';
import {advanceConstruction} from './helpers/construction';
import{test,expect,type Page}from'@playwright/test';
import{mkdir,writeFile,copyFile}from'node:fs/promises';
const evidence='docs/phases/evidence/phase-04';
const missions=['MISSION_BRIDGE','MISSION_ROAD','MISSION_WATER','MISSION_AIRPORT']as const;
type State={missionId:string;missionState:string;state:string;elapsed:number;fallElapsed:number;remaining:number;score:number;maxCombo:number;animation:string;bridgeStage:number;poolSize:number;listeners:number;textureCount:number;estimatedTextureBytes:number;sceneObjects:number;activeObjects:number;fps:number;constructionCount:number;constructionElapsed:number;power:{id:string;remaining:number}|null;powerUpsUsed:string[];roundEvents:string[];protectedHits:number;history:string[];requirements:Record<string,number>;result:{complete:boolean;score:number};components:{id:string;at:number;dependencies:string[]}[];collections:{id:number;points:number;kind:string}[];basket:{x:number;y:number};items:{x:number;y:number;kind:string;arrivalAt:number}[]};
async function snapshot(page:Page):Promise<State>{await page.waitForFunction(()=>typeof(window as any).__MOPZANIA_QA__==='function');return page.evaluate(()=>(window as any).__MOPZANIA_QA__());}
test.beforeAll(async()=>{await mkdir(evidence,{recursive:true});});
test.use({trace:'off'});
test('cuatro escenarios reales, componentes y capas',async({page})=>{
 test.setTimeout(90000);const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));
 await page.setViewportSize({width:1920,height:1080});
 for(const id of missions){await page.goto(`./?dev=visual&mission=${id}`);await expect(page.locator('#ui')).toHaveAttribute('data-screen','showcase');const select=page.locator('#preview-stage');await expect(select).toBeVisible();
  const last=await select.locator('option').last().getAttribute('value');await select.selectOption(last!);await page.waitForTimeout(250);await page.screenshot({path:`${evidence}/${id.toLowerCase()}-preview.png`});await page.locator('#ui').evaluate((el:HTMLElement)=>el.style.visibility='hidden');await page.screenshot({path:`${evidence}/${id.toLowerCase()}-world-no-hud.png`});await page.locator('#ui').evaluate((el:HTMLElement)=>el.style.visibility='');
 }
 expect(errors).toEqual([]);
});

const viewports=[{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:844,height:390}];
for(const [index,id]of missions.entries())test(`ronda REAL exitosa de 60 segundos y construcción: ${id}`,async({browser})=>{
 test.setTimeout(150000);const context=await browser.newContext({storageState:returningPlayerStorage,viewport:{width:1280,height:720},...(process.env.MOPZANIA_RECORD_LEGACY==='1'?{recordVideo:{dir:'test-results/recordings',size:{width:1280,height:720}}}:{})});
 await context.route('**/*',route=>{expect(new URL(route.request().url()).hostname).toBe('127.0.0.1');return route.continue();});
 const page=await context.newPage(),controls=new PlayerControls(page),video=page.video()!,errors:string[]=[],samples:{fps:number;objects:number;active:number;textures:number;bytes:number}[]=[],seen=new Set<string>();let final:State|undefined;
 page.on('pageerror',e=>errors.push(e.message));const slug=id.replace('MISSION_','').toLowerCase();
 try{
  const load=Date.now();await page.goto(`${TEST_BASE_URL}?qa=1&seed=${42+index}&mission=${id}`);await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');const menuLoadMs=Date.now()-load;
  const launch=Date.now();await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click();await expect(page.locator('#ui')).toHaveAttribute('data-screen','game');const missionLoadMs=Date.now()-launch;
  await expect.poll(async()=>(await snapshot(page)).missionState).toBe('PLAYING');const start=Date.now();let captured=false;
  for(;;){const s=await snapshot(page);final=s;samples.push({fps:s.fps,objects:s.sceneObjects,active:s.activeObjects,textures:s.textureCount,bytes:s.estimatedTextureBytes});
   expect(s.missionId).toBe(id);expect(s.poolSize).toBe(28);expect(s.bridgeStage).toBe(0);expect(s.listeners).toBe(0);if(s.state==='finished')break;expect(Date.now()-start).toBeLessThan(68000);
   const target=s.items.filter(item=>item.y<s.basket.y).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];await controls.collect(s);
   const label=s.power?`power-${s.power.id}`:s.roundEvents.at(-1)?`event-${s.roundEvents.at(-1)}`:null;if(label&&!seen.has(label)){seen.add(label);await page.screenshot({path:`${evidence}/${slug}-${label}.png`});}
   if(s.elapsed>15000&&!captured){for(const size of viewports){await page.setViewportSize(size);await page.screenshot({path:`${evidence}/${slug}-game-${size.width}x${size.height}.png`});}await page.setViewportSize({width:1280,height:720});captured=true;}
   await page.waitForTimeout(85);
  }
  await controls.release();const activeWallMs=Date.now()-start;expect(activeWallMs).toBeGreaterThanOrEqual(59000);expect(final.elapsed).toBe(60000);expect(final.result.complete).toBe(true);expect(Object.values(final.requirements)).toEqual([3,3,3,3]);
  expect(new Set(final.collections.map(c=>c.id)).size).toBe(final.collections.length);expect(final.collections.reduce((n,c)=>n+c.points,0)).toBe(final.score);expect(final.power).toBeNull();expect(final.roundEvents).toHaveLength(2);
  const frozen=JSON.stringify(final.result),postStart=Date.now(),buildActions:string[]=[];
  while(Date.now()-postStart<65000){const s=await snapshot(page);expect(JSON.stringify(s.result)).toBe(frozen);const buildAction=await advanceConstruction(page);if(buildAction)buildActions.push(buildAction);const label=s.missionState==='CONSTRUCTION'?`construction-${s.bridgeStage}`:s.missionState;if(!seen.has(label)){seen.add(label);await page.screenshot({path:`${evidence}/${slug}-${label.toLowerCase()}.png`});}if(s.missionState==='RESULTS')break;await page.waitForTimeout(80);}
  const result=await snapshot(page);expect(result.missionState).toBe('RESULTS');expect(result.constructionCount).toBe(1);expect(result.bridgeStage).toBe([6,7,7,7][index]);expect(result.constructionElapsed).toBe([7500,8000,7800,8000][index]);
  expect(result.history.indexOf('REGISTRATION_APPROVED')).toBeLessThan(result.history.indexOf('SIMULATED_AWARD'));expect(result.history.indexOf('SIMULATED_AWARD')).toBeLessThan(result.history.indexOf('CONSTRUCTION'));
  {expect(buildActions).toHaveLength(3);expect(result.components).toEqual([]);expect(result.history).toContain('VICTORY');}
  for(const c of result.components)for(const dependency of c.dependencies)expect(result.components.find(p=>p.id===dependency)!.at).toBeLessThan(c.at);
  for(const size of viewports){await page.setViewportSize(size);await page.screenshot({path:`${evidence}/${slug}-results-${size.width}x${size.height}.png`});for(const selector of ['#retry-round','#other-work','#finish-home']){const b=(await page.locator(selector).boundingBox())!;expect(b.y+b.height).toBeLessThanOrEqual(size.height+1);expect(b.x+b.width).toBeLessThanOrEqual(size.width+1);}}
  const storage=await page.evaluate(()=>({production:localStorage.getItem('mopzania.progress.v2'),qa:JSON.parse(localStorage.getItem('mopzania.progress.qa.v2')??'null')}));expect(storage.production).toBeNull();expect(storage.qa.records[`${id}.constructor`]).toBe(final.score);
  expect(errors).toEqual([]);const fps=samples.map(s=>s.fps).sort((a,b)=>a-b);
  await writeFile(`${evidence}/${slug}-real-round.json`,JSON.stringify({method:'Real wall-clock round; ordinary keyboard input; read-only QA snapshot; no score injection.',browser:browser.version(),menuLoadMs,missionLoadMs,activeWallMs,activeDurationMs:final.elapsed,medianFPS:fps[Math.floor(fps.length*.5)],p10FPS:fps[Math.floor(fps.length*.1)],meanFPS:fps.reduce((a,b)=>a+b,0)/fps.length,samples,final:result,seen:[...seen],storage,errors},null,2));
 }finally{await context.close();if(video)await copyFile(await video.path(),`${evidence}/${slug}-real-round.webm`);}
});
