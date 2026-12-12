import type Phaser from 'phaser';
import {CeremonialWorksite} from '../ceremony/CeremonialWorksite';
import {roadCinema,ROAD_TRAFFIC_KEY} from './assets';
import {RoadTraffic} from './RoadTraffic';

/** Road policy and first journeys on the common illustrated worksite. */
export class IllustratedRoadWorld extends CeremonialWorksite {
 constructor(scene:Phaser.Scene){
  const traffic=new RoadTraffic(scene,scene.cache.json.get(ROAD_TRAFFIC_KEY));
  super(scene,roadCinema(scene),{environment:'road',backgroundKey:'road44-background',initialMachines:{excavator:[690,748,345],truck:[1300,710,280],hideAtStage:1}},'road','traffic',traffic,view=>{for(const item of traffic.foregroundOcclusions)view.addFinalForeground('road44-'+item.id,[item.polygon],6);});
 }
}
