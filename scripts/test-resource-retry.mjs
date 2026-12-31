import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';
const server=await createServer({configFile:false,server:{host:'127.0.0.1'},
 optimizeDeps:{noDiscovery:true,include:['phaser']}});
let browser;
try {
 await server.listen();
 browser=await chromium.launch({executablePath:process.env.CHROMIUM_PATH});
 const page=await browser.newPage();
 const requests={};
 await page.route('**/fixture.html',r=>r.fulfill({contentType:'text/html',body:'<body></body>'}));
 await page.route('**/fixture/*.json',r=>{
  const id=r.request().url().split('/').pop().split('.')[0];
  requests[id]=(requests[id]??0)+1;
  if(id==='network'&&requests[id]===1)return r.abort();
  const status=id==='missing'?404:id==='permanent'||(id==='slow'&&requests[id]<3)?503:200;
  return r.fulfill({status,json:{id}});
 });
 await page.goto(server.resolvedUrls.local[0]+'fixture.html');
 const result=await page.evaluate(async()=>{
  const {enableResourceRetry}=await import('/src/loading/ResourceRetry.ts');
  await import('/src/bridge42b/WholeSceneCinema.ts');
  const Phaser=window.Phaser;
  return new Promise((resolve,reject)=>{
   const timeout=setTimeout(()=>reject(Error('loader stalled')),10000);
   const errors=[];
   new Phaser.Game({type:Phaser.CANVAS,width:200,height:100,audio:{noAudio:true},scene:{
    preload(){
     enableResourceRetry(this);
     this.load.on('loaderror',file=>errors.push(file.key));
     for(const id of ['ok','slow','network','permanent','missing'])this.load.json(id,'fixture/'+id+'.json');
    },
    create(){
     clearTimeout(timeout);
     resolve({errors:errors.sort(),loaded:['ok','slow','network'].map(id=>this.cache.json.get(id)?.id)});
    }
   }});
  });
 });
 assert.deepEqual(result,{errors:['missing','permanent'],loaded:['ok','slow','network']});
 assert.deepEqual(requests,{ok:1,slow:3,network:2,permanent:3,missing:1});
 console.log('PASS',requests);
} finally { await browser?.close();await server.close(); }
