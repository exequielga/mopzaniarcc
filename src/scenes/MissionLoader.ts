import {openOffice} from '../registro/Office';
import {loadingPanel} from '../loading/LoadingPanel';
import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from'phaser';
import{ART}from'../art';
import {queueGameplay, prepareGameplay} from './Preload';
import{MissionSystem}from'../missions/MissionSystem';
import type{MissionConfig}from'../missions/MissionSystem';
import{difficultyId}from'../gameplay/DifficultySystem';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{ui}from'../ui';
import{loadBridge}from'../bridge42b/assets';
import{loadMissionCeremony}from'../ceremony/MissionCeremonyManifest';
import{loadAirport,releaseAirport}from'../airport43/assets';
import{loadRoad,releaseRoad}from'../road44/assets';
import{loadWater,releaseWater}from'../water45/assets';
import{releaseCinemaCache}from'../bridge42b/WholeSceneCinema';
import{openTutorial,tutorialSeen}from'../education/Tutorial';
import type{GameLaunch,ArcadeLaunch}from'../mopzania/ArcadeSession';
import{resolveArcade}from'../mopzania/Exhibition';
import{exhibitionSettings}from'../mopzania/Exhibition';
import{bindAttractWake}from'../mopzania/AttractCinema';
export class MissionLoader extends Phaser.Scene{
 private retryData: object = {};
 private canRetry = false;
 private mission!:MissionConfig;private difficulty:DifficultyId='constructor';private failures:string[]=[];private previewMode=false;
 private mode:ArcadeLaunch|undefined;
 private attract=false;private attractIndex=0;
 // Showcase and attract mode play immediately and retain blocking preloading.
 get deferCinema():boolean{return !this.previewMode;}
 constructor(){super('MissionLoader');}
 init(data:GameLaunch&{preview?:boolean;attract?:boolean;attractIndex?:number}):void{
  this.retryData={...data};this.canRetry=false;
  const params=new URLSearchParams(window.location.search);this.difficulty=difficultyId(data.difficulty);this.failures=[];
  this.mode=data.mode;
  let id=data.missionId??MissionSystem.next(MissionSystem.lastPlayed).id;
  try{const run=resolveArcade(this,data.mode);if(run)id=run.missionId;}catch{this.failures=['La sesión del desafío ya no está disponible'];}
  this.attract=data.attract===true&&exhibitionSettings().enabled;this.attractIndex=Number.isInteger(data.attractIndex)?Math.max(0,Math.min(3,data.attractIndex!)):0;
  this.previewMode=this.attract||data.preview===true&&params.has('dev');if(this.attract)bindAttractWake(this);
  try{this.mission=params.get('qa')==='1'||this.previewMode?MissionSystem.preview(id):MissionSystem.get(id);}catch{this.failures=['Configuración de misión inválida'];}
 }
 preload():void{
  if(this.failures.length)return;
  this.canRetry=true;
  const previous=this.registry.get('illustrated-mission-cache') as string|undefined;
  if(previous!==this.mission.id){releaseCinemaCache(this);releaseAirport(this);releaseRoad(this);releaseWater(this);}
  this.registry.set('illustrated-mission-cache',this.mission.id);
  enableResourceRetry(this);
  loadingPanel(this,ui,'MissionLoader',this.mission);
    this.load.setBaseURL(import.meta.env.BASE_URL);
  queueGameplay(this, this.mission.environment, this.mission.assets);
  const missing=ART.filter(a=>this.mission.assets.includes(a.key)&&!this.textures.exists(a.key));
  const missingMusic=!this.previewMode&&!['bridge','airport','road','water'].includes(this.mission.environment)&&!this.cache.audio.exists(`music-game-${this.mission.environment}`);
  this.load.on('loaderror',(file:Phaser.Loader.File)=>{if(file.type!=='audio')this.failures.push(String(file.url));});
  if(['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD'].includes(this.mission.id))loadMissionCeremony(this);
  if(this.mission.id==='MISSION_BRIDGE')loadBridge(this);
  if(this.mission.id==='MISSION_AIRPORT')loadAirport(this,message=>this.failures.push(message));
  if(this.mission.id==='MISSION_ROAD')loadRoad(this,message=>this.failures.push(message));
  if(this.mission.id==='MISSION_WATER')loadWater(this,message=>this.failures.push(message));
  for(const asset of missing)if(!['airport43-background','road44-background','water45-background'].includes(asset.key))this.load.image(asset.key,asset.path);
  if(missingMusic)this.load.audio(`music-game-${this.mission.environment}`,`assets/audio/music/game-${this.mission.environment}.wav`);
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.load.off('loaderror'));
 }
 create():void{
  if(this.failures.length){this.scene.start('Error',{failures:this.failures,...(this.canRetry?{retryScene:'MissionLoader',retryData:this.retryData}:{})});return;}
  // Keep the bridge menu cache; discard other mission-specific textures after their scenes stop.
  for(const asset of ART)if(asset.path.includes('/fase4/')&&!['secondary','powerups','recognitions4'].includes(asset.key)&&!this.mission.assets.includes(asset.key)&&this.textures.exists(asset.key))this.textures.remove(asset.key);
  for(const environment of ['bridge','road','water','airport'])if(environment!==this.mission.environment)this.cache.audio.remove(`music-game-${environment}`);
  prepareGameplay(this);
  const start=():void=>{if(!this.previewMode&&!this.mode)MissionSystem.lastPlayed=this.mission.id;this.scene.start(this.previewMode?'Showcase':'Game',{missionId:this.mission.id,difficulty:this.difficulty,...(this.mode?{mode:this.mode}:{}),...(this.attract?{attract:true,attractIndex:this.attractIndex}:{})});};
  // A chapter is completed before starting the game clock or capturing input.
  if(this.mode&&!this.previewMode){
   const run=resolveArcade(this,this.mode)!;
   const office=openOffice(ui,null,this.mission.environment,{
    stage:run.stage,advanced:run.registryAdvanced,setLevel:value=>{run.registryAdvanced=value;}
   });
   let active=true;
   this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{active=false;office.remove();});
   office.addEventListener('close',()=>{
    if(!active)return;
    active=false;
    if(office.returnValue==='play'){start();return;}
    run.end('abandoned');this.scene.start('Mopzania');
   },{once:true});
   return;
  }
  if(!this.previewMode&&!this.mode&&!tutorialSeen())openTutorial(ui,this,{gate:true,play:start,cancel:()=>this.scene.start('Menu')});else start();
 }
}

