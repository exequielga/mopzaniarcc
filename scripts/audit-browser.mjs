// Comparable cold browser contexts; no game-state injection or recording copies.
import {chromium} from '@playwright/test';
import {spawn} from 'node:child_process';
import {writeFile,mkdir} from 'node:fs/promises';
const label=process.argv[2]??'current';
const servers=[spawn(process.execPath,['node_modules/vite/bin/vite.js','--host','127.0.0.1','--port','5173','--strictPort'],{stdio:'ignore'}),spawn(process.execPath,['node_modules/vite/bin/vite.js','preview','--host','127.0.0.1','--port','4174','--strictPort'],{stdio:'ignore'})];
const browser=await chromium.launch({channel:'chrome',headless:true});
const results=[];
try{
 for(const [mode,url] of [['development','http://127.0.0.1:5173/'],['production','http://127.0.0.1:4174/']]){
  for(let retry=0;retry<60;retry++){try{if((await fetch(url)).ok)break;}catch{}await new Promise(r=>setTimeout(r,250));}
  for(let run=0;run<3;run++){
   const context=await browser.newContext({viewport:{width:1280,height:720},storageState:{cookies:[],origins:[{origin:new URL(url).origin,localStorage:[{name:'mopzania.tutorial.v2',value:'seen'}]}]}});
   await context.addInitScript(()=>performance.setResourceTimingBufferSize(5000));
   const page=await context.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
   page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
   const started=performance.now();await page.goto(url+'?qa=1&audit=1&seed=42');
   await page.locator('#ui[data-screen="menu"]').waitFor();const menuMs=performance.now()-started;
   const resources=()=>page.evaluate(()=>performance.getEntriesByType('resource').map(r=>({path:new URL(r.name).pathname,bytes:r.encodedBodySize,transferBytes:r.transferSize})));
   const menuResources=await resources(),launch=performance.now();await page.locator('#play').click();
   await page.locator('#ui[data-screen="game"]').waitFor();const missionMs=performance.now()-launch;
   await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
   const fps=[];for(let sample=0;sample<12;sample++){await page.waitForTimeout(100);fps.push(await page.evaluate(()=>window.__MOPZANIA_QA__().fps));}
   const allResources=await resources();results.push({mode,run,menuMs,missionMs,menuRequests:menuResources.length,menuBytes:menuResources.reduce((n,r)=>n+r.bytes,0),menuTransferBytes:menuResources.reduce((n,r)=>n+r.transferBytes,0),missionRequests:allResources.length-menuResources.length,missionBytes:allResources.slice(menuResources.length).reduce((n,r)=>n+r.bytes,0),medianFPS:fps.sort((a,b)=>a-b)[6],errors,resources:allResources});
   await context.close();
  }
 }
 await mkdir('docs/audit',{recursive:true});await writeFile(`docs/audit/browser-${label}.json`,JSON.stringify({browser:browser.version(),conditions:'Chrome headless, 1280x720, three fresh contexts, no throttling; local HTTP cache disabled by server or cold context',results},null,2));
 console.log(JSON.stringify(results.map(({resources,...r})=>r),null,2));
 if(results.some(r=>r.errors.length))process.exitCode=1;
}finally{await browser.close();for(const server of servers)server.kill();}
