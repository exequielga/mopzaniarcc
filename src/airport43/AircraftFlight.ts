import Phaser from 'phaser';
import {CinemaClock,type CinemaFrame} from '../bridge42b/CinemaClock';
import {FlightCurve,mappedAircraftPoint,routeProgress,validateAircraftManifest,flightPhaseRank,type AircraftManifest,type AircraftPose,type FlightPoint,type FlightRoute} from './FlightModel';

/** One whole-aircraft sprite. Pose changes use the existing render-acknowledged
 * cinematic clock; displacement follows the surveyed airfield at every render. */
export class AircraftFlight {
 private readonly data:AircraftManifest;
 private readonly clock:CinemaClock;
 private readonly sprite:Phaser.GameObjects.Sprite;
 private readonly shadow:Phaser.GameObjects.Image;
 private readonly curves:Record<FlightRoute,FlightCurve>;
 private pending:number|undefined;private lastRendered:string|undefined;private lastPhase:string|undefined;
 private running=false;private paused=false;private disposed=false;private finished=false;
 private anchor:FlightPoint=[0,0];
 private readonly afterRender=():void=>{
  if(this.disposed||this.paused||!this.running||this.pending===undefined||!this.sprite.visible||!this.scene.sys.isActive()||!this.scene.sys.isVisible())return;
  const renderer=this.scene.game.renderer;if(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer&&renderer.gl.isContextLost())return;
  const i=this.pending,p=this.data.poses[i]!;
  if(this.sprite.texture.key!==p.page||this.sprite.frame.name!==p.frame)return;
  const bounds=this.visibleBounds();
  if(bounds[2]<=0||bounds[3]<=0||bounds[0]>=1920||bounds[1]>=1080)return;
  this.clock.acknowledgeDraw(i);this.lastRendered=p.id;this.pending=undefined;
  if(this.lastPhase!==p.phase){this.lastPhase=p.phase;this.scene.events.emit('cinema-operation',p.phase);}
 };
 constructor(private readonly scene:Phaser.Scene,raw:unknown){
  this.data=validateAircraftManifest(raw);
  for(const p of this.data.poses)if(!scene.textures.exists(p.page)||!scene.textures.get(p.page).has(p.frame))throw new Error('Falta una pose local completa del avión: '+p.frame);
  const frames:readonly CinemaFrame[]=this.data.poses.map((p,i)=>({id:p.id,path:this.data.pages.find(page=>page.key===p.page)!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:flightPhaseRank[p.phase],label:p.label,complete:i===this.data.poses.length-1}));
  this.clock=new CinemaClock(frames,frames.at(-1)!.id);
  this.curves={park:new FlightCurve(this.data.routes.park),taxi:new FlightCurve(this.data.routes.taxi),runway:new FlightCurve(this.data.routes.runway),air:new FlightCurve(this.data.routes.air)};
  const first=this.data.poses[0]!;
  this.shadow=scene.add.image(0,0,'bridge42-environment','environment-11').setDisplaySize(270,28).setDepth(3).setAlpha(.35).setVisible(false).setName('airport43-aircraft-shadow');
  this.sprite=scene.add.sprite(0,0,first.page,first.frame).setOrigin(0,0).setScale(this.data.scale).setDepth(4).setVisible(false).setName('airport43-whole-aircraft');
  scene.game.events.on(Phaser.Core.Events.POST_RENDER,this.afterRender);
 }
 get active():boolean{return this.running;}
 get complete():boolean{return this.finished;}
 get label():string{return this.data.poses[this.clock.displayedIndex]?.label??'¡Preparados para nuestro primer vuelo!';}
 start():void{if(this.running||this.disposed)return;this.running=true;this.update(0);}
 setPaused(value:boolean):void{this.paused=value;}
 private pose():AircraftPose{return this.data.poses[this.clock.requestedIndex]!;}
 update(delta:number):void{
  if(!this.running||this.paused||this.disposed||this.finished)return;
  // A slow render stretches this reward sequence instead of teleporting or
  // skipping an unshown pose. Gameplay's real60-second timer is untouched.
  this.clock.update(Math.max(0,Math.min(50,delta)));
  const index=this.clock.requestedIndex,p=this.pose();
  if(index!==this.clock.displayedIndex&&this.pending===undefined){this.sprite.setTexture(p.page,p.frame).setVisible(true);this.pending=index;}
  const progress=index===this.clock.displayedIndex?this.clock.progress:0;
  this.anchor=this.curves[p.route].at(routeProgress(p,progress));
  this.sprite.setPosition(this.anchor[0]-p.pivot[0]*this.data.scale,this.anchor[1]-p.pivot[1]*this.data.scale);
  const ground=p.onGround==='none'?this.groundAt(this.anchor[0]):this.anchor[1],height=Math.max(0,ground-this.anchor[1]);
  this.shadow.setPosition(this.anchor[0],ground).setAlpha(.35*Math.max(0,1-height/180)).setVisible(height<180);
  const bounds=this.visibleBounds();
  if(this.clock.done&&this.lastRendered===this.data.poses.at(-1)!.id&&(bounds[2]<0||bounds[3]<0||bounds[0]>1920||bounds[1]>1080)){
   this.finished=true;this.sprite.setVisible(false);this.shadow.setVisible(false);this.scene.events.emit('cinema-operation','departed');
  }
 }
 private groundAt(x:number):number{
  const points=this.data.routes.runway;
  for(let i=1;i<points.length;i++){const a=points[i-1]!,b=points[i]!;if(x>=Math.min(a[0],b[0])&&x<=Math.max(a[0],b[0])){const t=a[0]===b[0]?0:(x-a[0])/(b[0]-a[0]);return a[1]+(b[1]-a[1])*t;}}
  return x<points.at(-1)![0]?points.at(-1)![1]:points[0]![1];
 }
 private visibleBounds():readonly[number,number,number,number]{const p=this.pose(),s=this.data.scale;return[this.sprite.x+p.bounds[0]*s,this.sprite.y+p.bounds[1]*s,this.sprite.x+p.bounds[2]*s,this.sprite.y+p.bounds[3]*s];}
 diagnostics():Record<string,unknown>{
  const p=this.pose();return{active:this.running,complete:this.finished,visible:this.sprite.visible,type:this.sprite.type,texture:this.sprite.texture.key,frame:this.sprite.frame.name,phase:this.finished?'departed':p.phase,poseIndex:this.clock.displayedIndex,drawnFrames:this.clock.displayedFrames,expectedFrames:this.data.poses.length,drawAcknowledgement:'post-render',rotation:this.sprite.rotation,scaleX:this.sprite.scaleX,scaleY:this.sprite.scaleY,flipX:this.sprite.flipX,anchor:[...this.anchor],visibleBounds:this.visibleBounds(),onGround:p.onGround,mainGear:p.mainGear?mappedAircraftPoint(this.anchor,p,p.mainGear,this.data.scale):null,noseGear:p.noseGear?mappedAircraftPoint(this.anchor,p,p.noseGear,this.data.scale):null};
 }
 destroy():void{if(this.disposed)return;this.disposed=true;this.scene.game.events.off(Phaser.Core.Events.POST_RENDER,this.afterRender);this.sprite.destroy();this.shadow.destroy();}
}
