import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/menu-4-2a-1/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],samples=[];
page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
try{
 await page.goto('http://127.0.0.1:5173/?qa=1'+(process.argv.includes('--road')?'&menu-road=1':''));await page.locator('#play').waitFor({timeout:30000});await page.waitForTimeout(1800);
 for(const viewport of [{width:1920,height:1080},{width:1366,height:768},{width:1280,height:720}]){await page.setViewportSize(viewport);await page.waitForTimeout(100);const state=await page.evaluate(()=>window.__MOPZANIA_MENU_QA__());samples.push({viewport,state});await page.screenshot({path:`${dir}/${process.argv.includes('--road')?'debug':'menu'}-${viewport.width}x${viewport.height}.png`});}
 await page.setViewportSize({width:1920,height:1080});await page.locator('#play').hover();await page.waitForTimeout(650);await page.screenshot({path:`${dir}/${process.argv.includes('--road')?'debug-invitation':'invitation-full'}.png`});await page.mouse.move(960,1030);
 if(process.argv.includes('--road')){const start=Date.now();for(const t of [4,10,15,20,24,26,28,31]){const delay=t*1000-(Date.now()-start);if(delay>0)await page.waitForTimeout(delay);const state=await page.evaluate(()=>window.__MOPZANIA_MENU_QA__());samples.push({seconds:t,state});await page.screenshot({path:`${dir}/road-${t}s.png`});}}
 await writeFile(`${dir}/${process.argv.includes('--road')?'ROAD_SURVEY':'LAYOUT'}.json`,JSON.stringify({samples,errors},null,2));console.log(JSON.stringify({errors,hero:samples[0].state.world.hormigonVisibleBounds,road:samples[0].state.world.road}));if(errors.length)throw Error(errors.join('\n'));
}finally{await browser.close();}
