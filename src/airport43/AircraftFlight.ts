import Phaser from 'phaser';
import {WholePoseActor,type WholePose} from '../animation/WholePoseActor';
import {FlightCurve,mappedAircraftPoint,routeProgress,validateAircraftManifest,flightPhaseRank,type AircraftManifest,type AircraftPose,type FlightRoute} from './FlightModel';
import {flightShadow} from './FlightShadow';

type RenderedAircraftPose=WholePose&{readonly sourcePose:AircraftPose};
/** Complete, independently rasterized views of one model. No sprite scaling,
 * rotation or flip is used to simulate the aircraft's attitude or distance. */
export class AircraftFlight {
 private readonly data:AircraftManifest;
 private readonly actor:WholePoseActor<RenderedAircraftPose>;
 private readonly shadow:Phaser.GameObjects.Image;
 private readonly curves:Record<FlightRoute,FlightCurve>;
 private paused=false;private disposed=false;private finished=false;private lastPhase:string|undefined;
 constructor(private readonly scene:Phaser.Scene,raw:unknown){
  this.data=validateAircraftManifest(raw);
  this.curves={park:new FlightCurve(this.data.routes.park),taxi:new FlightCurve(this.data.routes.taxi),runway:new FlightCurve(this.data.routes.runway),air:new FlightCurve(this.data.routes.air)};
  this.shadow=scene.add.image(0,0,'bridge42-environment','environment-11').setDepth(3).setAlpha(0).setVisible(false).setName('airport43-aircraft-shadow');
  const poses:readonly RenderedAircraftPose[]=this.data.poses.map((p,i)=>({id:p.id,path:this.data.pages.find(page=>page.key===p.page)!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:flightPhaseRank[p.phase],label:p.label,complete:i===this.data.poses.length-1,page:p.page,frame:p.frame,pivot:p.pivot,bounds:p.bounds,sourcePose:p}));
  this.actor=new WholePoseActor(scene,poses,this.data.scale,'airport43-whole-aircraft',4,(p,progress)=>this.curves[p.sourcePose.route].at(routeProgress(p.sourcePose,progress)),p=>{
   if(this.lastPhase!==p.sourcePose.phase){this.lastPhase=p.sourcePose.phase;scene.events.emit('cinema-operation',p.sourcePose.phase);}
  });
 }
 get active():boolean{return this.actor.active;}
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
  if(this.actor.done&&(bounds[2]<0||bounds[3]<0||bounds[0]>1920||bounds[1]>1080)){
   this.finished=true;this.actor.sprite.setVisible(false);this.shadow.setVisible(false);this.scene.events.emit('cinema-operation','departed');
  }
 }
 diagnostics():Record<string,unknown>{
  const p=this.pose(),sprite=this.actor.sprite;return{active:this.active,complete:this.finished,visible:sprite.visible,type:sprite.type,texture:sprite.texture.key,frame:sprite.frame.name,phase:this.finished?'departed':p.phase,poseIndex:this.actor.displayedIndex,drawnFrames:this.actor.drawnFrames,expectedFrames:this.data.poses.length,drawAcknowledgement:'post-render',playback:this.actor.diagnostics(),rotation:sprite.rotation,scaleX:sprite.scaleX,scaleY:sprite.scaleY,flipX:sprite.flipX,anchor:[...this.actor.anchor],visibleBounds:this.actor.visibleBounds,onGround:p.onGround,mainGear:p.mainGear?mappedAircraftPoint(this.actor.anchor,p,p.mainGear,this.data.scale):null,noseGear:p.noseGear?mappedAircraftPoint(this.actor.anchor,p,p.noseGear,this.data.scale):null};
 }
 destroy():void{if(this.disposed)return;this.disposed=true;this.actor.destroy();this.shadow.destroy();}
}
