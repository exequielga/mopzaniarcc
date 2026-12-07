/** Result-only choreography: complete, previously authored drawings. */
export type MascotClip='celebrate'|'wave';
export interface MascotPose {readonly clip:MascotClip;readonly index:number;readonly holdMs:number}
export const MASCOT_FRAME_SIZE=512;
export const MASCOT_BASELINE=490;
export const MASCOT_SCALE=.64;
export const CELEBRATION_COUNT=12;
export const WAVE_COUNT=16;
export function mascotSequence(reducedMotion:boolean):readonly MascotPose[]{
 if(reducedMotion)return [{clip:'celebrate',index:11,holdMs:600}];
 return [
  ...Array.from({length:CELEBRATION_COUNT},(_,index):MascotPose=>({clip:'celebrate',index,holdMs:index===0?100:index===11?300:100})),
  ...Array.from({length:WAVE_COUNT},(_,index):MascotPose=>({clip:'wave',index,holdMs:index===0?100:index===15?600:100})),
 ];
}
/** Keep every pose for at least one update; do not catch up by skipping drawings. */
export class MascotPlayback {
 private index=0;private elapsed=0;
 readonly poses:readonly MascotPose[];
 constructor(reducedMotion:boolean){this.poses=mascotSequence(reducedMotion);}
 get pose():MascotPose{return this.poses[this.index]!;}
 get done():boolean{return this.index===this.poses.length-1&&this.elapsed>=this.pose.holdMs;}
 update(delta:number):boolean{
  if(this.done||!Number.isFinite(delta)||delta<=0)return false;
  this.elapsed+=Math.min(delta,100);
  if(this.elapsed<this.pose.holdMs)return false;
  if(this.index===this.poses.length-1){this.elapsed=this.pose.holdMs;return false;}
  this.elapsed=Math.min(this.elapsed-this.pose.holdMs, this.poses[this.index+1]!.holdMs-1);this.index++;return true;
 }
}
