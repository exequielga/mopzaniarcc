import type Phaser from 'phaser';
import {ArcadeSession,type ArcadeLaunch} from './ArcadeSession';
import {ArcadeLeaderboard} from './ArcadeLeaderboard';
export interface ExhibitionSettings {enabled:boolean;attract:boolean;ranking:boolean;menuSeconds:number;resultsSeconds:number;idleSeconds:number;musicVolume:number;effectsVolume:number;reducedMotion:boolean;controls:'auto'|'keyboard'|'touch';}
const defaults:ExhibitionSettings={enabled:false,attract:true,ranking:true,menuSeconds:30,resultsSeconds:20,idleSeconds:90,musicVolume:.3,effectsVolume:.45,reducedMotion:false,controls:'auto'};
const KEY='mopzania.exhibition.v1';
let memory:ExhibitionSettings|undefined;
const bound=(v:unknown,base:number,min:number,max:number)=>typeof v==='number'&&Number.isFinite(v)?Math.max(min,Math.min(max,v)):base;
export function exhibitionSettings():ExhibitionSettings{
 if(memory)return{...memory};
 try{const r=JSON.parse(localStorage.getItem(KEY)??'{}') as Partial<ExhibitionSettings>;return{enabled:r?.enabled===true,attract:r?.attract!==false,ranking:r?.ranking!==false,menuSeconds:bound(r?.menuSeconds,30,10,300),resultsSeconds:bound(r?.resultsSeconds,20,10,120),idleSeconds:bound(r?.idleSeconds,90,15,300),musicVolume:bound(r?.musicVolume,.3,0,1),effectsVolume:bound(r?.effectsVolume,.45,0,1),reducedMotion:r?.reducedMotion===true,controls:r?.controls==='keyboard'||r?.controls==='touch'?r.controls:'auto'};}catch{return{...defaults};}
}
export function saveExhibition(value:ExhibitionSettings):void{memory={...value};try{localStorage.setItem(KEY,JSON.stringify(value));}catch{/* The current session keeps the selected settings. */}}
export function currentArcade(scene:Phaser.Scene):ArcadeSession|undefined{return scene.registry.get('mopzania-run') as ArcadeSession|undefined;}
export function beginArcade(scene:Phaser.Scene):ArcadeSession{const old=currentArcade(scene);old?.end('abandoned');const run=new ArcadeSession(crypto.randomUUID());scene.registry.set('mopzania-run',run);return run;}
export function resolveArcade(scene:Phaser.Scene,mode:ArcadeLaunch|undefined):ArcadeSession|undefined{
 if(!mode)return;const run=currentArcade(scene);if(!run||run.id!==mode.runId||run.stage!==mode.stage||run.state!=='loading')throw Error('La sesión del desafío ya no está disponible');return run;
}
export function arcadeLeaderboard(scene:Phaser.Scene):ArcadeLeaderboard{
 let board=scene.registry.get('mopzania-ranking') as ArcadeLeaderboard|undefined;
 if(!board){let store:Storage|undefined;try{store=localStorage;}catch{/* Use memory. */}board=new ArcadeLeaderboard(store,new URLSearchParams(location.search).get('qa')==='1'?'mopzania.arcade.qa.v1':'mopzania.arcade.v1');scene.registry.set('mopzania-ranking',board);}return board;
}
/** Counts only eligible, focused interactive time. Scene suspension and explicit
 * ineligible states cannot contribute loading/cinematic/transition time. */
export class ExhibitionIdle {
 elapsed=0;private focused=true;private readonly abort=new AbortController();
 constructor(private readonly activity:()=>void=()=>{}){
  const reset=()=>{this.elapsed=0;activity();};
  document.addEventListener('pointerdown',reset,{signal:this.abort.signal});document.addEventListener('keydown',reset,{signal:this.abort.signal});
  window.addEventListener('blur',()=>{this.focused=false;},{signal:this.abort.signal});window.addEventListener('focus',()=>{this.focused=true;},{signal:this.abort.signal});
 }
 tick(delta:number,eligible:boolean):number{if(eligible&&this.focused&&!document.hidden&&!document.querySelector('dialog[open],.orientation-dialog[open]'))this.elapsed+=Math.max(0,Math.min(1000,delta));return this.elapsed;}
 reset():void{this.elapsed=0;this.activity();}
 destroy():void{this.abort.abort();}
}
