import Phaser from 'phaser';
import {CinemaClock,type CinemaFrame} from '../bridge42b/CinemaClock';
import type {VehiclePoint} from './VehicleGeometry';

export interface WholePose extends CinemaFrame {readonly page:string;readonly frame:string;readonly pivot:VehiclePoint;readonly bounds:readonly[number,number,number,number];readonly drawingScale?:number;readonly flipX?:boolean}
export interface WholePosePlacement {readonly anchor:VehiclePoint;readonly scale:number;readonly depth?:number}

/** Shared whole-vehicle renderer. The existing CinemaClock remains the sole
 * pose clock; only a real, visible post-render acknowledges a new drawing. */
export class WholePoseActor<T extends WholePose> {
 readonly sprite:Phaser.GameObjects.Sprite;
 private readonly clock:CinemaClock;
 private pending:number|undefined;private lastRendered:string|undefined;
 private started=false;private paused=false;private disposed=false;
 private position:VehiclePoint=[0,0];
 private presented:T|undefined;
 private waitingPose:T|undefined;
 private textureChanges=0;private positionUpdates=0;
 allowedStage=7;
 private readonly afterRender=():void=>{
  if(this.disposed||this.paused||!this.started||this.pending===undefined||!this.sprite.visible||!this.scene.sys.isActive()||!this.scene.sys.isVisible())return;
  const renderer=this.scene.game.renderer;if(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer&&renderer.gl.isContextLost())return;
  const index=this.pending,p=this.poses[index]!,bounds=this.visibleBounds;
  if(this.sprite.texture.key!==p.page||this.sprite.frame.name!==p.frame||bounds[2]<=0||bounds[3]<=0||bounds[0]>=1920||bounds[1]>=1080)return;
  this.clock.acknowledgeDraw(index);this.lastRendered=p.id;this.pending=undefined;this.onDraw?.(p,index);
 };
 constructor(private readonly scene:Phaser.Scene,private readonly poses:readonly T[],readonly scale:number,name:string,depth:number,private readonly sample:(pose:T,progress:number)=>VehiclePoint|WholePosePlacement,private readonly onDraw?:(pose:T,index:number)=>void,narrative?:(pose:T)=>boolean){
  for(const p of poses)if(!scene.textures.exists(p.page)||!scene.textures.get(p.page).has(p.frame))throw new Error('Falta una pose local completa: '+p.frame);
  this.clock=new CinemaClock(poses,poses.at(-1)!.id,narrative?{narrative:pose=>narrative(pose as T)}:{});const first=poses[0]!;
  this.sprite=scene.add.sprite(0,0,first.page,first.frame).setOrigin(0,0).setScale(scale).setDepth(depth).setVisible(false).setName(name);
  scene.game.events.on(Phaser.Core.Events.POST_RENDER,this.afterRender);
 }
 get active():boolean{return this.started;}
 get done():boolean{return this.clock.done&&this.lastRendered===this.poses.at(-1)!.id;}
 get pose():T{return this.poses[this.clock.requestedIndex]!;}
 get displayedIndex():number{return this.clock.displayedIndex;}
 get displayedPose():T|undefined{return this.poses[this.clock.displayedIndex];}
 get drawnFrames():readonly string[]{return this.clock.displayedFrames;}
 get anchor():VehiclePoint{return this.position;}
 get renderScale():number{return this.sprite.scaleX;}
 get visibleBounds():readonly[number,number,number,number]{const p=this.presented??this.pose,sx=this.sprite.scaleX,sy=this.sprite.scaleY;return[this.sprite.x+p.bounds[0]*sx,this.sprite.y+p.bounds[1]*sy,this.sprite.x+p.bounds[2]*sx,this.sprite.y+p.bounds[3]*sy];}
 start():void{if(this.started||this.disposed)return;this.started=true;this.update(0);}
 presentParked():void{
  if(this.started||this.disposed)return;this.paint(this.poses[0]!,0);
 }
 presentOverview(layout:{scale:number;offset:VehiclePoint}):void{
  const [x,y]=layout.offset,s=layout.scale;
  this.sprite.setPosition(this.sprite.x*s+x,this.sprite.y*s+y).setScale(this.renderScale*s);
  this.position=[this.position[0]*s+x,this.position[1]*s+y];
 }
 private paint(p:T,progress:number):void{
  // A calibrated placement projects distance with one uniform scale. Complete
  // drawings still supply orientation/body motion; no rotation or deformation.
  const placement=this.sample(p,progress),projected='anchor' in placement;
  const scale=(projected?placement.scale:this.scale)*(p.drawingScale??1);this.presented=p;this.position=projected?placement.anchor:placement;
  if(projected&&placement.depth!==undefined)this.sprite.setDepth(placement.depth);
  if(this.sprite.texture.key!==p.page||this.sprite.frame.name!==p.frame){this.sprite.setTexture(p.page,p.frame);this.textureChanges++;}
  if(p.flipX!==undefined&&this.sprite.flipX!==p.flipX)this.sprite.setFlipX(p.flipX);
  if(this.sprite.scaleX!==scale||this.sprite.scaleY!==scale)this.sprite.setScale(scale);
  this.sprite.setPosition(this.position[0]-p.pivot[0]*scale,this.position[1]-p.pivot[1]*scale).setVisible(true);this.positionUpdates++;
 }
 presentLoopPose(p:T):void{if(!this.done||!this.poses.includes(p))throw new Error('El ciclo requiere todos los dibujos completos');if(!this.paused&&!this.disposed)this.paint(p,0);}
 /** Revisit only already acknowledged drawings while an external stage gate
  * holds. This paints no new narrative frame and cannot acknowledge/advance it. */
 presentWaitingPose(p:T):void{
  if(this.done||this.clock.nextStage===undefined||this.clock.nextStage<=this.allowedStage||!this.poses.includes(p)||!this.drawnFrames.includes(p.id))throw new Error('El reposo requiere una barrera y dibujos ya presentados');
  if(!this.paused&&!this.disposed){this.waitingPose=p;this.paint(p,0);}
 }
 get waitingForStage():boolean{return this.clock.nextStage!==undefined&&this.clock.nextStage>this.allowedStage;}
 setPaused(value:boolean):void{this.paused=value;this.clock.setPaused(value);}
 update(delta:number):void{
  if(!this.started||this.paused||this.disposed||this.done)return;
  this.clock.update(delta,this.allowedStage);const index=this.clock.requestedIndex,p=this.pose;
  if(index!==this.clock.displayedIndex&&this.pending===undefined)this.pending=index;
  if(!this.waitingForStage)this.waitingPose=undefined;
  this.paint(this.waitingPose??p,index===this.clock.displayedIndex?this.clock.progress:0);
 }
 diagnostics(){return{textureChanges:this.textureChanges,positionUpdates:this.positionUpdates,timing:this.clock.diagnostics()};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.scene.game.events.off(Phaser.Core.Events.POST_RENDER,this.afterRender);this.sprite.destroy();}
}
