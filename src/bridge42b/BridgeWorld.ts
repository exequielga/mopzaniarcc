import Phaser from 'phaser';
import {UnbuiltBridgeView} from './UnbuiltBridgeView';
import type {MissionWorld} from '../world/MissionWorld';
import {preferences} from '../settings';
import {registerBridge} from './assets';
import {HERO_GEOMETRY} from './HeroGeometry';
import {sampleWorkerC} from './Crew';

export class BridgeWorld42 implements MissionWorld {
 readonly view:UnbuiltBridgeView;
 readonly shadow:Phaser.GameObjects.Image;
 private elapsed=0;private destroyed=false;
 private readonly truck:Phaser.GameObjects.Sprite;
 private readonly excavator:Phaser.GameObjects.Sprite;
 private readonly walker:Phaser.GameObjects.Sprite;
 private readonly walkerShadow:Phaser.GameObjects.Image;
 private readonly ambient:Phaser.GameObjects.Sprite[]=[];
 constructor(private readonly scene:Phaser.Scene){
  registerBridge(scene);
  scene.add.image(960,540,'bridge42-background').setDisplaySize(1920,1080).setDepth(0).setName('bridge42-landscape');
  this.view=new UnbuiltBridgeView();
  const entity=(x:number,y:number,page:string,frame:string,width:number,depth:number,baseline?:number):Phaser.GameObjects.Sprite=>{
   const s=scene.add.sprite(x,y,page,frame).setDepth(depth);s.setOrigin(.5,baseline===undefined?1:baseline/s.height);s.setScale(width/s.width);return s;
  };
  this.excavator=entity(1675,730,'bridge42-excavator','excavator-00',345,10,490).setName('bridge42-whole-excavator');
  this.truck=entity(1560,545,'bridge42-truck','truck-00',245,8,300).setName('bridge42-whole-truck');
  const man=entity(1300,780,'bridge42-workers','workers-00',178,12,365).play('bridge42-worker-man').setName('bridge42-professional-plan');
  const woman=entity(1395,787,'bridge42-workers','workers-06',178,12,365).play('bridge42-worker-woman').setName('bridge42-professional-conversation');
  const worker=sampleWorkerC(0);
  this.walker=entity(worker.x,worker.y,worker.page,worker.frame,165,12,365).setName('bridge42-professional-walking');
  const shadow=(x:number,y:number,w:number,depth:number):Phaser.GameObjects.Image=>scene.add.image(x,y,'bridge42-environment','environment-11').setDisplaySize(w,w*.19).setAlpha(.6).setDepth(depth);
  this.shadow=shadow(960,HERO_GEOMETRY.groundY,HERO_GEOMETRY.shadowWidth,19);shadow(man.x,man.y,87,11);shadow(woman.x,woman.y,87,11);this.walkerShadow=shadow(worker.x,worker.y,85,11);shadow(1750,732,235,9);
  for(const [x,y,w]of [[130,791,75],[430,710,88],[744,645,64],[970,594,48]] as const){const s=entity(x,y,'bridge42-environment','environment-04',w,3).play('bridge42-river').setAlpha(.28);this.ambient.push(s);}
  if(preferences.reducedMotion){for(const actor of [man,woman,...this.ambient])actor.anims.pause();}
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);
 }
 update(delta:number):void{
  this.elapsed+=delta;
  if(!preferences.reducedMotion){
   // Complete illustrated machinery frames, never articulated image fragments.
   const phase=this.elapsed%6800;
   const index=phase<4800?Math.min(11,Math.floor(phase/400)):0;
   this.excavator.setFrame(`excavator-${String(index).padStart(2,'0')}`);
   const worker=sampleWorkerC(this.elapsed);this.walker.setTexture(worker.page,worker.frame).setPosition(worker.x,worker.y);this.walkerShadow.setPosition(worker.x,worker.y);
  }
  this.scene.registry.set('ambient-time',this.elapsed);
 }
 construction(time:number):void{this.view.construct(time);}
 diagnostics():{environment:string;layers:number;components:number;cinema:{status:string;complete:boolean;trafficEnabled:boolean;assembledBridgeParts:number};worksite:{truckParked:boolean;truckX:number;truckY:number;workerC:ReturnType<typeof sampleWorkerC>;machineGroundY:number}}{return{environment:'bridge',layers:8,components:0,cinema:{status:this.view.availability,complete:false,trafficEnabled:false,assembledBridgeParts:0},worksite:{truckParked:true,truckX:this.truck.x,truckY:this.truck.y,workerC:sampleWorkerC(this.elapsed,preferences.reducedMotion),machineGroundY:this.excavator.y}};}
 destroy():void{if(this.destroyed)return;this.destroyed=true;this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);}
}
