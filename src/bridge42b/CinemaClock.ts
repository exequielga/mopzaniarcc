export type AircraftOperation='parked'|'taxi'|'aligned'|'accelerating'|'rotate'|'lift-off'|'climb'|'departed';
export interface CinemaFrame {readonly id:string;readonly path:string;readonly sha256:string;readonly holdMs:number;readonly stage:number;readonly label:string;readonly complete:boolean;readonly operation?:AircraftOperation}
export interface CinemaManifest {readonly version:1;readonly sceneId?:'bridge'|'airport'|'road'|'water';readonly completionRole?:'ready-for-first-flight'|'ready-for-first-journey'|'ready-for-inauguration';readonly width:number;readonly height:number;readonly frames:readonly CinemaFrame[];readonly finalFrameId:string;readonly finalGeometryVerified:boolean}

export function validateCinemaManifest(raw:unknown):CinemaManifest {
 const m=raw as CinemaManifest|null;
 if(!m||m.version!==1||!Number.isInteger(m.width)||!Number.isInteger(m.height)||m.width<1280||m.width>3840||m.height<720||m.height>2160||m.width/m.height<1.7||m.width/m.height>1.82||!Array.isArray(m.frames)||m.frames.length<42||m.frames.length>90||m.finalGeometryVerified!==true||(m.sceneId!==undefined&&!['bridge','airport','road','water'].includes(m.sceneId)))throw new Error('La secuencia completa todavía no está verificada');
 const airport=m.sceneId==='airport',road=m.sceneId==='road',water=m.sceneId==='water',localPath=water?/^assets\/water45\/[a-z0-9/_-]+\.webp$/:road?/^assets\/road44\/[a-z0-9/_-]+\.webp$/:airport?/^assets\/airport43\/[a-z0-9/_-]+\.webp$/:/^assets\/bridge42b1\/[a-z0-9/_-]+\.webp$/;
 const ids=new Set<string>(),hashes=new Set<string>(),stages=new Set<number>();let prior=-1,total=0;
 for(const f of m.frames){
  if(!f||typeof f.id!=='string'||ids.has(f.id)||!localPath.test(f.path)||!/^[a-f0-9]{64}$/.test(f.sha256)||hashes.has(f.sha256)||!Number.isFinite(f.holdMs)||f.holdMs<50||f.holdMs>2000||!Number.isInteger(f.stage)||f.stage<0||f.stage<prior||f.stage>7||typeof f.label!=='string'||typeof f.complete!=='boolean'||(f.operation!==undefined&&(!airport||f.stage!==7||!['parked','taxi','aligned','accelerating','rotate','lift-off','climb','departed'].includes(f.operation))))throw new Error('Fotograma cinematográfico inválido');
  ids.add(f.id);hashes.add(f.sha256);stages.add(f.stage);prior=f.stage;total+=f.holdMs;
 }
 const last=m.frames.at(-1)!;if(last.id!==m.finalFrameId||!last.complete||last.stage!==7||m.frames.slice(0,-1).some(f=>f.complete)||stages.size!==8||total<8000||total>(airport||road?16000:12000)||(airport&&m.completionRole!=='ready-for-first-flight')||(road&&m.completionRole!=='ready-for-first-journey')||(water&&m.completionRole!=='ready-for-inauguration'))throw new Error('La secuencia no llega a una obra final comprobada');
 return m;
}

/** Advances only after each real frame has been drawn and held on screen.
 * Large time deltas, missing decodes and logical construction stages cannot
 * skip a frame or grant completion. Scene pause simply stops these ticks. */
export class CinemaClock {
 private requested=0;private visible=-1;private held=0;private finished=false;
 private readonly drawn:string[]=[];
 constructor(private readonly frames:readonly CinemaFrame[],private readonly finalId:string){
  if(!frames.length||frames.at(-1)!.id!==finalId||!frames.at(-1)!.complete||new Set(frames.map(f=>f.id)).size!==frames.length)throw new Error('Final cinematográfico no autorizado');
 }
 get requestedIndex():number{return this.requested;}
 get displayedIndex():number{return this.visible;}
 get done():boolean{return this.finished;}
 get frame():CinemaFrame|undefined{return this.frames[this.visible];}
 get progress():number{return this.frame?Math.min(1,this.held/this.frame.holdMs):0;}
 get nextStage():number|undefined{return this.visible>=0&&this.visible===this.requested&&this.held>=this.frames[this.visible]!.holdMs?this.frames[this.visible+1]?.stage:undefined;}
 get displayedFrames():readonly string[]{return [...this.drawn];}
 acknowledgeDraw(index:number):void{
  if(this.finished||index!==this.requested||index!==this.visible+1)throw new Error('Orden de dibujo cinematográfico incorrecto');
  this.visible=index;this.held=0;this.drawn.push(this.frames[index]!.id);
 }
 update(delta:number,allowedStage=7):void {
  if(this.finished||this.visible<0||this.visible!==this.requested)return;
  this.held=Math.min(this.frames[this.visible]!.holdMs,this.held+Math.max(0,delta));if(this.held<this.frames[this.visible]!.holdMs)return;
  if(this.visible===this.frames.length-1){this.finished=this.frame!.id===this.finalId&&this.frame!.complete&&this.drawn.length===this.frames.length;}
  else if(this.frames[this.visible+1]!.stage<=allowedStage)this.requested=this.visible+1;
 }
}
