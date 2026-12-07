import type Phaser from 'phaser';
import {IllustratedWorksite} from '../bridge42b/CinemaBridgeWorld';
import {airportCinema,AIRPORT_FLIGHT_KEY} from '../airport43/assets';
import {AircraftFlight} from '../airport43/AircraftFlight';

/** Airport presentation on the shared film, actors and construction engine. */
export class AirportWorld extends IllustratedWorksite {
 private readonly flight:AircraftFlight;
 private resultsPresented=false;
 constructor(private readonly airportScene:Phaser.Scene){
  super(airportScene,airportCinema(airportScene),{environment:'airport',backgroundKey:'airport43-background',standaloneMachinery:false});
  this.flight=new AircraftFlight(airportScene,airportScene.cache.json.get(AIRPORT_FLIGHT_KEY));
 }
 get readyForVictory():boolean{return this.view.complete&&this.flight.complete;}
 get constructionLabel():string{return this.flight.active?this.flight.label:this.view.label;}
 override update(delta:number):void{super.update(delta);if(this.view.complete&&!this.flight.active)this.flight.start();this.flight.update(delta);}
 override setPaused(value:boolean):void{super.setPaused(value);this.flight.setPaused(value);}
 presentResults(hero:Phaser.GameObjects.Sprite):void{
  if(this.resultsPresented||!this.readyForVictory)return;this.resultsPresented=true;
  // Reframe the completed terminal into the existing panel's uncovered half.
  this.airportScene.cameras.main.setViewport(0,0,960,1080).setScroll(800,0);
  hero.setScrollFactor(0);this.shadow.setScrollFactor(0);
 }
 override diagnostics():ReturnType<IllustratedWorksite['diagnostics']>&{aircraft:Record<string,unknown>;readyForVictory:boolean;resultsPresented:boolean}{return{...super.diagnostics(),aircraft:this.flight.diagnostics(),readyForVictory:this.readyForVictory,resultsPresented:this.resultsPresented};}
 override destroy():void{this.flight?.destroy();super.destroy();}
}
