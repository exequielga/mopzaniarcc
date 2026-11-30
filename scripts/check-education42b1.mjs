import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const dir=process.argv.find(a=>a.startsWith('--dir='))?.slice(6)??'docs/reconstruction/bridge-4-2b-1/evidence/block-a';await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
 const page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],seen=new Set(),samples=[];
 await page.addInitScript(()=>localStorage.setItem('mopzania.tutorial.v2','seen'));
 page.on('pageerror',e=>errors.push(e.message));page.on('response',r=>{if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
 await page.goto('http://127.0.0.1:5173/?qa=1&audit=1&seed=42');await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const start=Date.now();let final;
 while(Date.now()-start<100000){
  const s=await page.evaluate(()=>window.__MOPZANIA_QA__());final=s;
  if(!samples.length||s.elapsed-samples.at(-1).elapsed>1000)samples.push({elapsed:s.elapsed,score:s.score,requirements:s.requirements,basket:s.basket,items:s.items,player:s.player});
  const meaning=await page.evaluate(()=>document.querySelector('.capture-meaning')?.getAttribute('data-kind'));if(meaning&&!seen.has(meaning)){seen.add(meaning);await page.screenshot({path:`${dir}/meaning-${meaning}.png`});}
  if(s.missionState==='PLAYING'){
   const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+36<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0];
   const bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+36<s.basket.y+12&&i.y+36>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);
   let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;
   if(target!==undefined){const box=await page.locator('#game canvas').boundingBox();await page.mouse.move(box.x+(target-(s.basket.x-s.x))/1920*box.width,box.y+box.height*.7);}
  }
  if(s.missionState==='RESULTS')break;await page.waitForTimeout(45);
 }
 assert.equal(final.missionState,'RESULTS');assert.equal(final.result.complete,true);assert.equal(final.elapsed,60000);assert.equal(errors.length,0);assert.equal(seen.size,4);
 const sources=await page.locator('.result-requirements img').evaluateAll(images=>images.map(i=>i.getAttribute('src')));
 const catalog=await (await page.request.get('http://127.0.0.1:5173/data/object-catalog.json')).json();const requirements=catalog.objects.filter(d=>d.category==='requirement');assert.deepEqual(sources,requirements.map(d=>'/'+d.image));
 await page.screenshot({path:`${dir}/results-canonical-icons.png`});
 const report={method:'Real-time mouse inputs; read-only QA observations; returning anonymous tutorial preference; no state/score/time injection',realDurationMs:Date.now()-start,firstCaptureMeanings:[...seen],sources,final,samples,errors};await writeFile(`${dir}/full-round.json`,JSON.stringify(report,null,2));console.log(JSON.stringify({elapsed:final.elapsed,complete:final.result.complete,score:final.score,meanings:[...seen],errors}));
}finally{await browser.close();}
