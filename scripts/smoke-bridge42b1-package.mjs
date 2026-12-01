import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const arg=process.argv.find(a=>a.startsWith('--root='));assert(arg,'Missing extracted dist --root');
const root=resolve(arg.slice(7));assert(root.startsWith(resolve('test-results')+sep),'Extraction must stay in workspace test-results');
const dir='docs/reconstruction/bridge-4-2b-1/evidence/package';await mkdir(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.ttf':'font/ttf','.svg':'image/svg+xml'};
const server=createServer(async(req,res)=>{try{const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);assert(p.startsWith('/revision-b1/'));const target=resolve(root,p.slice('/revision-b1/'.length)||'index.html');assert(target.startsWith(root+sep));const bytes=await readFile(target);res.writeHead(200,{'Content-Type':mime[extname(target)]??'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(done=>server.listen(0,'127.0.0.1',done));const base=`http://127.0.0.1:${server.address().port}/revision-b1/`;
const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],requests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{requests.push({url:r.url(),status:r.status()});if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.route('**/*',route=>{assert.equal(new URL(route.request().url()).hostname,'127.0.0.1');return route.continue();});
try{
 await page.goto(base);await page.locator('#play').waitFor();await page.screenshot({path:dir+'/normal-menu.png'});await page.locator('#how-to').click();await page.getByRole('dialog').waitFor();await page.locator('#understood').click();
 await page.goto(base+'?qa=1&audit=1&seed=42');await page.locator('#play').waitFor();await page.locator('#sound').click();await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__()),initial=await read();await page.keyboard.down('ArrowRight');await page.waitForTimeout(450);await page.keyboard.up('ArrowRight');
 const moved=await read();assert(moved.x>initial.x+200);assert.equal(moved.player.scaleX,1.25);await page.screenshot({path:dir+'/gameplay.png'});
 await page.keyboard.press('p');const paused=await read();await page.waitForTimeout(5100);const after=await read();for(const key of ['player','worldState','elapsed','remaining','items','audio'])assert.deepEqual(after[key],paused[key],key+' changed during pause');await page.screenshot({path:dir+'/pause.png'});await page.keyboard.press('p');
 const began=Date.now();let final;
 while(Date.now()-began<85000){const s=await read();final=s;assert.deepEqual(s.components,[]);assert.equal(s.world.cinema.trafficEnabled,false);if(s.missionState==='RESULTS')break;
  if(s.missionState==='PLAYING'){const good=s.items.filter(i=>!['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y-3).sort((a,b)=>a.arrivalAt-b.arrivalAt)[0],bad=s.items.find(i=>['banana','calcetin','lata','pez'].includes(i.kind)&&i.y+42<s.basket.y+12&&i.y+42>s.basket.y-120&&Math.abs(i.x-s.basket.x)<110);let target=good?.x;if(bad&&(!good||good.arrivalAt-bad.arrivalAt>300))target=bad.x<960?bad.x+240:bad.x-240;if(target!==undefined){const b=await page.locator('#game canvas').boundingBox();await page.mouse.move(b.x+(target-(s.basket.x-s.x))/1920*b.width,b.y+b.height*.7);}}
  await page.waitForTimeout(55);
 }
 assert.equal(final.missionState,'RESULTS');assert.equal(final.result.complete,true);assert.equal(final.elapsed,60000);assert.equal(final.constructionCount,1);assert(final.history.includes('VICTORY'));assert(final.history.includes('CONSTRUCTION'));assert(!final.history.includes('CONSTRUCTION_UNAVAILABLE'));assert.equal(final.world.cinema.complete,true);assert.equal(final.world.cinema.displayedFrames.length,45);assert.equal(final.world.cinema.frameId,final.world.cinema.finalFrameId);await page.screenshot({path:dir+'/requirements-results.png'});
 await page.locator('#retry-round').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().score===0);const reset=await read();assert.equal(reset.elapsed,0);
 await page.keyboard.press('p');await page.locator('#pause-home').click();await page.locator('#play').waitFor();assert.deepEqual(errors,[]);
 const report={root,base,method:'Clean extracted distribution served beneath a relative prefix. Normal public menu/manual instructions; ordinary controls, five-second real pause, actual 60-second round, complete bridge construction, retry and menu return. QA observes state only.',initial,moved,paused,final,reset,requests,errors};await writeFile(dir+'/CLEAN_BROWSER.json',JSON.stringify(report,null,2));console.log(JSON.stringify({requests:requests.length,errors,elapsed:final.elapsed,score:final.score,completeRequirements:final.result.complete,constructedBridge:final.world.cinema.complete,trafficEnabled:false,pauseDelta:after.elapsed-paused.elapsed}));
}finally{await browser.close();await new Promise(done=>server.close(done));}
