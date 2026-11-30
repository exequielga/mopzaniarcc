import type Phaser from 'phaser';
import type { MissionState } from './MissionFlow';
export type MissionEvent={type:'transition';state:MissionState}|{type:'component-contact';stage:number;x:number;y:number}|{type:'stamp-contact';x:number;y:number};
export function emitMission(scene:Phaser.Scene,event:MissionEvent):void{scene.events.emit('mission-event',event);}
