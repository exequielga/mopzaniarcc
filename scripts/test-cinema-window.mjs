// Standalone integration check with the real Phaser canvas and generated WebP frames.
import {createServer} from 'vite';
import {chromium} from '@playwright/test';
import assert from 'node:assert/strict';

const server = await createServer({configFile:false,server:{host:'127.0.0.1',port:5189},
  optimizeDeps:{noDiscovery:true,include:['phaser']}});
let browser;
try {
  await server.listen();
  browser=await chromium.launch({args:['--enable-unsafe-swiftshader'],executablePath:process.env.CHROMIUM_PATH});
  const page=await browser.newPage();
  page.on('pageerror', e=>console.error(e.message));
  await page.route('**/fixture.html',route=>route.fulfill({contentType:'text/html',body:'<body></body>'}));
  await page.goto(server.resolvedUrls.local[0]+'fixture.html');
  const result=await page.evaluate(async(webgl)=>{
    const {WholeSceneCinema,cinemaCacheKey}=await import('/src/bridge42b/WholeSceneCinema.ts');
    const Phaser=window.Phaser;
    const canvas=document.createElement('canvas');
    canvas.width=1280;canvas.height=720;
    const ctx=canvas.getContext('2d');
    const frames=[],buffers=[];
    for(let i=0;i<45;i++){
      ctx.clearRect(0,0,1280,720);
      ctx.fillStyle='rgb('+i*5+',80,160)';
      ctx.fillRect(i%2?640:0,0,640,720);
      ctx.fillStyle='red';ctx.fillRect(i*20,200,10,10);
      const bytes=await (await new Promise(r=>canvas.toBlob(r,'image/webp',1))).arrayBuffer();
      const hash=await crypto.subtle.digest('SHA-256',bytes);
      buffers.push(bytes);
      frames.push({id:String(i),path:'assets/bridge42b1/'+i+'.webp',
        sha256:Array.from(new Uint8Array(hash),n=>n.toString(16).padStart(2,'0')).join(''),
        holdMs:200,stage:Math.floor(i*8/45),label:'Test',complete:i===44});
    }
    const manifest={version:1,frames,width:1280,height:720,finalFrameId:'44',finalGeometryVerified:true};
    return new Promise((resolve,reject)=>{
      const timeout=setTimeout(()=>reject(Error('Playback timeout')),20000);
      let cinema,elapsed=0,released=false,paused=false;
      const seen=[];
      const original=window.fetch;
      let resume;
      const delay=new Promise(r=>resume=r);
      window.fetch=async(path,...args)=>{
        if(String(path).endsWith('/43.webp')){await delay;return new Response(buffers[43]);}
        return original(path,...args);
      };
      new Phaser.Game({type:webgl?Phaser.WEBGL:Phaser.CANVAS,width:480,height:270,audio:{noAudio:true},scene:{
        create(){
          frames.forEach((f,i)=>{if(i!==43)this.cache.binary.add(cinemaCacheKey(f),buffers[i]);});
          cinema=new WholeSceneCinema(this,manifest,(_,i)=>{
            const context=this.textures.get('bridge-cinema-surface-'+this.sys.settings.key).context;
            if(context.getImageData(i%2?100:900,100,1,1).data[3]!==0)reject(Error('Stale pixel'));
            if(context.getImageData(i%2?900:100,100,1,1).data[3]!==255)reject(Error('Missing pixel'));
            seen.push(i);
          });
        },
        update(){
          if(!cinema)return;
          const d=cinema.diagnostics();
          if(!released){
            if(d.ready||seen.length)reject(Error('Playback before verification'));
            if(d.verifiedFrames===44&&d.decode.resident===4){released=true;resume();}
            return;
          }
          if(!d.ready)return;
          if(seen.length===6&&!paused){
            paused=true;cinema.setPaused(true);cinema.construct(elapsed+200);
            if(cinema.diagnostics().canvasUpdates.length!==6)reject(Error('Pause failed'));
            cinema.setPaused(false);
          }
          cinema.construct(elapsed+=200);
          if(cinema.complete){
            const state=cinema.diagnostics();
            cinema.destroy();cinema=null;
            clearTimeout(timeout);
            resolve({seen,uploads:state.canvasUpdates.length,decoded:state.decode.decoded,
              peak:state.decode.peakReservedRGBABytes,budget:state.decode.budgetBytes});
          }
        }
      }});
    });
  },process.argv.includes('--webgl'));
  assert.deepEqual(result.seen,Array.from({length:45},(_,i)=>i));
  assert.equal(result.uploads,45);
  assert.equal(result.decoded,45);
  assert.ok(result.peak<=result.budget);
  console.log('PASS',result);
} finally {
  await browser?.close();
  await server.close();
}
