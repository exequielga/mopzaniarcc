import type Phaser from 'phaser';
import {IllustratedWorksite,type IllustratedWorksiteConfig} from '../bridge42b/CinemaBridgeWorld';
import {MissionCeremonyDirector} from './MissionCeremonyDirector';
import {CEREMONY_MISSIONS,CEREMONY_RESULT_CREW,type CeremonySite} from './MissionCeremonyManifest';
import type {CeremonyOperation} from './MissionCeremonyModel';
import type {WholeSceneCinema} from '../bridge42b/WholeSceneCinema';

/** Shared integration only; each operation retains its original renderer/path. */
export class CeremonialWorksite extends IllustratedWorksite {
 private readonly ceremony:MissionCeremonyDirector;
 private resultsPresented=false;
 constructor(scene:Phaser.Scene,raw:unknown,config:IllustratedWorksiteConfig,private readonly site:CeremonySite,private readonly operationKey:string,private readonly operation:CeremonyOperation,private readonly prepareOperation?:(view:WholeSceneCinema)=>void){
  super(scene,raw,config);this.ceremony=new MissionCeremonyDirector(scene,site,operation);
 }
 get readyForVictory():boolean{return this.view.complete&&this.ceremony.complete;}
 get constructionLabel():string{return this.ceremony.active?this.ceremony.label:this.view.label;}
 get inaugurationMessage():string|undefined{return this.ceremony.active?CEREMONY_MISSIONS[this.site].benefit:undefined;}
 startInauguration(hero:Phaser.GameObjects.Sprite):void{
  if(!this.view.complete)throw new Error('La inauguración espera todos los dibujos de construcción');
  if(!this.ceremony.active)this.prepareOperation?.(this.view);
  this.ceremony.start(hero);
 }
 override update(delta:number):void{super.update(delta);this.ceremony.update(delta);if(this.ceremony.active){this.shadow.setVisible(false);this.setCeremonyCrew(this.ceremony.phase==='celebration'||this.ceremony.phase==='recognition');}}
 override setPaused(value:boolean):void{super.setPaused(value);this.ceremony.setPaused(value);}
 override presentResults(hero:Phaser.GameObjects.Sprite):void{
  if(this.resultsPresented||!this.readyForVictory)return;this.resultsPresented=true;
  const layout=this.presentResultsOverview(hero,CEREMONY_MISSIONS[this.site].caption,CEREMONY_RESULT_CREW);this.operation.presentOverview?.(layout);this.ceremony.presentResults();
 }
 override diagnostics():ReturnType<IllustratedWorksite['diagnostics']>&{ceremony:Record<string,unknown>;readyForVictory:boolean;resultsPresented:boolean}{return{...super.diagnostics(),[this.operationKey]:this.operation.diagnostics(),ceremony:this.ceremony.diagnostics(),readyForVictory:this.readyForVictory,resultsPresented:this.resultsPresented};}
 override destroy():void{this.ceremony?.destroy();super.destroy();}
}
