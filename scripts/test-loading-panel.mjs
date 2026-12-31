import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const server=await createServer({configFile:false,server:{host:'127.0.0.1'},optimizeDeps:{noDiscovery:true,include:['phaser']}});
let browser, release;
const gate=new Promise(resolve=>release=resolve);
try {
 await server.listen();
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const page=await browser.newPage({viewport:{width:960,height:540}});
 page.setDefaultTimeout(6000);
 await page.route('**/fixture.html',r=>r.fulfill({contentType:'text/html',body:
   '<style>body{margin:0}#ui{position:absolute;inset:0}</style><div id="ui"></div>'}));
 let attempts=0;
 await page.route('**/demo/*.json',async r=>{
  if(r.request().url().endsWith('b.json') && ++attempts===1)return r.fulfill({status:503,json:{}});
  if(r.request().url().endsWith('c.json'))await gate;
  await r.fulfill({json:{ok:true}});
 });
 await page.goto(server.resolvedUrls.local[0]+'fixture.html');
 await page.evaluate(async()=>{
  const {loadingPanel}=await import('/src/loading/LoadingPanel.ts');
  const {enableResourceRetry}=await import('/src/loading/ResourceRetry.ts');
  await import('/src/bridge42b/WholeSceneCinema.ts');
  const root=document.querySelector('#ui');
  const Phaser=window.Phaser;
  window.retried=false;
  new MutationObserver(()=>{if(root.textContent.includes('Reintentando'))window.retried=true;})
    .observe(root,{subtree:true,childList:true});
  new Phaser.Game({type:Phaser.CANVAS,width:32,height:32,audio:{noAudio:true},scene:{
   preload(){
    enableResourceRetry(this);
    loadingPanel(this,root,'MissionLoader',{name:'Un puente para Chile',environment:'bridge'});
    for(const id of ['a','b','c'])this.load.json(id,'demo/'+id+'.json');
   },
   create(){window.finished=true;}
  }});
 });
 await page.waitForFunction(()=>window.retried&&document.querySelector('strong')?.textContent==='66 %');
 assert.equal(await page.locator('.work-count').textContent(),'2 de 3 recursos revisados');
 assert.equal(await page.locator('[role=status]').textContent(),'Cargando la obra');
 for(const [width,height] of [[960,540],[390,844],[844,390],[1920,1080]]){
  await page.setViewportSize({width,height});
  assert(await page.locator('.work-card').evaluate(el=>{
   const r=el.getBoundingClientRect();
   return r.top>=0&&r.bottom<=innerHeight&&el.scrollWidth<=el.clientWidth+1;
  }));
 }
 assert.equal(await page.locator('strong').textContent(),'66 %');
 release();
 await page.waitForFunction(()=>window.finished);
 assert.equal(await page.locator('strong').textContent(),'100 %');
 assert.equal(attempts,2);
 console.log('PASS: progress, retry, four viewports, completion');
} finally { release();await browser?.close();await server.close(); }
