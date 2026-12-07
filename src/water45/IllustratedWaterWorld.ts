import type Phaser from 'phaser';
import {IllustratedWorksite} from '../bridge42b/CinemaBridgeWorld';
import {waterCinema,WATER_CEREMONY_KEY} from './assets';
import {CeremonyDirector} from './CeremonyDirector';

export class IllustratedWaterWorld extends IllustratedWorksite {
 private readonly ceremony:CeremonyDirector;private resultsPresented=false;
 constructor(scene:Phaser.Scene){
  super(scene,waterCinema(scene),{environment:'water',backgroundKey:'water45-background',initialMachines:{excavator:[660,735,300],truck:[1050,735,250],hideAtStage:1}});
  this.ceremony=new CeremonyDirector(scene,scene.cache.json.get(WATER_CEREMONY_KEY));
 }
 get readyForVictory():boolean{return this.view.complete&&this.ceremony.complete;}
 get constructionLabel():string{return this.ceremony.active?this.ceremony.label:this.view.label;}
 startInauguration(hero:Phaser.GameObjects.Sprite):void{if(!this.view.complete)throw new Error('El agua espera a que la infraestructura estÃ© terminada');this.ceremony.start(hero);}
 override update(delta:number):void{super.update(delta);this.ceremony.update(delta);if(this.ceremony.active)this.shadow.setVisible(false);}
 override setPaused(value:boolean):void{super.setPaused(value);this.ceremony.setPaused(value);}
 presentResults(hero:Phaser.GameObjects.Sprite):void{if(this.resultsPresented||!this.readyForVictory)return;this.resultsPresented=true;this.presentResultsOverview(hero,'Â¡Agua potable para nuestra comunidad!');this.ceremony.presentResults();}
 override diagnostics():ReturnType<IllustratedWorksite['diagnostics']>&{ceremony:Record<string,unknown>;readyForVictory:boolean;resultsPresented:boolean}{return{...super.diagnostics(),ceremony:this.ceremony.diagnostics(),readyForVictory:this.readyForVictory,resultsPresented:this.resultsPresented};}
 override destroy():void{this.ceremony?.destroy();super.destroy();}
}
