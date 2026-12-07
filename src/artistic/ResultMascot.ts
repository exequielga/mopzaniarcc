import type Phaser from 'phaser';
import {menuManifest} from '../menu/assets';
import {HERO_GEOMETRY} from '../bridge42b/HeroGeometry';
import {MascotPlayback,MASCOT_BASELINE,MASCOT_FRAME_SIZE,MASCOT_SCALE,CELEBRATION_COUNT,WAVE_COUNT} from './MascotChoreography';
const clips=['celebrate','wave'] as const;
/** Same canonical menu atlas paths/keys; no new files or duplicate texture keys. */
export function loadResultMascot(scene:Phaser.Scene):void{
 for(const name of clips){const clip=menuManifest.clips[name];const page=menuManifest.pages.find(p=>p.key===clip?.page);
  if(page&&!scene.textures.exists(page.key))scene.load.atlas(page.key,page.image,page.data);
 }
}
function available(scene:Phaser.Scene):boolean{
 return clips.every(name=>{const c=menuManifest.clips[name];return !!c&&c.frames.length===(name==='celebrate'?CELEBRATION_COUNT:WAVE_COUNT)&&c.frameSize.every(n=>n===MASCOT_FRAME_SIZE)&&scene.textures.exists(c.page)&&c.frames.every(f=>scene.textures.get(c.page).has(f));});
}
/** Decorative actor, created only after a real completed construction. The gameplay sprite remains the canonical collision/diagnostic source, but is hidden. */
export class ResultMascot {
 private readonly actor:Phaser.GameObjects.Sprite;
 private readonly playback:MascotPlayback;
 private disposed=false;
private constructor(scene:Phaser.Scene,original:Phaser.GameObjects.Sprite,reducedMotion:boolean){
  this.playback=new MascotPlayback(reducedMotion);
  const pose=this.playback.pose,c=menuManifest.clips[pose.clip]!;
  this.actor=scene.add.sprite(original.x,HERO_GEOMETRY.groundY,c.page,c.frames[pose.index]!).setName('result-mascot-05b').setOrigin(.5,MASCOT_BASELINE/MASCOT_FRAME_SIZE).setScale(MASCOT_SCALE).setDepth(original.depth).setScrollFactor(original.scrollFactorX,original.scrollFactorY);
  original.setVisible(false);
 }
 static create(scene:Phaser.Scene,original:Phaser.GameObjects.Sprite,reducedMotion:boolean):ResultMascot|undefined{
  // Water owns its special ceremony and hides the gameplay hero; do not duplicate it.
  if(!original.visible||!available(scene))return undefined;
  return new ResultMascot(scene,original,reducedMotion);
 }
 update(delta:number):void{
  if(this.disposed)return;
  if(this.playback.update(delta)){const p=this.playback.pose,c=menuManifest.clips[p.clip]!;this.actor.setTexture(c.page,c.frames[p.index]!);}
 }
 diagnostics(){return {clip:this.playback.pose.clip,frame:this.actor.frame.name,done:this.playback.done,visible:this.actor.visible,scale:this.actor.scaleX,groundY:this.actor.y};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.actor.destroy();}
}
