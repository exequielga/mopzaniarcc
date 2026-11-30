import {chromium} from '@playwright/test';
import {writeFile,mkdir} from 'node:fs/promises';
const dir='docs/reconstruction/menu-4-2a-1/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];page.on('pageerror',e=>errors.push(e.message));
 await page.goto('http://127.0.0.1:5173/?qa=1');await page.locator('#play').waitFor({timeout:30000});const start=Date.now(),samples=[];
 for(const seconds of [1,15,26,30]){const remaining=seconds*1000-(Date.now()-start);if(remaining>0)await page.waitForTimeout(remaining);const state=await page.evaluate(()=>window.__MOPZANIA_MENU_QA__());samples.push({seconds,state});await page.screenshot({path:`${dir}/before-${seconds}s.png`});}
 await writeFile(`${dir}/BEFORE.json`,JSON.stringify({method:'Actual unmodified menu, real elapsed time; screenshots and read-only state',samples,errors},null,2));console.log(JSON.stringify(samples.map(s=>({seconds:s.seconds,truck:s.state.world.truck,hormigon:s.state.world.hormigon}))));
}finally{await browser.close();}
