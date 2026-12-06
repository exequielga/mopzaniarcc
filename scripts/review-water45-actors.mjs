import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const out='docs/evidencias/water45/authoring/runtime';await mkdir(out,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true}),reports=[];
try{
 for(const speed of [1,.5]){
  const context=await browser.newContext({viewport:{width:1920,height:1080}}),page=await context.newPage(),errors=[],seen=new Set();
  page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{if(r.status()>=400)errors.push(r.status()+' '+r.url());});
  await page.route('**/*',r=>{assert.equal(new URL(r.request().url()).hostname,'127.0.0.1');return r.continue();});
  try{
   await page.goto('http://127.0.0.1:5173/docs/evidencias/water45/authoring/ceremony-review.html?speed='+speed);
   await page.waitForFunction(()=>typeof window.__WATER_AUTHORING__==='function');
   await page.locator('#pause').click();await page.waitForTimeout(600);await page.locator('#pause').click();await page.locator('#start').click();
   const started=Date.now();let last,paused=false;
   while(Date.now()-started<70000){
    last=await page.evaluate(()=>window.__WATER_AUTHORING__());const hero=last.actors.find(a=>a.role==='hero'),child=last.actors.find(a=>a.role==='child');
    const name=hero.phase;if(speed===1&&name&&!seen.has(name)){seen.add(name);await page.screenshot({path:out+'/'+name+'.png'});}
    if(speed===1&&[12,13,14,20].includes(child.frameIndex)&&!seen.has('child-'+child.frameIndex)){seen.add('child-'+child.frameIndex);await page.screenshot({path:out+'/child-'+child.frameIndex+'.png',clip:{x:1150,y:650,width:500,height:400}});}
    if(!paused&&last.waterStarted){paused=true;await page.locator('#pause').click();const held=await page.evaluate(()=>window.__WATER_AUTHORING__());await page.waitForTimeout(700);assert.deepEqual(await page.evaluate(()=>window.__WATER_AUTHORING__()),held);await page.locator('#pause').click();}
    if(last.complete){if(speed===1)await page.screenshot({path:out+'/complete.png'});break;}
    await page.waitForTimeout(30);
   }
   assert(last.complete,'All complete drawings must really render');assert.deepEqual(last.actors.map(a=>a.drawnFrames.length),[84,21,12]);assert.equal(new Set(last.cues.map(c=>c.cue)).size,6);assert.deepEqual(errors,[]);
   const loopFrames={hero:new Set(),community:new Set()};for(let i=0;i<10;i++){const s=await page.evaluate(()=>window.__WATER_AUTHORING__());for(const role of Object.keys(loopFrames))loopFrames[role].add(s.actors.find(a=>a.role===role).frame);await page.waitForTimeout(125);}
   assert(loopFrames.hero.size>1,'Hero must keep a whole-drawing idle loop');assert(loopFrames.community.size>1,'Community must remain animated');
   await page.locator('#pause').click();const frozen=await page.evaluate(()=>window.__WATER_AUTHORING__());await page.waitForTimeout(500);assert.deepEqual(await page.evaluate(()=>window.__WATER_AUTHORING__()),frozen);await page.locator('#pause').click();
   const after=await page.evaluate(()=>window.__WATER_AUTHORING__());assert.deepEqual(after.cues,last.cues);assert.equal(after.drawLog.length,117);assert(after.drawLog.every((f,i,log)=>f.atMs>=0&&(i===0||f.atMs>=log[i-1].atMs)),'Pre-start pauses must not make ceremony timestamps negative');
   reports.push({speed,wallMs:Date.now()-started,method:'Actual Phaser component rendering for AUTHORING review, not gameplay or victory evidence; read-only snapshots, real pause-button clicks.',loopUniqueFrames:{hero:loopFrames.hero.size,community:loopFrames.community.size},final:after,errors});
  }catch(error){await writeFile(out+'/failure.json',JSON.stringify({speed,errors,error:String(error)},null,2));await page.screenshot({path:out+'/failure.png'});console.error(JSON.stringify({speed,errors}));throw error;}finally{await context.close();}
 }
 await writeFile(out+'/review.json',JSON.stringify(reports,null,2));console.log(JSON.stringify(reports.map(r=>({speed:r.speed,wallMs:r.wallMs,drawn:r.final.actors.map(a=>a.drawnFrames.length),errors:r.errors}))));
}finally{await browser.close();}
