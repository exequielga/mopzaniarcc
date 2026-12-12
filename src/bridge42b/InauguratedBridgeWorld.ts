import type Phaser from 'phaser';
import {cinemaManifest} from './CinemaAssets';
import {CeremonialWorksite} from '../ceremony/CeremonialWorksite';
import {BridgeTruckCrossing} from './BridgeTruckCrossing';
import {BRIDGE_RAIL,BRIDGE_BOOM} from '../animation/VisualIntegration';
export class InauguratedBridgeWorld extends CeremonialWorksite {
 constructor(scene:Phaser.Scene){super(scene,cinemaManifest,{environment:'bridge',backgroundKey:'bridge42-background'},'bridge','crossing',new BridgeTruckCrossing(scene),view=>{view.addFinalForeground('bridge05i8-near-rail',BRIDGE_RAIL,6,'metal');view.addFinalForeground('bridge05i8-crane',BRIDGE_BOOM,6.1,'painted');});}
}
