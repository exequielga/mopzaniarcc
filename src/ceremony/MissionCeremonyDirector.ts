import type Phaser from 'phaser';
import {WholePoseActor} from '../animation/WholePoseActor';
import {VictoryPoseLoop} from '../animation/VictoryPoseLoop';
import {preferences} from '../settings';
import {CEREMONY_MISSIONS,CEREMONY_CAST,communityActor,heroCeremonyPoses,type CeremonySite} from './MissionCeremonyManifest';
import {CeremonyEvents,type CeremonyPose,type CeremonyOperation,type CeremonyPhase} from './MissionCeremonyModel';

/** Generic inauguration. Infrastructure is a dependency, not a timed cutscene.
 * POST_RENDER poses open the operation; its actual completion opens celebration. */
export class MissionCeremonyDirector {
 private readonly hero:WholePoseActor<CeremonyPose>;
 private readonly community:WholePoseActor<CeremonyPose>;
 private readonly heroPoses:readonly CeremonyPose[];
 private readonly communityPoses:readonly CeremonyPose[];
 private readonly heroShadow:Phaser.GameObjects.Image;
 private readonly communityShadow:Phaser.GameObjects.Image;
 private readonly events=new CeremonyEvents();
 private original:Phaser.GameObjects.Sprite|undefined;
 private readonly position:readonly[number,number];
 private readonly communityPosition:readonly[number,number];
 private heroLoop:VictoryPoseLoop<CeremonyPose>|undefined;
 private watchLoop:VictoryPoseLoop<CeremonyPose>|undefined;
 private communityLoop:VictoryPoseLoop<CeremonyPose>|undefined;
 private pendingOperation=false;private pendingCommunity=false;
 private begun=false;private paused=false;private disposed=false;
 private readonly draws:{role:string;pose:string;phase:CeremonyPhase}[]=[];
 constructor(private readonly scene:Phaser.Scene,readonly site:CeremonySite,private readonly operation:CeremonyOperation){
  const cast=CEREMONY_CAST[site];this.position=cast.hero;this.communityPosition=cast.community;
  this.heroPoses=heroCeremonyPoses(scene);
  this.hero=new WholePoseActor(scene,this.heroPoses,cast.heroScale,'ceremony05i-hormigon',21,()=>this.position,p=>this.onHeroDraw(p));
  this.communityPoses=communityActor.poses.map(p=>({...p,phase:'celebration' as const}));
  this.community=new WholePoseActor(scene,this.communityPoses,cast.communityScale,'ceremony05i-community',18,()=>this.communityPosition,p=>this.draws.push({role:'community',pose:p.id,phase:p.phase}));
  this.heroShadow=scene.add.image(...this.position,'bridge42-environment','environment-11').setDisplaySize(165,30).setAlpha(.55).setDepth(20).setVisible(false);
  this.communityShadow=scene.add.image(...this.communityPosition,'bridge42-environment','environment-11').setDisplaySize(220,30).setAlpha(.5).setDepth(17).setVisible(false);
 }
 private cue(phase:CeremonyPhase,evidence:string):void{if(this.events.record(phase,evidence))this.scene.events.emit('mission-ceremony-cue',{site:this.site,phase});}
 private onHeroDraw(p:CeremonyPose):void{
  this.draws.push({role:'hero',pose:p.id,phase:p.phase});
  if(p.phase==='expectation')this.cue('expectation',p.id);
  if(p.id==='opening-hormigon-wave-06'){this.cue('opening',p.id);this.pendingOperation=true;}
  if(p.phase==='benefit'){this.cue('benefit',p.id);this.pendingCommunity=true;}
  if(p.phase==='celebration')this.cue('celebration',p.id);
  if(p.phase==='recognition')this.cue('recognition',p.id);
 }
 start(original:Phaser.GameObjects.Sprite):void{
  if(this.begun||this.disposed)return;this.begun=true;this.original=original;original.setVisible(false);
  this.cue('completed-work','all-construction-draws-and-three-actions');this.hero.allowedStage=1;this.hero.start();this.heroShadow.setVisible(true);
 }
 get active():boolean{return this.begun;}
 get complete():boolean{return this.begun&&this.operation.complete&&this.hero.done&&this.community.done&&this.events.has('recognition');}
 get phase():CeremonyPhase|undefined{return this.events.has('results')?'results':this.hero.displayedPose?.phase??this.events.phase;}
 get label():string{
  const c=CEREMONY_MISSIONS[this.site];switch(this.phase){case'completed-work':case'expectation':return c.expectation;case'opening':return c.opening;case'functioning':return this.operation.label;case'benefit':return c.benefit;case'celebration':return '¡Lo conseguimos! ¡Toda la comunidad celebra!';default:return c.recognition;}
 }
 update(delta:number):void{
  if(!this.begun||this.paused||this.disposed)return;this.original?.setVisible(false);
  if(this.pendingOperation){this.pendingOperation=false;this.operation.start();}
  this.operation.update(delta);
  if(this.operation.presented&&!this.events.has('functioning'))this.cue('functioning','first-operation-drawing-presented');
  if(this.pendingCommunity){this.pendingCommunity=false;this.community.start();this.communityShadow.setVisible(true);}
  this.hero.allowedStage=this.operation.complete?(this.community.done?3:2):1;
  this.hero.update(delta);this.community.update(delta);
  if(!this.operation.complete&&this.hero.waitingForStage&&this.hero.displayedPose?.phase==='functioning'){
   this.watchLoop??=new VictoryPoseLoop(this.heroPoses.filter(p=>p.phase==='functioning'),preferences.reducedMotion?3:8);
   const pose=this.watchLoop.tick(delta);if(pose)this.hero.presentWaitingPose(pose);
  }
  if(this.hero.done){
   this.heroLoop??=new VictoryPoseLoop(this.heroPoses.filter(p=>p.phase==='recognition'),preferences.reducedMotion?3:6);
   const pose=this.heroLoop.tick(delta);if(pose)this.hero.presentLoopPose(pose);
  }
  if(this.community.done){
   this.communityLoop??=new VictoryPoseLoop(this.communityPoses,12);
   const pose=this.communityLoop.tick(delta);if(pose)this.community.presentLoopPose(pose);
  }
 }
 setPaused(value:boolean):void{this.paused=value;this.hero.setPaused(value);this.community.setPaused(value);this.operation.setPaused(value);}
 presentResults():void{
  if(!this.complete)throw new Error('La ceremonia debe completar todas sus acciones antes del reconocimiento');
  this.cue('results','hero-community-and-operation-complete');
 }
 diagnostics():Record<string,unknown>{return{active:this.active,complete:this.complete,phase:this.phase,paused:this.paused,cues:this.events.snapshot(),drawLog:[...this.draws],actors:[['hero',this.hero],['community',this.community]].map(([role,a])=>{const actor=a as WholePoseActor<CeremonyPose>;return{role,active:actor.active,complete:actor.done,frame:actor.sprite.frame.name,page:actor.sprite.texture.key,visible:actor.sprite.visible,drawnFrames:actor.drawnFrames,frameIndex:actor.displayedIndex,phase:actor.displayedPose?.phase,bounds:actor.visibleBounds,scale:actor.sprite.scaleX,rotation:actor.sprite.rotation,playback:actor.diagnostics()};})};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.hero.destroy();this.community.destroy();this.heroShadow.destroy();this.communityShadow.destroy();this.operation.destroy();}
}
