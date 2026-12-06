import {chromium,firefox,webkit} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const arg=(name,fallback)=>process.argv.find(v=>v.startsWith('--'+name+'='))?.slice(name.length+3)??fallback;
const name=arg('browser','chrome'),base=arg('base','http://127.0.0.1:5173/'),dir=arg('out','docs/evidencias/controls51/'+name);
await mkdir(dir,{recursive:true});
const engine=name==='firefox'?firefox:name==='webkit'?webkit:chromium;
const browser=await engine.launch({headless:true,...(['chrome','msedge'].includes(name)?{channel:name}:{})}),errors=[],reports=[];
const context=await browser.newContext({viewport:{width:1280,height:720}});await context.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
const page=await context.newPage();page.on('pageerror',e=>errors.push(e.message));
const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());
async function inside(selector,width,height){const b=await page.locator(selector).boundingBox();assert(b,selector+' not visible');assert(b.x>=-1&&b.y>=-1&&b.x+b.width<=width+1&&b.y+b.height<=height+1,selector+' clipped '+JSON.stringify({b,width,height}));}
try{
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();await page.waitForTimeout(700);
 for(const [width,height] of [[1920,1080],[1366,768],[1280,720],[1024,768],[1180,820],[844,390],[932,430],[667,375]]){
  await page.setViewportSize({width,height});await page.waitForTimeout(250);
  for(const s of ['#play','#how-to','#choose-work','#control-settings'])await inside(s,width,height);
  await page.locator('#choose-work').click();for(const id of ['BRIDGE','AIRPORT','ROAD','WATER'])await inside('#choose-MISSION_'+id,width,height);
  await inside('#difficulty-experto',width,height);await inside('#selection-home',width,height);
  if(name==='chrome')await page.screenshot({path:`${dir}/selection-${width}x${height}.png`});
  await page.locator('#selection-home').click();await page.locator('#how-to').click();await inside('.learning-dialog',width,height);await page.keyboard.press('Escape');reports.push({viewport:[width,height],menu:true,selection:true,tutorial:true});
 }
 await page.setViewportSize({width:1280,height:720});
 for(const id of ['BRIDGE','AIRPORT','ROAD','WATER']){
  await page.locator('#choose-work').click();await page.locator('#choose-MISSION_'+id).click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');const before=await read();
  await page.mouse.move(1100,500);await page.mouse.click(250,500);await page.waitForTimeout(200);assert.equal((await read()).x,before.x);
  await page.keyboard.down('d');await page.waitForTimeout(250);await page.keyboard.up('d');assert((await read()).x>before.x+80);
  await page.keyboard.press('Escape');const held=await read();await page.waitForTimeout(250);assert.equal((await read()).elapsed,held.elapsed);await page.keyboard.press('Escape');await page.waitForTimeout(200);assert.equal((await read()).x,held.x);
  reports.push({mission:id,keyboard:true,mouseNoMovement:true,pause:true,fps:(await read()).fps,audio:(await read()).audio});
  await page.locator('#pause-preview').click();await page.locator('#pause-home').click();await page.locator('#play').waitFor();
 }
 assert.deepEqual(errors,[]);await writeFile(dir+'/validation.json',JSON.stringify({name,version:browser.version(),base,physicalDevice:false,reports,errors},null,2));console.log(JSON.stringify({name,version:browser.version(),reports:reports.length,errors}));
}catch(e){await page.screenshot({path:dir+'/failure.png'});await writeFile(dir+'/failure.json',JSON.stringify({error:String(e),stack:e.stack,reports,errors},null,2));throw e;}finally{await browser.close();}
