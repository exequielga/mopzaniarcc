import Phaser from 'phaser';
import type {ConstructionView} from '../world/MissionWorld';
import type {InstalledPart} from '../world/BridgeView';
import {CinemaClock,validateCinemaManifest,type CinemaFrame,type CinemaManifest} from './CinemaClock';

export const cinemaCacheKey=(f:CinemaFrame):string=>(f.path.startsWith('assets/water45/')?'water':f.path.startsWith('assets/road44/')?'road':f.path.startsWith('assets/airport43/')?'airport':'bridge')+'-cinema-'+f.sha256.slice(0,20);
export function releaseCinemaCache(scene:Phaser.Scene):void{for(const key of scene.cache.binary.getKeys())if(/^(bridge|airport|road|water)-cinema-/.test(key))scene.cache.binary.remove(key);}
export function loadCinema(scene:Phaser.Scene,raw:unknown):void{
 const m=validateCinemaManifest(raw);
 for(const f of m.frames)if(!scene.cache.binary.exists(cinemaCacheKey(f)))scene.load.binary(cinemaCacheKey(f),f.path);
}

/** One complete painted scene per frame. No bridge part sprites are created.
 * Compressed local resources remain in the binary cache; only current/next/final
 * bitmaps and one canvas texture are resident, avoiding a full GPU texture per frame. */
export class WholeSceneCinema implements ConstructionView {
 readonly availability='ready' as const;
 readonly components:InstalledPart[]=[];
 readonly parts:Phaser.GameObjects.Image[]=[];
 readonly roadY=470*1080/941;
 stage=0;
 private readonly manifestData:CinemaManifest;
 private readonly clock:CinemaClock;
 private readonly surface:Phaser.Textures.CanvasTexture;
 private readonly image:Phaser.GameObjects.Image;
 private resultsBackdrop:Phaser.GameObjects.Image|undefined;
 private resultsFrame:Phaser.GameObjects.Graphics|undefined;private resultsCaption:Phaser.GameObjects.Text|undefined;
 private readonly foreground:{image:Phaser.GameObjects.Image;shape:Phaser.GameObjects.Graphics;mask:Phaser.Display.Masks.GeometryMask}[]=[];
 private readonly surfaceKey:string;
 private readonly buffers=new Map<number,ArrayBuffer>();
 private readonly bitmaps=new Map<number,ImageBitmap>();
 private readonly decoding=new Map<number,Promise<void>>();
 private ready=false;private active=false;private destroyed=false;private lastElapsed=0;
 private readonly preparationStartedAt=performance.now();private preparationMs:number|null=null;
 private lastRenderedId:string|undefined;
 private pendingDrawIndex:number|undefined;
 private readonly afterRender=():void=>{
  if(this.destroyed||this.pendingDrawIndex===undefined||!this.scene.sys.isActive()||!this.scene.sys.isVisible())return;
  const renderer=this.scene.game.renderer;
  if(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer&&renderer.gl.isContextLost())return;
  const index=this.pendingDrawIndex;this.pendingDrawIndex=undefined;this.clock.acknowledgeDraw(index);
  this.lastRenderedId=this.manifestData.frames[index]!.id;
  const final=this.manifestData.frames.length-1;
  for(const [old,decoded]of this.bitmaps)if(old!==index&&old!==index+1&&old!==final){decoded.close();this.bitmaps.delete(old);}
  void this.decode(index+1).catch(error=>{if(!this.destroyed)this.scene.scene.start('Error',{failures:[String(error)]});});
 };
 constructor(private readonly scene:Phaser.Scene,raw:unknown,private readonly onFrame:(frame:CinemaFrame,index:number)=>void){
  this.manifestData=validateCinemaManifest(raw);this.clock=new CinemaClock(this.manifestData.frames,this.manifestData.finalFrameId);
  const namespace=this.manifestData.sceneId??'bridge';this.surfaceKey=namespace+'-cinema-surface-'+scene.sys.settings.key;
  if(scene.textures.exists(this.surfaceKey))throw new Error('La superficie cinematográfica anterior no se liberó');
  const surface=scene.textures.createCanvas(this.surfaceKey,this.manifestData.width,this.manifestData.height);
  if(!surface)throw new Error('No se pudo crear la superficie cinematográfica');this.surface=surface;
  this.image=scene.add.image(960,540,this.surfaceKey).setDisplaySize(1920,1080).setDepth(1).setVisible(false).setName(namespace+'-whole-scene-cinema');
  scene.game.events.on(Phaser.Core.Events.POST_RENDER,this.afterRender);
  void this.prepare().catch(error=>{if(!this.destroyed)this.scene.scene.start('Error',{failures:[String(error instanceof Error?error.message:error)]});});
 }
 private async prepare():Promise<void>{
  await Promise.all(this.manifestData.frames.map(async(f,index)=>{
   const data:unknown=this.scene.cache.binary.get(cinemaCacheKey(f));if(!(data instanceof ArrayBuffer))throw new Error('Falta el fotograma local: '+f.path);
   const digest=await crypto.subtle.digest('SHA-256',data),hash=[...new Uint8Array(digest)].map(n=>n.toString(16).padStart(2,'0')).join('');
   if(hash!==f.sha256){this.scene.cache.binary.remove(cinemaCacheKey(f));throw new Error('El fotograma no coincide con la versión verificada: '+f.path);}
   if(!this.destroyed)this.buffers.set(index,data);
  }));
  if(this.destroyed)return;
  await Promise.all([this.decode(0),this.decode(1),this.decode(this.manifestData.frames.length-1)]);
  if(!this.destroyed){this.preparationMs=performance.now()-this.preparationStartedAt;this.ready=true;}
 }
 private decode(index:number):Promise<void>{
  if(index<0||index>=this.manifestData.frames.length||this.bitmaps.has(index)||this.destroyed)return Promise.resolve();
  const existing=this.decoding.get(index);if(existing)return existing;
  const data=this.buffers.get(index);if(!data)return Promise.reject(new Error('Fotograma sin verificar'));
  const job=(async()=>{
   const bitmap=await createImageBitmap(new Blob([data],{type:'image/webp'}));
   if(this.destroyed){bitmap.close();return;}
   if(bitmap.width!==this.manifestData.width||bitmap.height!==this.manifestData.height){bitmap.close();throw new Error('Dimensiones de escena cinematográfica incorrectas');}
   this.bitmaps.set(index,bitmap);
  })();this.decoding.set(index,job);void job.finally(()=>this.decoding.delete(index)).catch(()=>{});return job;
 }
 allowedStage=7;
 get nextStage():number|undefined{return this.clock.nextStage;}
 get complete():boolean{return this.ready&&this.clock.done&&this.lastRenderedId===this.manifestData.finalFrameId;}
 get label():string{return this.clock.frame?.label??'Terreno original';}
 get visualStage():number{return this.clock.frame?.stage??0;}
 get operation():CinemaFrame['operation']{return this.clock.frame?.operation;}
 /** Reframe the real final scene once for a results overview, never as animation. */
 addFinalForeground(name:string,polygons:readonly(readonly(readonly[number,number])[])[],depth:number):void{
  if(!this.complete)throw new Error('La oclusión final requiere la obra completa');
  const shape=this.scene.make.graphics({x:0,y:0},false).fillStyle(0xffffff);
  for(const polygon of polygons)shape.fillPoints(polygon.map(p=>new Phaser.Math.Vector2(p[0],p[1])),true);
  const mask=shape.createGeometryMask(),image=this.scene.add.image(960,540,this.surfaceKey).setDisplaySize(1920,1080).setDepth(depth).setMask(mask).setName(name);
  this.foreground.push({image,shape,mask});
 }
 private clearForeground():void{for(const item of this.foreground){item.image.clearMask();item.image.destroy();item.mask.destroy();item.shape.destroy();}this.foreground.length=0;}
 presentOverview(x:number,y:number,width:number,height:number,caption:string):{scale:number;offset:readonly[number,number]}{
  if(!this.complete)throw new Error('La vista final requiere todos los fotogramas dibujados');
  // Reuse the same final canvas as the full-size ground behind the overview;
  // the unchanged protagonist and crew keep their real foreground support.
  this.resultsBackdrop??=this.scene.add.image(960,540,this.surfaceKey).setDisplaySize(1920,1080).setDepth(.5).setName('completed-worksite-results-ground');
  this.clearForeground();const imageWidth=width-40,imageHeight=imageWidth*this.manifestData.height/this.manifestData.width;
  this.image.setPosition(x,y).setDisplaySize(imageWidth,imageHeight);
  this.resultsFrame??=this.scene.add.graphics().setDepth(.75).fillStyle(0x12305a).lineStyle(5,0xffdc64).fillRoundedRect(x-width/2+8,y-height/2-10,width-16,height+38,22).strokeRoundedRect(x-width/2+8,y-height/2-10,width-16,height+38,22);
  this.resultsCaption??=this.scene.add.text(x,y+height/2+8,caption,{fontFamily:'Nunito',fontSize:'25px',fontStyle:'bold',color:'#fff1b0'}).setOrigin(.5).setDepth(2);
  return{scale:imageWidth/this.manifestData.width,offset:[x-imageWidth/2,y-imageHeight/2]};
 }
 setStage(stage:number):void{this.stage=Math.max(0,Math.min(this.manifestData.frames.at(-1)!.stage,Math.round(stage)));}
 pending(_elapsed:number):undefined{return undefined;}
 manifest():unknown{return [];}
 construct(elapsed:number):void{
  if(this.destroyed||this.complete)return;
  const delta=this.active?Math.max(0,elapsed-this.lastElapsed):0;this.active=true;this.lastElapsed=elapsed;
  if(!this.ready||this.pendingDrawIndex!==undefined)return;
  this.clock.update(delta,this.allowedStage);
  const index=this.clock.requestedIndex;
  if(index!==this.clock.displayedIndex){
   const bitmap=this.bitmaps.get(index);
   if(bitmap){
    this.surface.context.clearRect(0,0,this.manifestData.width,this.manifestData.height);
    this.surface.context.drawImage(bitmap,0,0);this.surface.refresh();this.image.setVisible(true);
    this.pendingDrawIndex=index;const frame=this.manifestData.frames[index]!;this.onFrame(frame,index);
   }else void this.decode(index).catch(error=>{if(!this.destroyed)this.scene.scene.start('Error',{failures:[String(error)]});});
  }
 }
 diagnostics():unknown{return{ready:this.ready,preparationMs:this.preparationMs,active:this.active,expectedFrames:this.manifestData.frames.length,frameIndex:this.clock.displayedIndex,frameId:this.lastRenderedId??null,requestedIndex:this.clock.requestedIndex,visualStage:this.visualStage,label:this.label,complete:this.complete,displayedFrames:this.clock.displayedFrames,finalFrameId:this.manifestData.finalFrameId,finalGeometryVerified:this.manifestData.finalGeometryVerified,renderer:'complete-scene-canvas',drawAcknowledgement:'post-render',assembledBridgeParts:0};}
 destroy():void{
  if(this.destroyed)return;this.destroyed=true;this.scene.game.events.off(Phaser.Core.Events.POST_RENDER,this.afterRender);for(const bitmap of this.bitmaps.values())bitmap.close();this.bitmaps.clear();this.buffers.clear();this.clearForeground();this.resultsFrame?.destroy();this.resultsCaption?.destroy();this.resultsBackdrop?.destroy();this.image.destroy();this.scene.textures.remove(this.surfaceKey);
 }
}
