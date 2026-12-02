import{test,expect,type Page}from'@playwright/test';
import{mkdir,writeFile}from'node:fs/promises';
import {loadedMenuWithPausedClock} from './helpers/menu-clock';
const dir='docs/phases/evidence/phase-04';
const qa=(page:Page)=>page.evaluate(()=>(window as any).__MOPZANIA_QA__());
async function playing(page:Page){const deadline=Date.now()+30000;while(Date.now()<deadline){await page.clock.runFor(100);const exists=await page.evaluate(()=>typeof(window as any).__MOPZANIA_QA__==='function');if(exists&&(await qa(page)).missionState==='PLAYING')return;await page.waitForTimeout(20);}throw Error('No PLAYING state after real asset loading and pumped countdown');}
test.use({trace:'off'});
test.beforeAll(async()=>{await mkdir(dir,{recursive:true});});
test('veinte reinicios alternando cuatro obras, resultados incompletos y recursos estables',async({page})=>{
 test.setTimeout(240000);const errors:string[]=[],rounds:any[]=[];page.on('pageerror',e=>errors.push(e.message));await page.addInitScript(()=>{const active=new Set<EventListenerOrEventListenerObject>();const add=document.addEventListener.bind(document),remove=document.removeEventListener.bind(document);document.addEventListener=((type:string,listener:EventListenerOrEventListenerObject,options?:boolean|AddEventListenerOptions)=>{if(type==='keydown')active.add(listener);add(type,listener,options);})as typeof document.addEventListener;document.removeEventListener=((type:string,listener:EventListenerOrEventListenerObject,options?:boolean|EventListenerOptions)=>{if(type==='keydown')active.delete(listener);remove(type,listener,options);})as typeof document.removeEventListener;Object.assign(window,{__pauseListenerCount:()=>active.size});});await page.clock.install();await page.goto('./?qa=1&seed=42');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');const menuListeners=await page.evaluate(()=>(window as any).__pauseListenerCount());await page.clock.pauseAt(await page.evaluate(()=>Date.now()+500));
 const sizes=new Map<string,{objects:number;textures:number}>();
 for(let i=0;i<20;i++){
  await page.getByRole('button',{name:'¡JUGAR!',exact:true}).click({force:true});await playing(page);const initial=await qa(page);expect(initial.score).toBe(0);expect(initial.constructionCount).toBe(0);expect(initial.bridgeStage).toBe(0);expect(await page.evaluate(()=>(window as any).__pauseListenerCount())).toBe(menuListeners+1);
  await page.clock.fastForward(60000);await page.clock.runFor(2500);for(let n=0;n<4&&(await qa(page)).missionState!=='RESULTS';n++)await page.clock.runFor(1000);
  const s=await qa(page);rounds.push(s);expect(s.missionId).toBe(['MISSION_BRIDGE','MISSION_ROAD','MISSION_WATER','MISSION_AIRPORT'][i%4]);expect(s.missionState).toBe('RESULTS');expect(s.result.complete).toBe(false);expect(s.constructionCount).toBe(0);expect(s.bridgeStage).toBe(0);expect(s.poolSize).toBe(28);expect(s.listeners).toBe(['MISSION_BRIDGE','MISSION_AIRPORT'].includes(s.missionId)?1:2);expect(s.activeObjects).toBe(0);expect(s.power).toBeNull();expect(s.history).not.toContain('REGISTRATION_APPROVED');expect(s.history).not.toContain('CONSTRUCTION');
  const previous=sizes.get(s.missionId);if(previous){
   expect(s.sceneObjects).toBe(previous.objects);
   // The illustrated Bridge shadow no longer creates the legacy shared canvas.
   // RuralWorld creates it once on the first visit to another worksite. Verify
   // that one bounded warm-up, then require exact stability on every later lap.
   if(i===4&&s.missionId==='MISSION_BRIDGE'){expect(s.textureCount).toBe(previous.textures+1);sizes.set(s.missionId,{objects:s.sceneObjects,textures:s.textureCount});}
   else expect(s.textureCount).toBe(previous.textures);
  }else sizes.set(s.missionId,{objects:s.sceneObjects,textures:s.textureCount});
  if(i<4)await page.screenshot({path:`${dir}/${s.missionId.toLowerCase()}-incomplete.png`});
  await page.getByRole('button',{name:'VOLVER AL INICIO',exact:true}).click({force:true});await loadedMenuWithPausedClock(page);expect(await page.evaluate(()=>typeof(window as any).__MOPZANIA_QA__)).toBe('undefined');expect(await page.evaluate(()=>(window as any).__pauseListenerCount())).toBe(menuListeners);
 }
 expect(errors).toEqual([]);expect(await page.evaluate(()=>localStorage.getItem('mopzania.progress.v2'))).toBeNull();await writeFile(`${dir}/twenty-alternating-rounds.json`,JSON.stringify({method:'Virtual clock with real scene lifecycle and UI; not a real-time performance run.',rounds,errors},null,2));
});
test('menú, tutorial y cuatro tarjetas accesibles en cuatro resoluciones; selección manual y dificultad',async({page})=>{
 const errors:string[]=[];page.on('pageerror',e=>errors.push(e.message));await page.goto('./?qa=1');await expect(page.locator('#ui')).toHaveAttribute('data-screen','menu');
 for(const size of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720},{width:844,height:390}]){
  await page.setViewportSize(size);await page.screenshot({path:`${dir}/menu-${size.width}x${size.height}.png`});await page.getByRole('button',{name:'CÓMO JUGAR',exact:true}).click();await expect(page.getByRole('dialog')).toBeVisible();await page.screenshot({path:`${dir}/tutorial-${size.width}x${size.height}.png`});await page.keyboard.press('Escape');
  await page.getByRole('button',{name:'ELEGIR OBRA',exact:true}).click();await expect(page.locator('.mission-card')).toHaveCount(4);await page.screenshot({path:`${dir}/selection-${size.width}x${size.height}.png`});for(const selector of ['#selection-home','#choose-MISSION_AIRPORT']){const box=(await page.locator(selector).boundingBox())!;expect(box.y+box.height).toBeLessThanOrEqual(size.height+1);}
  await page.getByRole('button',{name:'VOLVER AL INICIO',exact:true}).click();
 }
 await page.getByRole('button',{name:'ELEGIR OBRA',exact:true}).click();await page.locator('#difficulty-experto').click();await expect(page.locator('#difficulty-experto')).toHaveAttribute('aria-pressed','true');await page.locator('#choose-MISSION_WATER').click();await page.waitForFunction(()=>typeof(window as any).__MOPZANIA_QA__==='function');expect((await qa(page)).missionId).toBe('MISSION_WATER');expect((await qa(page)).difficulty).toBe('experto');expect(errors).toEqual([]);
});
