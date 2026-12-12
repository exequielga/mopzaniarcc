import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const site=process.argv.find(a=>a.startsWith('--site='))?.slice(7)??'bridge',base=process.argv.find(a=>a.startsWith('--base='))?.slice(7)??'http://127.0.0.1:5175/';
const debug=process.argv.includes('--debug'),dir=`docs/evidencias/05i8/inspection/${site}${debug?'-debug':''}`;await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],samples=[],seen=new Set();page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(base+`?dev=visual&mission=MISSION_${site.toUpperCase()}&calibration=${debug?'1':'inspect'}`);
 await page.locator('#calibration-play').click();await page.locator('#ui').evaluate(el=>el.style.visibility='hidden');
 const started=Date.now();let last;
 while(Date.now()-started<65000){
  last=await page.evaluate(()=>window.__MOPZANIA_CALIBRATION_QA__());const w=last.world;const op=site==='bridge'?w.crossing:site==='road'?w.traffic:w.aircraft;
  if(op.active){samples.push({at:Date.now()-started,operation:op,cinema:w.cinema,ceremony:w.ceremony.phase});
   const labels=site==='bridge'?['truck-'+Math.floor(op.anchor[0]/300)]:site==='road'?op.vehicles.filter(v=>v.active).map(v=>v.id+'-'+v.poseIndex):[op.phase+(op.phase==='climb'?'-'+Math.floor(op.anchor[0]/150):'')];
   for(const label of labels)if(!seen.has(label)){seen.add(label);await page.screenshot({path:`${dir}/${label}.png`});}
  }
  if(w.readyForVictory){await page.screenshot({path:`${dir}/completed.png`});break;}await page.waitForTimeout(65);
 }
 assert(last.world.readyForVictory);assert.deepEqual(errors,[]);await writeFile(`${dir}/inspection.json`,JSON.stringify({method:'Read-only calibration showcase, not an acceptance victory: no active round, scoring or progression.',site,debug,samples,final:last,errors},null,2));console.log(JSON.stringify({site,samples:samples.length,errors}));
}finally{await browser.close();}
