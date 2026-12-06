import type Phaser from 'phaser';
import type{AudioSystem}from'./AudioSystem';

/** Suspends the entire scene step, including Phaser PRE_UPDATE systems. */
export class WorldPauseSystem{
 private value=false;private began=0;private animations:Animation[]=[];
 get paused():boolean{return this.value;}
 constructor(private readonly scene:Phaser.Scene,private readonly audio:AudioSystem,private readonly root:HTMLElement){}
 set(paused:boolean):boolean{
  if(paused===this.value)return false;this.value=paused;
  if(paused){
   this.began=Date.now();this.animations=this.root.getAnimations({subtree:true}).filter(a=>a.playState==='running');for(const a of this.animations)a.pause();
   this.audio.pause(true);this.scene.sys.pause();
  }else{
   // Phaser 3.90 TweenManager owns a wall clock: discard suspended wall time.
   const gap=Math.max(0,Date.now()-this.began);this.scene.tweens.startTime+=gap;this.scene.tweens.prevTime+=gap;
   this.audio.pause(false);this.scene.sys.resume();for(const a of this.animations)if(a.playState==='paused')a.play();this.animations=[];
  }
  return true;
 }
 destroy():void{for(const a of this.animations)a.cancel();this.animations=[];this.value=false;}
}
