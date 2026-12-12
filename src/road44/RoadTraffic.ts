import type Phaser from 'phaser';
import {WholePoseActor,type WholePose} from '../animation/WholePoseActor';
import {VehiclePath,mappedVehiclePoint} from '../animation/VehicleGeometry';
import {validateTrafficManifest,type TrafficPose} from './TrafficModel';
import {integratedTraffic,roadPlacement,contactShadow} from '../animation/VisualIntegration';
import {VehicleCalibrationOverlay} from '../animation/VehicleCalibrationOverlay';
type Pose=WholePose&{readonly sourcePose:TrafficPose;readonly index:number};

/** Two first journeys on the shared whole-pose clock, followed by visible arrivals. */
export class RoadTraffic {
 private readonly data;
 private readonly actors:WholePoseActor<Pose>[]=[];
 private readonly shadows:Phaser.GameObjects.Image[]=[];
 private started=false;private overview=false;private disposed=false;
 private paused=false;
 private readonly shadowShape:Phaser.GameObjects.Graphics;
 private readonly shadowMask:Phaser.Display.Masks.GeometryMask;
 private readonly debug:VehicleCalibrationOverlay|undefined;
 constructor(scene:Phaser.Scene,raw:unknown){
  this.data=integratedTraffic(validateTrafficManifest(raw));
  this.debug=VehicleCalibrationOverlay.create(scene,Object.fromEntries(this.data.vehicles.flatMap(v=>v.poses.map(p=>[p.id,p.path]))),this.data.pavedAreas);
  this.shadowShape=scene.make.graphics({x:0,y:0},false).fillStyle(0xffffff);
  for(const polygon of this.data.pavedAreas)this.shadowShape.fillPoints(polygon.map(p=>({x:p[0],y:p[1]})),true);
  this.shadowMask=this.shadowShape.createGeometryMask();
  for(const vehicle of this.data.vehicles){
   this.shadows.push(scene.add.image(0,0,'bridge42-environment','environment-11').setAlpha(.24).setVisible(false).setMask(this.shadowMask));
   const curves=new Map(vehicle.poses.map(p=>[p.id,new VehiclePath(p.path)]));
   const poses:readonly Pose[]=vehicle.poses.map((p,i)=>({id:p.id,path:this.data.pages.find(page=>page.key===p.page)!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:7,label:p.label,complete:i===vehicle.poses.length-1,page:p.page,frame:p.frame,pivot:p.pivot,bounds:p.bounds,sourcePose:p,index:i}));
   this.actors.push(new WholePoseActor(scene,poses,vehicle.scale,'road44-whole-'+vehicle.id,4,(p,progress)=>roadPlacement(vehicle.id,p.index,p.sourcePose,progress,curves.get(p.id)!),(_p,index)=>{if(index===0)scene.events.emit('cinema-operation','road-'+vehicle.id+'-departing');if(index===11)scene.events.emit('cinema-operation','road-'+vehicle.id+'-arriving');}));
  }
 }
 get active():boolean{return this.started;}
 get presented():boolean{return this.actors[0]!.drawnFrames.length>0;}
 get foregroundOcclusions(){return this.data.foregroundOcclusions;}
 get complete():boolean{return this.started&&this.actors.every(actor=>actor.done);}
 get label():string{return this.complete?'¡Llegamos! ¡Ahora las familias están más cerca!':this.actors[1]!.active?'¡Una familia llega a su destino!':'¡El minibús conecta la escuela con la comunidad!';}
 start():void{if(this.started||this.disposed)return;this.started=true;this.actors[0]!.start();this.actors[1]!.presentParked();}
 setPaused(value:boolean):void{this.paused=value;for(const actor of this.actors)actor.setPaused(value);}
 update(delta:number):void{
  if(!this.started||this.disposed||this.overview||this.paused)return;
  for(const [i,actor] of this.actors.entries()){
   actor.update(delta);const depth=4+actor.anchor[1]/10000;actor.sprite.setDepth(depth);
   const p=actor.pose.sourcePose,wheels=p.wheels.map(point=>mappedVehiclePoint(actor.anchor,p,point,actor.renderScale)),shade=contactShadow(wheels,(p.bounds[2]-p.bounds[0])*actor.renderScale);
   this.shadows[i]!.setPosition(shade.x,shade.y).setDisplaySize(shade.width,shade.height).setAlpha(shade.alpha).setDepth(depth-.01).setVisible(actor.sprite.visible);
  }
  if(this.actors[0]!.done&&!this.actors[1]!.active)this.actors[1]!.start();
  this.debug?.update(this.actors.map((a,i)=>({label:this.data.vehicles[i]!.id+' '+a.sprite.frame.name,anchor:a.anchor,bounds:a.visibleBounds,scale:a.renderScale,depth:a.sprite.depth,wheels:a.pose.sourcePose.wheels.map(p=>mappedVehiclePoint(a.anchor,a.pose,p,a.renderScale)),shadow:{x:this.shadows[i]!.x,y:this.shadows[i]!.y,width:this.shadows[i]!.displayWidth,height:this.shadows[i]!.displayHeight}})));
 }
 presentOverview(layout:{scale:number;offset:readonly[number,number]}):void{
  if(this.overview||!this.complete)return;this.overview=true;
  // One static results layout of the entire completed world; never vehicle motion.
  for(const [i,actor] of this.actors.entries()){
   const shade=this.shadows[i]!,scale=layout.scale,[x,y]=layout.offset;actor.presentOverview(layout);shade.clearMask();
   shade.setPosition(shade.x*scale+x,shade.y*scale+y).setDisplaySize(shade.displayWidth*scale,shade.displayHeight*scale);
  }
 }
 diagnostics():Record<string,unknown>{return{calibration:'05-I.8',active:this.started,complete:this.complete,overview:this.overview,vehicles:this.actors.map((actor,i)=>{const p=actor.pose.sourcePose,s=actor.sprite,shade=this.shadows[i]!;return{id:this.data.vehicles[i]!.id,lane:this.data.vehicles[i]!.lane,active:actor.active,complete:actor.done,visible:s.visible,frame:s.frame.name,poseIndex:actor.displayedIndex,drawnFrames:actor.drawnFrames,expectedFrames:12,rotation:s.rotation,scaleX:s.scaleX,scaleY:s.scaleY,flipX:s.flipX,depth:s.depth,anchor:[...actor.anchor],visibleBounds:actor.visibleBounds,wheels:p.wheels.map(point=>mappedVehiclePoint(actor.anchor,p,point,actor.renderScale)),shadow:{x:shade.x,y:shade.y,width:shade.displayWidth,height:shade.displayHeight},drawAcknowledgement:'post-render',playback:actor.diagnostics()};})};}
 destroy():void{if(this.disposed)return;this.disposed=true;for(const actor of this.actors)actor.destroy();for(const shadow of this.shadows)shadow.destroy();this.shadowMask.destroy();this.shadowShape.destroy();this.debug?.destroy();}
}
