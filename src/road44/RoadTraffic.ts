import type Phaser from 'phaser';
import {WholePoseActor,type WholePose} from '../animation/WholePoseActor';
import {VehiclePath,mappedVehiclePoint} from '../animation/VehicleGeometry';
import {validateTrafficManifest,type TrafficPose} from './TrafficModel';
type Pose=WholePose&{readonly sourcePose:TrafficPose};

/** Two first journeys on the shared whole-pose clock, followed by visible arrivals. */
export class RoadTraffic {
 private readonly data;
 private readonly actors:WholePoseActor<Pose>[]=[];
 private readonly shadows:Phaser.GameObjects.Image[]=[];
 private started=false;private overview=false;private disposed=false;
 constructor(scene:Phaser.Scene,raw:unknown){
  this.data=validateTrafficManifest(raw);
  for(const vehicle of this.data.vehicles){
   this.shadows.push(scene.add.image(0,0,'bridge42-environment','environment-11').setAlpha(.4).setVisible(false));
   const curves=new Map(vehicle.poses.map(p=>[p.id,new VehiclePath(p.path)]));
   const poses:readonly Pose[]=vehicle.poses.map((p,i)=>({id:p.id,path:this.data.pages.find(page=>page.key===p.page)!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:7,label:p.label,complete:i===vehicle.poses.length-1,page:p.page,frame:p.frame,pivot:p.pivot,bounds:p.bounds,sourcePose:p}));
   this.actors.push(new WholePoseActor(scene,poses,vehicle.scale,'road44-whole-'+vehicle.id,4,(p,progress)=>curves.get(p.id)!.at(progress),(_p,index)=>{if(index===0)scene.events.emit('cinema-operation','road-'+vehicle.id+'-departing');if(index===11)scene.events.emit('cinema-operation','road-'+vehicle.id+'-arriving');}));
  }
 }
 get active():boolean{return this.started;}
 get foregroundOcclusions(){return this.data.foregroundOcclusions;}
 get complete():boolean{return this.started&&this.actors.every(actor=>actor.done);}
 get label():string{return this.complete?'¡Llegamos! ¡Ahora las familias están más cerca!':this.actors[1]!.active?'¡Una familia llega a su destino!':'¡El minibús conecta la escuela con la comunidad!';}
 start():void{if(this.started||this.disposed)return;this.started=true;this.actors[0]!.start();this.actors[1]!.presentParked();}
 setPaused(value:boolean):void{for(const actor of this.actors)actor.setPaused(value);}
 update(delta:number):void{
  if(!this.started||this.disposed||this.overview)return;
  for(const [i,actor] of this.actors.entries()){
   actor.update(delta);const depth=4+actor.anchor[1]/10000;actor.sprite.setDepth(depth);
   const wheels=actor.pose.sourcePose.wheels,width=(Math.max(...wheels.map(p=>p[0]))-Math.min(...wheels.map(p=>p[0])))*actor.scale+20;
   this.shadows[i]!.setPosition(actor.anchor[0],actor.anchor[1]+1).setDisplaySize(width,Math.max(5,width*.1)).setDepth(depth-.01).setVisible(actor.sprite.visible);
  }
  if(this.actors[0]!.done&&!this.actors[1]!.active)this.actors[1]!.start();
 }
 presentOverview(layout:{scale:number;offset:readonly[number,number]}):void{
  if(this.overview||!this.complete)return;this.overview=true;
  // One static results layout of the entire completed world; never vehicle motion.
  for(const [i,actor] of this.actors.entries()){
   const s=actor.sprite,shade=this.shadows[i]!,scale=layout.scale,[x,y]=layout.offset;s.setPosition(s.x*scale+x,s.y*scale+y).setScale(actor.scale*scale);
   shade.setPosition(shade.x*scale+x,shade.y*scale+y).setDisplaySize(shade.displayWidth*scale,shade.displayHeight*scale);
  }
 }
 diagnostics():Record<string,unknown>{return{active:this.started,complete:this.complete,overview:this.overview,vehicles:this.actors.map((actor,i)=>{const p=actor.pose.sourcePose,s=actor.sprite;return{id:this.data.vehicles[i]!.id,lane:this.data.vehicles[i]!.lane,active:actor.active,complete:actor.done,visible:s.visible,frame:s.frame.name,poseIndex:actor.displayedIndex,drawnFrames:actor.drawnFrames,expectedFrames:12,rotation:s.rotation,scaleX:s.scaleX,scaleY:s.scaleY,flipX:s.flipX,anchor:[...actor.anchor],visibleBounds:actor.visibleBounds,wheels:p.wheels.map(point=>mappedVehiclePoint(actor.anchor,p,point,actor.scale)),drawAcknowledgement:'post-render',playback:actor.diagnostics()};})};}
 destroy():void{if(this.disposed)return;this.disposed=true;for(const actor of this.actors)actor.destroy();for(const shadow of this.shadows)shadow.destroy();}
}
