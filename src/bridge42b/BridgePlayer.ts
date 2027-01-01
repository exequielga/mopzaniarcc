import Phaser from 'phaser';
import {AnimationStateMachine} from '../animation/AnimationStateMachine';
import type {AnimationName} from '../animation/manifest';
import type {Basket} from '../gameplay/types';
import {bridgeManifest,registerBridge} from './assets';
import {HERO_GEOMETRY,heroBasket,heroSpriteY} from './HeroGeometry';
import {preferences} from '../settings';
import {resultArtPlan} from '../artistic/ResultArtModel';
import {ResultMascot} from '../artistic/ResultMascot';

/** Whole illustrated frames only. No mirrored badge, modular limb or body tween. */
export class BridgePlayer {
 readonly sprite:Phaser.GameObjects.Sprite;
 readonly machine=new AnimationStateMachine();
 private direction=1;private moving=false;private idleTime=0;private starts=1;
 private readonly frames=new Map(bridgeManifest.frames.map(f=>[f.key,f]));
 private prepared=false;private anticipation=0;
 private clip='idle';
 private stride=1;
 private resultMode=false;
 private resultMascot:ResultMascot|undefined;
 constructor(private readonly scene:Phaser.Scene,x:number){
  registerBridge(scene);const c=bridgeManifest.clips.idle!;
  this.sprite=scene.add.sprite(x,heroSpriteY(),c.page,c.frames[0]).setOrigin(.5,1).setScale(HERO_GEOMETRY.scale).setDepth(20).play('bridge42-idle');
  this.sprite.on(Phaser.Animations.Events.ANIMATION_COMPLETE,()=>{
   if(this.resultMode)return; // retain the last complete celebration drawing
   if(this.machine.state==='hit'){this.request('recover',true);return;}
   this.prepared=false;this.machine.request(this.moving?'run':'idle',true);this.play(this.moving?`run-${this.direction<0?'left':'right'}`:'idle');
  });
  this.sprite.on(Phaser.Animations.Events.ANIMATION_UPDATE,(_a:unknown,f:Phaser.Animations.AnimationFrame)=>{
   if(this.machine.state==='run'&&(f.index===1||f.index===7))scene.events.emit('hormigon-footstep',this.sprite.x,1020);
  });
 }
 private play(clip:string):void{this.starts++;this.clip=clip;this.sprite.play('bridge42-'+clip);}
 request(name:AnimationName,force=false):void{
  const special=['bonus','star-catch','super-combo','magnet-catch','powerup-activate','shield-impact'].includes(name);
  if(name==='catch'||special){
   // Reception is interruptible: every real collision gets a fresh response.
   const ready=this.prepared&&this.clip==='catch';this.prepared=false;this.machine.request(name,true);
   this.play(special?'special':'catch');
   if(ready)this.sprite.anims.setCurrentFrame(this.sprite.anims.currentAnim!.frames[3]!);
   return;
  }
  if(!this.machine.request(name,force))return;
  this.prepared=false;
  const clip=name==='run'?`run-${this.direction<0?'left':'right'}`:name==='run-start'?this.direction<0?'start-left':'start':name==='run-stop'?this.direction<0?'stop-left':'stop':name==='turn'?'turn':['idle','blink','hit','recover'].includes(name)?name:['wave','celebrate','clap','victory-jump','record-celebration','mission-complete','trophy','encourage'].includes(name)?'celebrate':'idle';
  this.play(clip==='turn'&&this.direction>0?'turn-right':clip);
 }
 /** Results-only: preserve the world position, scale and visibility. */
 presentResult(won:boolean,record:boolean):void{
  if(this.resultMode)return;
  this.resultMode=true;this.prepared=false;this.moving=false;
  const plan=resultArtPlan(won,record,preferences.reducedMotion);this.machine.request(plan.state,true);
  this.sprite.anims.stop();this.sprite.anims.timeScale=1;
  if(won){this.resultMascot=ResultMascot.create(this.scene,this.sprite,preferences.reducedMotion);if(this.resultMascot)return;}
  if(plan.frame){const c=bridgeManifest.clips[plan.clip]!;this.clip=plan.clip;this.sprite.setTexture(c.page,plan.frame==='last'?c.frames.at(-1)!:c.frames[0]!);}
  else this.play(plan.clip);
 }
 prepareCatch():void{
  if(this.prepared||!['idle','run','blink','run-start','run-stop'].includes(this.machine.state))return;
  this.prepared=true;this.anticipation=0;this.machine.request('catch',true);this.play('catch');
 }
 update(delta:number,velocity:number):void{
  if(this.resultMode){this.resultMascot?.update(delta);return;}
  const moving=Math.abs(velocity)>(this.moving?34:45),dir=moving?Math.sign(velocity):this.direction;
  if(this.prepared){
   this.anticipation+=delta;
   if(this.anticipation>=90&&!this.sprite.anims.isPaused){this.sprite.anims.setCurrentFrame(this.sprite.anims.currentAnim!.frames[3]!);this.sprite.anims.pause();}
   if(this.anticipation>650){this.prepared=false;this.machine.request(moving?'run':'idle',true);this.play(moving?`run-${dir<0?'left':'right'}`:'idle');}
  }else if(moving){
   if(dir!==this.direction){this.direction=dir;this.request('turn');}
   else if(!this.moving)this.request('run-start');
   else if(['idle','blink'].includes(this.machine.state))this.request('run',true);
   this.idleTime=0;
  }else{
   if(this.moving)this.request('run-stop');this.idleTime+=delta;
   if(this.idleTime>3800&&this.machine.state==='idle'){this.request('blink');this.idleTime=0;}
  }
  this.direction=dir;this.moving=moving;
  // Smooth the cadence, keeping movement, contact frames and collision rules independent.
  const running=this.machine.state==='run';
  const target=Phaser.Math.Clamp(Math.abs(velocity)/300,.3,3);
  const blend=1-Math.exp(-Math.min(80,Math.max(0,delta))/52);
  this.stride=running?this.stride+(target-this.stride)*blend:1;
  this.sprite.anims.timeScale=this.stride;
 }
 get basket():Basket{
  const f=this.frames.get(String(this.sprite.frame.name))!,b=f.basket!;
  return heroBasket(this.sprite.x,b);
 }
 faceLeft(left:boolean):void{this.direction=left?-1:1;}
 pause(paused:boolean):void{if(paused)this.sprite.anims.pause();else this.sprite.anims.resume();}
 diagnostics():unknown{const f=this.frames.get(String(this.sprite.frame.name))!;return{x:this.sprite.x,y:this.sprite.y,scaleX:this.sprite.scaleX,scaleY:this.sprite.scaleY,rotation:this.sprite.rotation,originX:.5,originY:1,displayWidth:this.sprite.displayWidth,displayHeight:this.sprite.displayHeight,frameWidth:384,frameHeight:384,frame:f.key,animation:this.machine.state,clip:this.clip,resultMode:this.resultMode,resultMascot:this.resultMascot?.diagnostics()??null,starts:this.starts,basket:this.basket,visibleBounds:f.visibleBounds,prepared:this.prepared,geometry:HERO_GEOMETRY,art:'bridge42b-whole-entity'};}
 destroy():void{this.resultMascot?.destroy();this.resultMascot=undefined;this.sprite.removeAllListeners();this.sprite.destroy();}
}

