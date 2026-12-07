import Phaser from 'phaser';
import {WholePoseActor} from '../animation/WholePoseActor';
import {validateWaterCeremony,type WaterActor,type WaterCeremony,type WaterPose,type WaterRole} from './CeremonyModel';
import {resolveWaterTimeline,waterLoopPoses,type WaterCue,type WaterEvent} from './CeremonyTimeline';
import {VictoryPoseLoop} from '../animation/VictoryPoseLoop';
import {ceremonyShadowPoint} from '../artistic/AnatomicalGrounding';

export type {WaterCue} from './CeremonyTimeline';
const labels={expectation:'¡Llegó el gran momento!',opening:'¡Abramos la llave!','first-drops':'¡Ya llegan las primeras gotas!',benefit:'¡El agua llegó a las familias!',care:'¡El agua es un tesoro! ¡Cuidémosla!',jump:'¡Lo conseguimos!',celebration:'¡Toda la comunidad celebra!',recognition:'¡Guardián del Agua!',child:'¡Agua potable para las familias!',community:'¡Celebramos juntos!'};
/** Coordinates complete actors on the existing draw-acknowledged CinemaClock.
 * No timeout can open the tap, finish a benefit scene or award a medal. */
export class CeremonyDirector {
 private readonly manifest:WaterCeremony;
 private readonly actors=new Map<WaterRole,WholePoseActor<WaterPose>>();
 private readonly configs=new Map<WaterRole,WaterActor>();
 private readonly positions=new Map<WaterRole,readonly[number,number]>();
 private readonly shadows=new Map<WaterRole,Phaser.GameObjects.Image>();
 private readonly loops=new Map<WaterRole,VictoryPoseLoop<WaterPose>>();
 private readonly eventByPose:ReadonlyMap<string,WaterEvent>;
 private readonly cues=new Set<WaterCue>();private readonly cueLog:{cue:WaterCue;pose:string}[]=[];
 private readonly pendingStarts=new Set<WaterRole>();
 private readonly drawLog:{role:WaterRole;pose:string;phase:string;atMs:number}[]=[];
 private beganWall=0;private pausedWall=0;private pauseAt:number|undefined;
 private begun=false;private paused=false;private disposed=false;private flowStopped=false;private original:Phaser.GameObjects.Sprite|undefined;
 private readonly startedAt=new Map<WaterRole,number>();private readonly endedAt=new Map<WaterRole,number>();private activeTime=0;
 constructor(private readonly scene:Phaser.Scene,raw:unknown){
  this.manifest=validateWaterCeremony(raw);
  const hero=this.manifest.actors.find(actor=>actor.id==='hero')!;
  this.eventByPose=resolveWaterTimeline(hero);waterLoopPoses(hero);
  for(const config of this.manifest.actors){
   this.configs.set(config.id,config);this.positions.set(config.id,config.position);
   this.shadows.set(config.id,scene.add.image(0,0,'bridge42-environment','environment-11').setDisplaySize(config.id==='community'?220:config.id==='hero'?165:120,30).setAlpha(.55).setDepth(config.id==='community'?17:20).setVisible(false));
   const actor=new WholePoseActor(scene,config.poses,config.scale,'water45-'+config.id,config.id==='community'?18:21,()=>this.positions.get(config.id)!,(_pose,index)=>this.onDraw(config.id,index),pose=>pose.holdMs>1000/config.fps+.000001);this.actors.set(config.id,actor);
  }
  this.actor('hero').allowedStage=0;
 }
 private actor(role:WaterRole):WholePoseActor<WaterPose>{return this.actors.get(role)!;}
 private positionShadow(role:WaterRole,p:WaterPose):void{
  const config=this.configs.get(role)!,position=this.positions.get(role)!;
  const [x,y]=ceremonyShadowPoint(role,p,position,config.scale);
  this.shadows.get(role)!.setPosition(x,y).setVisible(true);
 }
 private startActor(role:WaterRole):void{const actor=this.actor(role);if(actor.active)return;this.startedAt.set(role,this.activeTime);actor.start();}
 private cue(cue:WaterCue,pose:string):void{if(this.cues.has(cue))return;this.cues.add(cue);this.cueLog.push({cue,pose});this.scene.events.emit('water-ceremony-cue',cue);}
 private onDraw(role:WaterRole,index:number):void{
  const p=this.configs.get(role)!.poses[index]!;
  this.drawLog.push({role,pose:p.id,phase:p.phase,atMs:performance.now()-this.beganWall-this.pausedWall});
  this.positionShadow(role,p);
  if(role!=='hero')return;
  const event=this.eventByPose.get(p.id);if(!event)return;
  if(event==='flow-stopped'){
   if(!this.flowStopped){this.flowStopped=true;this.scene.events.emit('water-flow-stopped');}
   return;
  }
  this.cue(event,p.id);
  if(event==='benefit')this.pendingStarts.add('child');
  if(event==='celebration')this.pendingStarts.add('community');
 }
 start(hero:Phaser.GameObjects.Sprite):void{if(this.begun||this.disposed)return;this.begun=true;this.beganWall=performance.now();this.pausedWall=0;this.pauseAt=this.paused?this.beganWall:undefined;this.original=hero;hero.setVisible(false);this.startActor('hero');}
 get active():boolean{return this.begun;}
 get complete():boolean{return this.begun&&[...this.actors.values()].every(actor=>actor.done)&&this.cues.size===6&&this.flowStopped;}
 get label():string{return labels[this.actor('hero').displayedPose?.phase??'expectation'];}
 get waterStarted():boolean{return this.cues.has('first-drops');}
 setPaused(value:boolean):void{if(this.paused===value)return;const now=performance.now();if(value)this.pauseAt=now;else if(this.pauseAt!==undefined){this.pausedWall+=now-this.pauseAt;this.pauseAt=undefined;}this.paused=value;for(const actor of this.actors.values())actor.setPaused(value);}
 update(delta:number):void{
  if(!this.begun||this.paused||this.disposed)return;this.activeTime+=Number.isFinite(delta)?Math.max(0,delta):0;
  // A draw callback runs after rendering. Start the next actor on the next
  // UPDATE, so its first acknowledgement cannot borrow the preceding frame.
  for(const role of this.pendingStarts)this.startActor(role);this.pendingStarts.clear();
  this.original?.setVisible(false);
  this.actor('hero').allowedStage=this.actor('child').done?1:0;
  for(const [role,actor]of this.actors){
   actor.update(delta);
   if(actor.done){
    if(!this.endedAt.has(role)){this.endedAt.set(role,this.activeTime);this.startLoop(role);}
    else{const pose=this.loops.get(role)?.tick(delta);if(pose){actor.presentLoopPose(pose);this.positionShadow(role,pose);}}
   }
  }
 }
 private startLoop(role:WaterRole):void{
  if(role==='child'||this.loops.has(role))return;
  const config=this.configs.get(role)!;
  const loop=new VictoryPoseLoop(waterLoopPoses(config),role==='hero'?8:config.fps);
  this.loops.set(role,loop);
  this.actor(role).presentLoopPose(loop.current);this.positionShadow(role,loop.current);
 }
 presentResults():void{
  if(!this.complete)throw new Error('Falta terminar la ceremonia del agua');
  this.positions.set('community',[800,1015]);
  const community=this.actor('community'),pose=this.loops.get('community')?.current??community.displayedPose!;
  community.presentLoopPose(pose);this.positionShadow('community',pose);
  this.actor('child').sprite.setVisible(false);this.shadows.get('child')!.setVisible(false);
 }
 diagnostics():Record<string,unknown>{return{active:this.begun,complete:this.complete,waterStarted:this.waterStarted,flowStopped:this.flowStopped,label:this.label,activeTime:this.activeTime,paused:this.paused,cues:[...this.cueLog],drawLog:[...this.drawLog],actors:[...this.actors].map(([role,actor])=>({role,active:actor.active,complete:actor.done,expectedFrames:this.configs.get(role)!.poses.length,drawnFrames:actor.drawnFrames,frameIndex:actor.displayedIndex,phase:actor.displayedPose?.phase??null,visible:actor.sprite.visible,page:actor.sprite.texture.key,frame:actor.sprite.frame.name,scale:actor.sprite.scaleX,rotation:actor.sprite.rotation,flipX:actor.sprite.flipX,bounds:actor.visibleBounds,playback:actor.diagnostics(),durationMs:this.endedAt.has(role)?this.endedAt.get(role)!-this.startedAt.get(role)!:null}))};}
 destroy():void{if(this.disposed)return;this.disposed=true;for(const actor of this.actors.values())actor.destroy();for(const shadow of this.shadows.values())shadow.destroy();this.loops.clear();this.pendingStarts.clear();this.actors.clear();}
}
