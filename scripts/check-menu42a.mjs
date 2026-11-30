import { chromium } from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='docs/reconstruction/menu-4-2a/implementation/evidence';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
try{
 await page.goto('http://127.0.0.1:5173/?qa=1');
 await page.locator('#play').waitFor({timeout:30000});await page.waitForTimeout(1800);
 await page.screenshot({path:`${dir}/first-run.png`});
 console.log(JSON.stringify({errors,screen:await page.locator('#ui').getAttribute('data-screen'),state:await page.evaluate(()=>window.__MOPZANIA_MENU_QA__?.())}));
 await writeFile(`${dir}/first-run.json`,JSON.stringify({errors,state:await page.evaluate(()=>window.__MOPZANIA_MENU_QA__?.())},null,2));
}finally{await browser.close();}
