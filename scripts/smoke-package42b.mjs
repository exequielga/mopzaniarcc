import {createServer} from 'node:http';
import {readFile,mkdir,writeFile} from 'node:fs/promises';
import {resolve,sep,extname} from 'node:path';
import {chromium} from '@playwright/test';
const arg=process.argv.find(a=>a.startsWith('--root='));if(!arg)throw Error('Missing extracted dist --root');
const root=resolve(arg.slice(7));if(!root.startsWith(resolve('test-results')+sep))throw Error('Package test root must stay in workspace test-results');
const dir='docs/reconstruction/bridge-4-2b/evidence/package';await mkdir(dir,{recursive:true});
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webp':'image/webp','.png':'image/png','.json':'application/json','.wav':'audio/wav','.mp3':'audio/mpeg','.ogg':'audio/ogg','.ttf':'font/ttf'};
const server=createServer(async(req,res)=>{try{const p=decodeURIComponent(new URL(req.url,'http://127.0.0.1').pathname);if(!p.startsWith('/revision/'))throw Error('Outside mount');const target=resolve(root,p.slice('/revision/'.length)||'index.html');if(!target.startsWith(root+sep))throw Error('Outside root');const bytes=await readFile(target);res.writeHead(200,{'Content-Type':mime[extname(target)]??'application/octet-stream'});res.end(bytes);}catch{res.writeHead(404);res.end('Not found');}});
await new Promise(done=>server.listen(5182,'127.0.0.1',done));const browser=await chromium.launch({channel:'chrome',headless:true}),page=await browser.newPage({viewport:{width:1280,height:720}}),errors=[],requests=[];
page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});page.on('response',r=>{requests.push({url:r.url(),status:r.status()});if(r.status()>=400)errors.push(`${r.status()} ${r.url()}`);});
await page.route('**/*',route=>{if(new URL(route.request().url()).hostname!=='127.0.0.1')throw Error('External request');return route.continue();});
try{
 await page.goto('http://127.0.0.1:5182/revision/?qa=1&audit=1&seed=42');await page.locator('#play').waitFor({timeout:30000});await page.screenshot({path:`${dir}/menu.png`});await page.locator('#sound').click();await page.locator('#play').click();await page.waitForFunction(()=>window.__MOPZANIA_QA__?.().missionState==='PLAYING');
 const read=()=>page.evaluate(()=>window.__MOPZANIA_QA__());const initial=await read();await page.keyboard.down('ArrowRight');await page.waitForTimeout(600);await page.keyboard.up('ArrowRight');const moved=await read();if(moved.x<initial.x+250||moved.player.scaleX!==1)throw Error('Movement/scale failed');await page.screenshot({path:`${dir}/gameplay.png`});
 await page.keyboard.press('p');const before=await read();await page.screenshot({path:`${dir}/pause.png`});await page.waitForTimeout(5100);const after=await read();for(const key of ['player','worldState','elapsed','remaining','items','audio'])if(JSON.stringify(before[key])!==JSON.stringify(after[key]))throw Error('Paused state changed: '+key);
 await page.keyboard.press('p');await page.waitForTimeout(300);const resumed=await read();if(resumed.elapsed<=after.elapsed||!resumed.audio.sounds.some(s=>s.key==='bridge42-music'&&s.playing))throw Error('Resume/music failed');
 const report={root,mount:'http://127.0.0.1:5182/revision/',method:'Clean extracted build served beneath a subpath; normal menu, real keyboard, real five-second pause, local audio and resume; no score injection',initial,moved,paused:before,resumed,requests,errors};await writeFile(`${dir}/CLEAN_BROWSER.json`,JSON.stringify(report,null,2));if(errors.length)throw Error(errors.join('\n'));console.log(JSON.stringify({requests:requests.length,errors,movement:moved.x-initial.x,pauseMs:after.elapsed-before.elapsed,music:true}));
}finally{await browser.close();await new Promise(done=>server.close(done));}
