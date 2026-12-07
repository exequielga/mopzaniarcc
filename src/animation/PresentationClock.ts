import type {CinemaFrame} from '../bridge42b/CinemaClock';

export type PresentationWait='resource'|'interactive'|'presentation';
export interface PresentationOptions {readonly narrative?:(frame:CinemaFrame)=>boolean}
const EPSILON=.000001;
/** A delayed render may close ONE already-visible dwell. Its excess never
 * becomes a queue of unseen pictures. Ordinary render quantization carries a
 * bounded remainder; narrative/final dwells and explicit waits reset it. */
export class CinemaClock {
 private requested=0;private visible=-1;private held=0;private realHeld=0;private entryCredit=0;private credit=0;private finished=false;
 private paused=false;private pauseAt:number|undefined;private pausedTime=0;
 private barrier=false;
 private activeMs=0;private resourceMs=0;private interactiveMs=0;private presentationMs=0;private discardedGapMs=0;private resynchronizedMs=0;
 private readonly drawn:string[]=[];
 private readonly draws:{id:string;index:number;activeMs:number;wallMs:number;creditMs:number}[]=[];
 constructor(private readonly frames:readonly CinemaFrame[],private readonly finalId:string,private readonly options:PresentationOptions={}){
  if(!frames.length||frames.at(-1)!.id!==finalId||!frames.at(-1)!.complete||new Set(frames.map(f=>f.id)).size!==frames.length||frames.some(f=>!Number.isFinite(f.holdMs)||f.holdMs<=0))throw new Error('Final cinematográfico no autorizado');
 }
 private narrative(index:number):boolean{const f=this.frames[index]!;return f.complete||('dwell'in f&&f.dwell==='narrative')||this.options.narrative?.(f)===true;}
 get requestedIndex():number{return this.requested;}
 get displayedIndex():number{return this.visible;}
 get done():boolean{return this.finished;}
 get frame():CinemaFrame|undefined{return this.frames[this.visible];}
 /** Geometry starts at0 even when the next deadline inherits sub-frame credit. */
 get progress():number{return this.frame?Math.min(1,this.realHeld/Math.max(EPSILON,this.frame.holdMs-this.entryCredit)):0;}
 get nextStage():number|undefined{return this.visible>=0&&this.visible===this.requested&&this.held+EPSILON>=this.frame!.holdMs?this.frames[this.visible+1]?.stage:undefined;}
 get displayedFrames():readonly string[]{return [...this.drawn];}
 acknowledgeDraw(index:number,wallMs=performance.now()):void{
  if(this.finished||index!==this.requested||index!==this.visible+1)throw new Error('Orden de dibujo cinematográfico incorrecto');
  this.visible=index;this.entryCredit=this.narrative(index)?0:this.credit;this.held=this.entryCredit;this.realHeld=0;this.credit=0;
  const id=this.frames[index]!.id;this.drawn.push(id);this.draws.push({id,index,activeMs:this.activeMs,wallMs,creditMs:this.entryCredit});
 }
 setPaused(value:boolean,at=performance.now()):void{
  if(value===this.paused)return;this.paused=value;
  if(value)this.pauseAt=at;else if(this.pauseAt!==undefined){this.pausedTime+=Math.max(0,at-this.pauseAt);this.pauseAt=undefined;}
 }
 wait(delta:number,reason:PresentationWait):void{
  if(this.finished||this.paused)return;const ms=Number.isFinite(delta)?Math.max(0,delta):0;
  if(reason==='resource')this.resourceMs+=ms;else if(reason==='interactive')this.interactiveMs+=ms;else this.presentationMs+=ms;
  this.resynchronizedMs+=this.credit;this.credit=0;
 }
 update(delta:number,allowedStage=7):void{
  if(this.finished||this.paused)return;const raw=Number.isFinite(delta)?Math.max(0,delta):0;
  if(this.visible<0||this.visible!==this.requested){this.wait(raw,'presentation');return;}
  const frame=this.frame!,next=this.frames[this.visible+1];
  if(this.barrier){
   this.wait(raw,'interactive');
   if(next&&next.stage<=allowedStage){this.requested=this.visible+1;this.barrier=false;}
   return;
  }
  const gap=raw>250,accepted=gap?Math.min(raw,Math.max(0,frame.holdMs-this.held)):raw;
  this.discardedGapMs+=raw-accepted;this.held+=accepted;this.realHeld+=accepted;this.activeMs+=accepted;
  if(this.held+EPSILON<frame.holdMs)return;
  if(!next){this.finished=frame.id===this.finalId&&frame.complete&&this.drawn.length===this.frames.length;return;}
  const remainder=Math.max(0,this.held-frame.holdMs);
  if(next.stage>allowedStage){this.interactiveMs+=remainder;this.activeMs-=remainder;this.held=frame.holdMs;this.realHeld=frame.holdMs-this.entryCredit;this.credit=0;this.barrier=true;return;}
  // Never carry more than one display quantum or leave a new drawing with
  // less than1/120s of its own active presentation. Slow devices show all
  // drawings in order and report slowdown instead of growing unlimited debt.
  this.credit=gap||this.narrative(this.visible+1)?0:Math.min(remainder,raw,Math.max(0,next.holdMs-1000/120));
  this.resynchronizedMs+=remainder-this.credit;this.requested=this.visible+1;
 }
 diagnostics(){return{activeMs:this.activeMs,pausedMs:this.pausedTime,resourceWaitMs:this.resourceMs,interactiveWaitMs:this.interactiveMs,presentationWaitMs:this.presentationMs,discardedGapMs:this.discardedGapMs,resynchronizedMs:this.resynchronizedMs,nominalMs:this.frames.reduce((n,f)=>n+f.holdMs,0),heldMs:this.realHeld,deadlineCreditMs:this.entryCredit,pendingCreditMs:this.credit,draws:[...this.draws],largeDeltaPolicy:'>250ms: close at most the current visible dwell; discard excess; never skip or carry the gap'};}
}
