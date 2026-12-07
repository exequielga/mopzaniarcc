import type Phaser from 'phaser';
import {IllustratedWorksite} from '../bridge42b/CinemaBridgeWorld';
import {roadCinema,ROAD_TRAFFIC_KEY} from './assets';
import {RoadTraffic} from './RoadTraffic';

/** Road policy and first journeys on the common illustrated worksite. */
export class IllustratedRoadWorld extends IllustratedWorksite {
 private readonly traffic:RoadTraffic;private resultsPresented=false;
 constructor(scene:Phaser.Scene){
  super(scene,roadCinema(scene),{environment:'road',backgroundKey:'road44-background',initialMachines:{excavator:[690,748,345],truck:[1300,710,280],hideAtStage:1}});
  this.traffic=new RoadTraffic(scene,scene.cache.json.get(ROAD_TRAFFIC_KEY));
 }
 get readyForVictory():boolean{return this.view.complete&&this.traffic.complete;}
 get constructionLabel():string{return this.traffic.active?this.traffic.label:this.view.label;}
 override update(delta:number):void{super.update(delta);if(this.view.complete&&!this.traffic.active){for(const item of this.traffic.foregroundOcclusions)this.view.addFinalForeground('road44-'+item.id,[item.polygon],6);this.traffic.start();}this.traffic.update(delta);}
 override setPaused(value:boolean):void{super.setPaused(value);this.traffic.setPaused(value);}
 presentResults(hero:Phaser.GameObjects.Sprite):void{if(this.resultsPresented||!this.readyForVictory)return;this.resultsPresented=true;const layout=this.presentResultsOverview(hero,'Â¡Dos localidades conectadas!');this.traffic.presentOverview(layout);}
 override diagnostics():ReturnType<IllustratedWorksite['diagnostics']>&{traffic:Record<string,unknown>;readyForVictory:boolean;resultsPresented:boolean}{return{...super.diagnostics(),traffic:this.traffic.diagnostics(),readyForVictory:this.readyForVictory,resultsPresented:this.resultsPresented};}
 override destroy():void{this.traffic?.destroy();super.destroy();}
}
