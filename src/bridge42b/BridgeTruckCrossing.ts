import type Phaser from 'phaser';
import {WholePoseActor,type WholePose} from '../animation/WholePoseActor';
import {bridgeManifest} from './assets';
import {mappedVehiclePoint,type VehiclePoint} from '../animation/VehicleGeometry';
import {contactShadow} from '../animation/VisualIntegration';
import type {CeremonyOperation} from '../ceremony/MissionCeremonyModel';
import {VehicleCalibrationOverlay} from '../animation/VehicleCalibrationOverlay';

export const BRIDGE_TRUCK={from:2040,departure:60,to:-250,groundY:551,scale:.53,frames:64,fps:8,
 pivot:[256,300] as VehiclePoint,wheels:[[199,300],[361,300],[435,300]] as readonly VehiclePoint[],
 surface:[[-500,536],[2440,536],[2440,563],[-500,563]] as readonly VehiclePoint[]};
/** Canonical complete yellow dump-truck drawings. It enters from the right
 * approach, crosses the near lane and leaves naturally at the opposite edge.
 * The truck painted on the far approach remains a distinct parked vehicle. */
export class BridgeTruckCrossing implements CeremonyOperation {
 private readonly actor:WholePoseActor<WholePose>;
 private readonly shadow:Phaser.GameObjects.Image;
 private finished=false;private paused=false;
 private readonly debug:VehicleCalibrationOverlay|undefined;
 constructor(scene:Phaser.Scene){
  this.debug=VehicleCalibrationOverlay.create(scene,{nearLane:[[BRIDGE_TRUCK.from,BRIDGE_TRUCK.groundY],[BRIDGE_TRUCK.departure,BRIDGE_TRUCK.groundY],[BRIDGE_TRUCK.to,BRIDGE_TRUCK.groundY]]},[BRIDGE_TRUCK.surface]);
  const clip=bridgeManifest.clips.drive!,page=bridgeManifest.pages.find(p=>p.key===clip.page)!;
  const poses:WholePose[]=Array.from({length:BRIDGE_TRUCK.frames},(_,i)=>{const frame=clip.frames[i%clip.frames.length]!,meta=bridgeManifest.frames.find(f=>f.key===frame)!;
   return{id:'truck-crossing-'+i,path:page.image,sha256:(meta as typeof meta&{sha256:string}).sha256,holdMs:i===BRIDGE_TRUCK.frames-1?1250:1000/BRIDGE_TRUCK.fps,stage:0,label:'¡La primera carga conecta nuestras dos orillas!',complete:i===BRIDGE_TRUCK.frames-1,page:clip.page,frame,pivot:BRIDGE_TRUCK.pivot,bounds:[16,20,496,302]};});
  this.actor=new WholePoseActor(scene,poses,BRIDGE_TRUCK.scale,'bridge05i8-whole-dump-truck',4.055,(p,t)=>{
   const i=Number(p.id.slice('truck-crossing-'.length));const x=i===BRIDGE_TRUCK.frames-1?BRIDGE_TRUCK.departure+(BRIDGE_TRUCK.to-BRIDGE_TRUCK.departure)*t:BRIDGE_TRUCK.from+(BRIDGE_TRUCK.departure-BRIDGE_TRUCK.from)*(i+t)/(BRIDGE_TRUCK.frames-1);
   return[x,BRIDGE_TRUCK.groundY];
  });
  this.shadow=scene.add.image(0,0,'bridge42-environment','environment-11').setDepth(4.054).setVisible(false);
 }
 get active():boolean{return this.actor.active;}
 get presented():boolean{return this.actor.drawnFrames.length>0;}
 get complete():boolean{return this.finished;}
 get label():string{return this.complete?'¡Las dos orillas están conectadas!':'¡El camión lleva la primera carga por nuestro puente!';}
 start():void{this.actor.start();}
 update(delta:number):void{
  if(this.paused||this.finished)return;this.actor.update(delta);
  const wheels=BRIDGE_TRUCK.wheels.map(p=>mappedVehiclePoint(this.actor.anchor,{pivot:BRIDGE_TRUCK.pivot},p,this.actor.renderScale)),s=contactShadow(wheels,480*this.actor.renderScale);
  this.shadow.setPosition(s.x,s.y).setDisplaySize(s.width,s.height).setAlpha(s.alpha).setVisible(this.active);
  this.debug?.update([{label:'tolva '+this.actor.sprite.frame.name,anchor:this.actor.anchor,bounds:this.actor.visibleBounds,scale:this.actor.renderScale,depth:this.actor.sprite.depth,wheels,shadow:s}]);
  if(this.actor.done&&this.actor.visibleBounds[2]<0){this.finished=true;this.actor.sprite.setVisible(false);this.shadow.setVisible(false);}
 }
 setPaused(value:boolean):void{this.paused=value;this.actor.setPaused(value);}
 diagnostics():Record<string,unknown>{return{vehicle:'dump-truck',active:this.active,complete:this.complete,drawnFrames:this.actor.drawnFrames,expectedFrames:BRIDGE_TRUCK.frames,frame:this.actor.sprite.frame.name,anchor:this.actor.anchor,bounds:this.actor.visibleBounds,scale:this.actor.renderScale,rotation:this.actor.sprite.rotation,visible:this.actor.sprite.visible,wheels:BRIDGE_TRUCK.wheels.map(p=>mappedVehiclePoint(this.actor.anchor,{pivot:BRIDGE_TRUCK.pivot},p,this.actor.renderScale)),shadow:{x:this.shadow.x,y:this.shadow.y,width:this.shadow.displayWidth,height:this.shadow.displayHeight},playback:this.actor.diagnostics()};}
 destroy():void{this.actor.destroy();this.shadow.destroy();this.debug?.destroy();}
}
