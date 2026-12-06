// Reproducible isolated authoring review. Never represents a played round.
import {chromium} from '@playwright/test';
import {mkdir,writeFile} from 'node:fs/promises';
import assert from 'node:assert/strict';
const root='docs/evidencias/water45/authoring';await mkdir(root,{recursive:true});
await writeFile(root+'/ceremony-review.html',`<!doctype html><html lang="es"><meta charset="utf-8"><title>Revisión de autoría de Agua · no es una partida</title><style>html,body{margin:0;background:#10234d}#game{width:100vw;height:100vh}aside{position:fixed;z-index:10;left:12px;top:12px;padding:8px 16px;color:white;background:#10234dcc;font:16px sans-serif}button{font:inherit;padding:8px}</style><aside>REVISIÓN DE AUTORÍA · NO ES UNA PARTIDA <button id="pause">Pausar</button> <button id="start">Iniciar revisión</button></aside><div id="game"></div><script type="module">
import Phaser from 'phaser';
import {loadIllustratedActors} from '/src/bridge42b/assets.ts';
import {BridgePlayer} from '/src/bridge42b/BridgePlayer.ts';
import {CeremonyDirector} from '/src/water45/CeremonyDirector.ts';
import {WholeSceneCinema,loadCinema} from '/src/bridge42b/WholeSceneCinema.ts';
const query=new URLSearchParams(location.search),speed=Number(query.get('speed')??1),film=query.get('mode')==='film';let director,view,elapsed=0,paused=false;
class Review extends Phaser.Scene{
 preload(){this.load.setBaseURL(location.origin+'/');if(film){this.load.image('authoring-background','assets/water45/terrain.webp');this.load.once('filecomplete-json-authoring-film',(_k,_t,data)=>loadCinema(this,data));this.load.json('authoring-film','assets/water45/manifest.json');}else{loadIllustratedActors(this);this.load.image('authoring-background','assets/water45/master.webp');this.load.once('filecomplete-json-authoring-ceremony',(_k,_t,data)=>{for(const page of data.pages)this.load.atlas(page.key,page.image,page.data);});this.load.json('authoring-ceremony','assets/water45/ceremony.json');}}
 create(){this.anims.globalTimeScale=speed;this.add.image(960,540,'authoring-background').setDisplaySize(1920,1080);if(film)view=new WholeSceneCinema(this,this.cache.json.get('authoring-film'),()=>{});else{const hero=new BridgePlayer(this,430);director=new CeremonyDirector(this,this.cache.json.get('authoring-ceremony'));document.querySelector('#start').onclick=()=>{director.start(hero.sprite);document.querySelector('#start').hidden=true;};}window.__WATER_AUTHORING__=()=>film?view.diagnostics():director.diagnostics();document.querySelector('#pause').onclick=()=>{paused=!paused;director?.setPaused(paused);document.querySelector('#pause').textContent=paused?'Reanudar':'Pausar';};}
 update(_t,delta){if(paused)return;elapsed+=delta*speed;view?.construct(elapsed);director?.update(delta*speed);}
}
new Phaser.Game({type:Phaser.AUTO,parent:'game',width:1920,height:1080,backgroundColor:'#10234d',scale:{mode:Phaser.Scale.FIT,autoCenter:Phaser.Scale.CENTER_BOTH},scene:Review});
</script></html>`);
const browser=await chromium.launch({channel:'chrome',headless:true}),reports=[];
try{for(const speed of [1,.5]){
 const page=await browser.newPage({viewport:{width:1920,height:1080}}),errors=[],stages=new Set();page.on('pageerror',e=>errors.push(e.message));
 await page.route('**/*',r=>{assert.equal(new URL(r.request().url()).hostname,'127.0.0.1');return r.continue();});
 await page.goto('http://127.0.0.1:5173/'+root+'/ceremony-review.html?mode=film&speed='+speed);await page.waitForFunction(()=>window.__WATER_AUTHORING__?.().ready);
 const began=Date.now();let final,paused=false;
 while(Date.now()-began<55000){final=await page.evaluate(()=>window.__WATER_AUTHORING__());
  if(speed===1&&!stages.has(final.visualStage)){stages.add(final.visualStage);await page.screenshot({path:root+'/film-stage-'+final.visualStage+'.png'});}
  if(!paused&&final.displayedFrames.length>20){paused=true;await page.locator('#pause').click();const held=await page.evaluate(()=>window.__WATER_AUTHORING__());await page.waitForTimeout(500);assert.deepEqual(await page.evaluate(()=>window.__WATER_AUTHORING__()),held);await page.locator('#pause').click();}
  if(final.complete)break;await page.waitForTimeout(40);
 }
 assert(final.complete);assert.equal(final.displayedFrames.length,60);assert.equal(new Set(final.displayedFrames).size,60);assert.equal(final.visualStage,7);assert.deepEqual(errors,[]);
 reports.push({speed,wallMs:Date.now()-began,method:'Actual isolated Phaser authoring playback; not gameplay or victory evidence',final,errors});await page.close();
}}finally{await browser.close();}
await writeFile(root+'/film-review.json',JSON.stringify(reports,null,2)+'\n');console.log(JSON.stringify(reports.map(r=>({speed:r.speed,wallMs:r.wallMs,frames:r.final.displayedFrames.length,errors:r.errors}))));
await import('./review-water45-actors.mjs');
