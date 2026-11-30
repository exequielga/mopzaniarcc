import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
const dir='test-results/bridge42b1-audit';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const rounds=Number(process.argv.find(a=>a.startsWith('--rounds='))?.split('=')[1]??1),seedBase=Number(process.argv.find(a=>a.startsWith('--seed-base='))?.split('=')[1]??42),reports=[];
try{for(let n=0;n<rounds;n++){
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],samples=[],seen=new Set();
 page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});
 await page.goto(`http://127.0.0.1:5173/?qa=1&audit=1&seed=${seedBase+n}`);await page.locator('#play').waitFor({timeout:30000});await page.locator('#how-to').click();await page.screenshot({path:dir+'/tutorial-before.png'});await page.locator('#understood').click();await page.locator('#sound').click();await page.locator('#choose-work').click();await page.locator('#choose-MISSION_BRIDGE').click();
 await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');const start=Date.now();let final;let paused=false;
 while(Date.now()-start<94000){
  const s=await page.evaluate(()=>window.__MOPZANIA_QA__());final=s;if(!paused&&s.missionState==='PLAYING'&&s.elapsed>9000){await page.keyboard.press('p');const a=await page.evaluate(()=>window.__MOPZANIA_QA__());await page.screenshot({path:dir+'/pause-before.png'});await page.waitForTimeout(5100);const b=await page.evaluate(()=>window.__MOPZANIA_QA__());await writeFile(dir+'/pause-before.json',JSON.stringify({before:a,after:b},null,2));await page.keyboard.press('p');paused=true;}
  if(samples.length===0||s.elapsed-samples.at(-1).elapsed>900)samples.push({elapsed:s.elapsed,score:s.score,requirements:s.requirements,complete:s.complete,player:s.player,fps:s.fps,power:s.power});
  if(s.missionState==='PLAYING'){
   const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+36<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
   const bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+36<s.basket.y+12&&i.y+36>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
   let target=good?.x;
   if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
   if(target!==undefined){const box=await page.locator('canvas').boundingBox();await page.mouse.move(box.x+(target-(s.basket.x-s.x))/1920*box.width,box.y+box.height*.7);}
  }
  const label=s.missionState==='CONSTRUCTION'?`construction-${s.bridgeStage}`:s.power?'power':s.missionState==='PLAYING'&&s.elapsed>8000?'gameplay':s.missionState;
  if(!seen.has(label)){seen.add(label);await page.screenshot({path:`${dir}/round-${n}-${label.toLowerCase()}.png`});}
  if(s.missionState==='RESULTS')break;
  await page.waitForTimeout(60);
 }
 const report={seed:seedBase+n,method:'Real-time mouse input, no score/clock/object injection; skilled automated collector, not a human pilot',realDurationMs:Date.now()-start,requirementsCompletedAt:final.requirementsCompletedAt,final,samples,errors};reports.push(report);
 await writeFile(`${dir}/audit-seed-${seedBase+n}.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({seed:seedBase+n,complete:final.result?.complete,completedAt:final.requirementsCompletedAt,score:final.score,elapsed:final.elapsed,missionState:final.missionState,contacts:final.contacts.length,errors}));await page.close();
 if(errors.length||final.missionState!=='RESULTS')throw Error('Round audit failed');
}await writeFile(`${dir}/balance-real-rounds.json`,JSON.stringify({rounds:reports.map(r=>({seed:r.seed,completedAt:r.requirementsCompletedAt,complete:r.final.result.complete,score:r.final.score})),humanPilot:false},null,2));}finally{await browser.close();}
