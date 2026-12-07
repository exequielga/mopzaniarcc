/** A small, deterministic player for already presented complete drawings.
 * Begin at the ceremony's final pose and walk back/forward through adjacent
 * drawings. Never jump from the last drawing to the first, replay narrative
 * events, assemble limbs, or skip poses after a suspended render. */
export class VictoryPoseLoop<T>{
 private index:number;private direction=-1;private held=0;
 private readonly interval:number;
 constructor(private readonly poses:readonly T[],fps:number){
  if(poses.length<2||!Number.isFinite(fps)||fps<1||fps>24)throw new Error('Ciclo de victoria inválido');
  this.index=poses.length-1;this.interval=1000/fps;
 }
 get current():T{return this.poses[this.index]!;}
 tick(delta:number):T|undefined{
  if(!Number.isFinite(delta)||delta<=0)return;
  if(delta>250){this.held=0;return;}
  this.held+=delta;if(this.held+1e-6<this.interval)return;
  this.held=Math.max(0,Math.min(this.held-this.interval,this.interval/2));
  if(this.index===0)this.direction=1;
  else if(this.index===this.poses.length-1)this.direction=-1;
  this.index+=this.direction;return this.current;
 }
}
