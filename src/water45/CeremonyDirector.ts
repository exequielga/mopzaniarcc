import Phaser from 'phaser';
import {WholePoseActor} from '../animation/WholePoseActor';
import {validateWaterCeremony,type WaterActor,type WaterCeremony,type WaterPose,type WaterRole} from './CeremonyModel';

export type WaterCue='opening'|'first-drops'|'benefit'|'care'|'celebration'|'recognition';
const labels={expectation:'¡Llegó el gran momento!',opening:'¡Abramos la llave!','first-drops':'¡Ya llegan las primeras gotas!',benefit:'¡El agua llegó a las familias!',care:'¡El agua es un tesoro! ¡Cuidémosla!',jump:'¡Lo conseguimos!',celebration:'¡Toda la comunidad celebra!',recognition:'¡Guardián del Agua!',child:'¡Agua potable para las familias!',community:'¡Celebramos juntos!'};
/** Coordinates complete actors on the existing draw-acknowledged CinemaClock.
 * No timeout can open the tap, finish a benefit scene or award a medal. */
export class CeremonyDirector {
 private readonly manifest:WaterCeremony;
 private readonly actors=new Map<WaterRole,WholePoseActor<WaterPose>>();
 private readonly configs=new Map<WaterRole,WaterActor>();
 private readonly positions=new Map<WaterRole,readonly[number,number]>();
 private readonly shadows=new Map<WaterRole,Phaser.GameObjects.Image>();
 private readonly loops=new Set<WaterRole>();private readonly loopKeys:string[]=[];
 private readonly cues=new Set<WaterCue>();private readonly cueLog:{cue:WaterCue;pose:string}[]=[];
 private readonly pendingStarts=new Set<WaterRole>();
 private readonly drawLog:{role:WaterRole;pose:string;phase:string;atMs:number}[]=[];
 private beganWall=0;private pausedWall=0;private pauseAt:number|undefined;
 private begun=false;private paused=false;private disposed=false;private flowStopped=false;private original:Phaser.GameObjects.Sprite|undefined;
 private readonly startedAt=new Map<WaterRole,number>();private readonly endedAt=new Map<WaterRole,number>();private activeTime=0;
 constructor(private readonly scene:Phaser.Scene,raw:unknown){
  this.manifest=validateWaterCeremony(raw);
  for(const config of this.manifest.actors){
   this.configs.set(config.id,config);this.positions.set(config.id,config.position);
   this.shadows.set(config.id,scene.add.image(0,0,'bridge42-environment','environment-11').setDisplaySize(config.id==='community'?220:config.id==='hero'?165:120,30).setAlpha(.55).setDepth(config.id==='community'?17:20).setVisible(false));
   const actor=new WholePoseActor(scene,config.poses,config.scale,'water45-'+config.id,config.id==='community'?18:21,()=>this.positions.get(config.id)!,(_pose,index)=>this.onDraw(config.id,index),pose=>pose.holdMs>1000/config.fps+.000001);this.actors.set(config.id,actor);
  }
  this.actor('hero').allowedStage=0;
 }
 private actor(role:WaterRole):WholePoseActor<WaterPose>{return this.actors.get(role)!;}
 private startActor(role:WaterRole):void{const actor=this.actor(role);if(actor.active)return;this.startedAt.set(role,this.activeTime);actor.start();}
 private cue(cue:WaterCue,pose:string):void{if(this.cues.has(cue))return;this.cues.add(cue);this.cueLog.push({cue,pose});this.scene.events.emit('water-ceremony-cue',cue);}
 private onDraw(role:WaterRole,index:number):void{
  const p=this.configs.get(role)!.poses[index]!;
  this.drawLog.push({role,pose:p.id,phase:p.phase,atMs:performance.now()-this.beganWall-this.pausedWall});
  const config=this.configs.get(role)!,position=this.positions.get(role)!,scale=config.scale*p.drawingScale;this.shadows.get(role)!.setPosition(position[0]+(p.groundContactX-p.pivot[0])*scale,position[1]).setVisible(true);
  if(role==='hero'){
   if(p.phase==='opening')this.cue('opening',p.id);
   if(p.page==='water45-hero-03'&&p.frame==='pose-1')this.cue('first-drops',p.id);
   if(p.phase==='benefit'){this.cue('benefit',p.id);this.pendingStarts.add('child');}
   if(p.phase==='care')this.cue('care',p.id);
   if(p.page==='water45-hero-05'&&p.frame==='pose-4'&&!this.flowStopped){this.flowStopped=true;this.scene.events.emit('water-flow-stopped');}
   if(p.phase==='jump'){this.cue('celebration',p.id);this.pendingStarts.add('community');}
   if(p.phase==='recognition')this.cue('recognition',p.id);
  }
 }
 start(hero:Phaser.GameObjects.Sprite):void{if(this.begun||this.disposed)return;this.begun=true;this.beganWall=performance.now();this.pausedWall=0;this.pauseAt=this.paused?this.beganWall:undefined;this.original=hero;hero.setVisible(false);this.startActor('hero');}
 get active():boolean{return this.begun;}
 get complete():boolean{return this.begun&&[...this.actors.values()].every(actor=>actor.done)&&this.cues.size===6&&this.flowStopped;}
 get label():string{return labels[this.actor('hero').displayedPose?.phase??'expectation'];}
 get waterStarted():boolean{return this.cues.has('first-drops');}
 setPaused(value:boolean):void{if(this.paused===value)return;const now=performance.now();if(value)this.pauseAt=now;else if(this.pauseAt!==undefined){this.pausedWall+=now-this.pauseAt;this.pauseAt=undefined;}this.paused=value;for(const actor of this.actors.values()){actor.setPaused(value);if(value)actor.sprite.anims.pause();else actor.sprite.anims.resume();}}
 update(delta:number):void{
  if(!this.begun||this.paused||this.disposed)return;this.activeTime+=Number.isFinite(delta)?Math.max(0,delta):0;
  // A draw callback runs after rendering. Start the next actor on the next
  // UPDATE, so its first acknowledgement cannot borrow the preceding frame.
  for(const role of this.pendingStarts)this.startActor(role);this.pendingStarts.clear();
  this.original?.setVisible(false);
  this.actor('hero').allowedStage=this.actor('child').done?1:0;
  for(const [role,actor]of this.actors){
   actor.update(delta);
   if(actor.done){if(!this.endedAt.has(role))this.endedAt.set(role,this.activeTime);this.loop(role);}
  }
 }
 private loop(role:WaterRole):void{
  if(this.loops.has(role)||role==='child')return;this.loops.add(role);
  const actor=this.actor(role),config=this.configs.get(role)!,poses=role==='hero'?config.poses.slice(-6):config.poses;
  const key='water45-'+role+'-complete-loop';if(this.scene.anims.exists(key))this.scene.anims.remove(key);
  this.scene.anims.create({key,frames:poses.map(p=>({key:p.page,frame:p.frame})),frameRate:role==='hero'?8:config.fps,repeat:-1});this.loopKeys.push(key);
  actor.sprite.on(Phaser.Animations.Events.ANIMATION_UPDATE,(_animation:unknown,frame:Phaser.Animations.AnimationFrame)=>{const p=poses.find(p=>p.page===frame.textureKey&&p.frame===frame.textureFrame);if(p)actor.presentLoopPose(p);});actor.sprite.play(key);actor.presentLoopPose(poses[0]!);
 }
 presentResults():void{if(!this.complete)throw new Error('Falta terminar la ceremonia del agua');this.positions.set('community',[800,1015]);this.shadows.get('community')!.setPosition(800,1015);this.actor('child').sprite.setVisible(false);this.shadows.get('child')!.setVisible(false);}
 diagnostics():Record<string,unknown>{return{active:this.begun,complete:this.complete,waterStarted:this.waterStarted,flowStopped:this.flowStopped,label:this.label,activeTime:this.activeTime,paused:this.paused,cues:[...this.cueLog],drawLog:[...this.drawLog],actors:[...this.actors].map(([role,actor])=>({role,active:actor.active,complete:actor.done,expectedFrames:this.configs.get(role)!.poses.length,drawnFrames:actor.drawnFrames,frameIndex:actor.displayedIndex,phase:actor.displayedPose?.phase??null,visible:actor.sprite.visible,page:actor.sprite.texture.key,frame:actor.sprite.frame.name,scale:actor.sprite.scaleX,rotation:actor.sprite.rotation,flipX:actor.sprite.flipX,bounds:actor.visibleBounds,playback:actor.diagnostics(),durationMs:this.endedAt.has(role)?this.endedAt.get(role)!-this.startedAt.get(role)!:null}))};}
 destroy():void{if(this.disposed)return;this.disposed=true;for(const actor of this.actors.values())actor.destroy();for(const shadow of this.shadows.values())shadow.destroy();for(const key of this.loopKeys)this.scene.anims.remove(key);this.actors.clear();}
}
