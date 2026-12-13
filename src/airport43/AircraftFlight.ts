import Phaser from 'phaser';
import {WholePoseActor,type WholePose} from '../animation/WholePoseActor';
import {FlightCurve,mappedAircraftPoint,validateAircraftManifest,flightPhaseRank,type AircraftManifest,type AircraftPose,type FlightRoute} from './FlightModel';
import {flightShadow} from './FlightShadow';
import {integratedFlight,aircraftPlacement} from '../animation/VisualIntegration';
import {VehicleCalibrationOverlay} from '../animation/VehicleCalibrationOverlay';

type RenderedAircraftPose=WholePose&{readonly sourcePose:AircraftPose};
/** Complete, independently rasterized views supply attitude. The full104-view
 * sequence faces the right runway exit; one uniform surveyed projection adds
 * depth without rotating a flat image or deforming any aircraft component. */
export class AircraftFlight {
 private readonly data:AircraftManifest;
 private readonly actor:WholePoseActor<RenderedAircraftPose>;
 private readonly shadow:Phaser.GameObjects.Image;
 private readonly curves:Record<FlightRoute,FlightCurve>;
 private readonly shadowShape:Phaser.GameObjects.Graphics;
 private readonly shadowMask:Phaser.Display.Masks.GeometryMask;
 private readonly debug:VehicleCalibrationOverlay|undefined;
 private paused=false;private disposed=false;private finished=false;private lastPhase:string|undefined;
 constructor(private readonly scene:Phaser.Scene,raw:unknown){
  this.data=integratedFlight(validateAircraftManifest(raw));
  this.debug=VehicleCalibrationOverlay.create(scene,this.data.routes,this.data.pavedAreas);
  this.curves={park:new FlightCurve(this.data.routes.park),taxi:new FlightCurve(this.data.routes.taxi),runway:new FlightCurve(this.data.routes.runway),air:new FlightCurve(this.data.routes.air)};
  this.shadowShape=scene.make.graphics({x:0,y:0},false).fillStyle(0xffffff);
  for(const polygon of this.data.pavedAreas)this.shadowShape.fillPoints(polygon.map(p=>({x:p[0],y:p[1]})),true);
  this.shadowMask=this.shadowShape.createGeometryMask();
  this.shadow=scene.add.image(0,0,'bridge42-environment','environment-11').setDepth(3).setAlpha(0).setVisible(false).setName('airport43-aircraft-shadow').setMask(this.shadowMask);
  const poses:readonly RenderedAircraftPose[]=this.data.poses.map((p,i)=>({id:p.id,path:this.data.pages.find(page=>page.key===p.page)!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:flightPhaseRank[p.phase],label:p.label,complete:i===this.data.poses.length-1,page:p.page,frame:p.frame,pivot:p.pivot,bounds:p.bounds,flipX:this.data.facing!=='right',sourcePose:p}));
  this.actor=new WholePoseActor(scene,poses,this.data.scale,'airport43-whole-aircraft',4,(p,progress)=>aircraftPlacement(p.sourcePose,progress,this.curves,this.data.calibration==='06-B'?this.data.scale:1),p=>{
   if(this.lastPhase!==p.sourcePose.phase){this.lastPhase=p.sourcePose.phase;scene.events.emit('cinema-operation',p.sourcePose.phase);}
  });
 }
 get active():boolean{return this.actor.active;}
 get presented():boolean{return this.actor.drawnFrames.length>0;}
 get complete():boolean{return this.finished;}
 get label():string{return this.actor.displayedPose?.label??'¡Preparados para nuestro primer vuelo!';}
 start():void{if(this.active||this.disposed)return;this.actor.start();this.update(0);}
 setPaused(value:boolean):void{this.paused=value;this.actor.setPaused(value);}
 private pose():AircraftPose{return this.actor.pose.sourcePose;}
 update(delta:number):void{
  if(!this.active||this.paused||this.disposed||this.finished)return;this.actor.update(delta);
  const p=this.pose(),anchor=this.actor.anchor,bounds=this.actor.visibleBounds;
  const s=flightShadow(anchor,bounds,this.data.routes.runway,p.onGround);
  this.shadow.setPosition(s.x,s.y).setDisplaySize(s.width,s.height).setAlpha(s.alpha).setVisible(s.alpha>0.005);
  this.debug?.update([{label:p.id+' '+p.phase,anchor,bounds,scale:this.actor.renderScale,depth:this.actor.sprite.depth,wheels:[p.mainGear,...(p.onGround==='all'?[p.noseGear]:[])].filter((p):p is readonly[number,number]=>!!p).map(point=>mappedAircraftPoint(anchor,p,point,this.actor.renderScale)),shadow:s}]);
  if(this.actor.done&&(bounds[2]<0||bounds[3]<0||bounds[0]>1920||bounds[1]>1080)){
   this.finished=true;this.actor.sprite.setVisible(false);this.shadow.setVisible(false);this.scene.events.emit('cinema-operation','departed');
  }
 }
 diagnostics():Record<string,unknown>{
  const p=this.pose(),sprite=this.actor.sprite;return{calibration:this.data.calibration??'05-I.8',active:this.active,complete:this.finished,visible:sprite.visible,type:sprite.type,texture:sprite.texture.key,frame:sprite.frame.name,phase:this.finished?'departed':p.phase,poseIndex:this.actor.displayedIndex,drawnFrames:this.actor.drawnFrames,expectedFrames:this.data.poses.length,drawAcknowledgement:'post-render',playback:this.actor.diagnostics(),rotation:sprite.rotation,scaleX:sprite.scaleX,scaleY:sprite.scaleY,flipX:sprite.flipX,depth:sprite.depth,anchor:[...this.actor.anchor],visibleBounds:this.actor.visibleBounds,onGround:p.onGround,mainGear:p.mainGear?mappedAircraftPoint(this.actor.anchor,p,p.mainGear,this.actor.renderScale):null,noseGear:p.noseGear?mappedAircraftPoint(this.actor.anchor,p,p.noseGear,this.actor.renderScale):null,shadow:{x:this.shadow.x,y:this.shadow.y,width:this.shadow.displayWidth,height:this.shadow.displayHeight,alpha:this.shadow.alpha}};
 }
 destroy():void{if(this.disposed)return;this.disposed=true;this.actor.destroy();this.shadow.destroy();this.shadowMask.destroy();this.shadowShape.destroy();this.debug?.destroy();}
}
