import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import {strict as assert} from 'node:assert';
import {readFile} from 'node:fs/promises';
const server=await createServer({configFile:false,server:{host:'127.0.0.1'},optimizeDeps:{noDiscovery:true,include:['phaser']}});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const page=await browser.newPage();
 page.setDefaultTimeout(6000);
 await page.route('**/fixture.html*',r=>r.fulfill({contentType:'text/html',body:'<div id="ui"></div>'}));
 await page.route('**/data.json',async r=>{
  await new Promise(resolve=>setTimeout(resolve,180));
  await r.fulfill({json:{ok:true}});
 });
 const url=server.resolvedUrls.local[0]+'fixture.html';
 for(const enabled of [false,true]){
  await page.goto(url+(enabled?'?perf=1':''));
  await page.evaluate(async()=>{
   await import('/src/bridge42b/WholeSceneCinema.ts');
   const {installMonitor}=await import('/src/performance/Monitor.ts');
   const {loadingPanel}=await import('/src/loading/LoadingPanel.ts');
   const Phaser=window.Phaser;
   const root=document.querySelector('#ui');
   const game=new Phaser.Game({type:Phaser.CANVAS,width:320,height:200,audio:{noAudio:true},scene:{
    key:'Test',
    preload(){loadingPanel(this,root,'Boot');this.load.json('example','data.json');},
    create(){
     root.replaceChildren();
     this.textures.createCanvas('canvas-demo',512,512);
     const buffer=new ArrayBuffer(1048576);
     this.cache.binary.add('buffer',buffer);
     this.cache.binary.add('view',new Uint8Array(buffer));
     this.cache.audio.add('audio',new AudioBuffer({length:48000,sampleRate:48000,numberOfChannels:2}));
     window.loaded=true;
    }
   }});
   window.game=game;
   installMonitor(game);
  });
  await page.waitForFunction(()=>window.loaded);
  const panel=page.locator('#mop-perf');
  if(!enabled){assert.equal(await panel.count(),0);continue;}
  await page.waitForFunction(()=>document.querySelector('#mop-perf strong')?.textContent.includes('FPS'));
  await page.keyboard.press('F8');assert.equal(await panel.isVisible(),false);
  await page.keyboard.press('F8');assert.equal(await panel.isVisible(),true);
  const download=page.waitForEvent('download');
  await page.keyboard.press('Shift+F8');
  const report=JSON.parse(await readFile(await (await download).path(),'utf8'));
  assert.equal(report.load.stage,'Boot');
  assert.equal(report.load.files,1);
  assert.ok(report.load.durationMs>=150);
  assert.equal(report.load.cancelled,false);
  assert.equal(report.scene,'Test');
  assert.equal(report.memory.rgba,1048576);
  assert.equal(report.memory.binary,1048576);
  assert.equal(report.memory.audio,384000);
  assert.equal(report.memory.estimatedBytes,2481152);
  assert.equal(report.history.length,1);
  assert.ok(report.fps>0);
  await page.evaluate(()=>window.game.destroy(true));
  await panel.waitFor({state:'detached'});
  console.log('PASS',report.memory);
 }
}finally{await browser?.close();await server.close();}
