import { retainCinema } from './CinemaMemory';
import Phaser from 'phaser';
import type {ConstructionView} from '../world/MissionWorld';
import type {InstalledPart} from '../world/BridgeView';
import {CinemaClock,validateCinemaManifest,type CinemaFrame,type CinemaManifest} from './CinemaClock';
import {BitmapWindow,type BitmapWindowOptions} from '../animation/BitmapWindow';
import {withinSurface} from '../animation/VehicleGeometry';

import { cinemaCacheKey, prepareCinema } from './PrepareCinema';
export { cinemaCacheKey };
export function releaseCinemaCache(scene:Phaser.Scene):void{for(const key of scene.cache.binary.getKeys())if(/^(bridge|airport|road|water)-cinema-/.test(key))scene.cache.binary.remove(key);}
export function loadCinema(scene:Phaser.Scene & {readonly deferCinema?: boolean},raw:unknown):void{
 const m=validateCinemaManifest(raw);
 if(scene.deferCinema)return;
 for(const f of m.frames)if(!scene.cache.binary.exists(cinemaCacheKey(f)))scene.load.binary(cinemaCacheKey(f),f.path);
}

/** One complete painted scene per frame. No bridge part sprites are created.
 * Compressed sources stay in the binary cache. A bounded decode window and one
 * canvas texture avoid a GPU texture for every complete scene. */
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
 private readonly foreground:{image:Phaser.GameObjects.Image;shape?:Phaser.GameObjects.Graphics;mask?:Phaser.Display.Masks.GeometryMask;textureKey?:string;debug?:Phaser.GameObjects.Image;pixels?:number}[]=[];
 private readonly surfaceKey:string;
 private readonly preparation = new AbortController();
 get readyForConstruction():boolean{return this.ready;}
 get preparationProgress():string{return this.buffers.size+' / '+this.manifestData.frames.length;}
 private readonly releaseBuffers:()=>void;
 private readonly buffers=new Map<number,ArrayBuffer>();
 private readonly window:BitmapWindow<ImageBitmap>;
 private paused=false;private failed=false;private verificationMs=0;
 private missingIndex:number|undefined;private decodeMisses=0;
 private pausedWindow:ReturnType<BitmapWindow<ImageBitmap>['diagnostics']>|undefined;
 private readonly uploads:{index:number;cpuMs:number}[]=[];
 private ready=false;private active=false;private destroyed=false;private lastElapsed=0;
 private readonly preparationStartedAt=performance.now();private preparationMs:number|null=null;
 private lastRenderedId:string|undefined;
 private pendingDrawIndex:number|undefined;
 private readonly afterRender=():void=>{
  if(this.destroyed||this.paused||this.pendingDrawIndex===undefined||!this.scene.sys.isActive()||!this.scene.sys.isVisible())return;
  const renderer=this.scene.game.renderer;
  if(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer&&renderer.gl.isContextLost())return;
  const index=this.pendingDrawIndex;this.pendingDrawIndex=undefined;this.clock.acknowledgeDraw(index);
  this.missingIndex=undefined;
  this.lastRenderedId=this.manifestData.frames[index]!.id;
  this.onFrame(this.manifestData.frames[index]!,index);
  if(index>0)void this.window.setWindow(index).catch(error=>this.fail(error));
 };
 constructor(private readonly scene:Phaser.Scene,raw:unknown,private readonly onFrame:(frame:CinemaFrame,index:number)=>void,private readonly onPrepareFrame?:(frame:CinemaFrame,index:number)=>void,options:BitmapWindowOptions={}){
  this.manifestData=validateCinemaManifest(raw);this.clock=new CinemaClock(this.manifestData.frames,this.manifestData.finalFrameId);
  this.window=new BitmapWindow(this.manifestData.frames.length,this.manifestData.width*this.manifestData.height*4,index=>this.decode(index),options);
  const namespace=this.manifestData.sceneId??'bridge';this.surfaceKey=namespace+'-cinema-surface-'+scene.sys.settings.key;
  if(scene.textures.exists(this.surfaceKey))throw new Error('La superficie cinematogrÃ¡fica anterior no se liberÃ³');
  const surface=scene.textures.createCanvas(this.surfaceKey,this.manifestData.width,this.manifestData.height);
  if(!surface)throw new Error('No se pudo crear la superficie cinematogrÃ¡fica');this.surface=surface;
  this.image=scene.add.image(960,540,this.surfaceKey).setDisplaySize(1920,1080).setDepth(1).setVisible(false).setName(namespace+'-whole-scene-cinema');
  scene.game.events.on(Phaser.Core.Events.POST_RENDER,this.afterRender);
  this.releaseBuffers=retainCinema(scene.cache.binary,this.manifestData.frames.map(cinemaCacheKey));
  void this.prepare().catch(error=>this.fail(error));
 }
 private fail(error:unknown):void{if(this.destroyed||this.failed)return;this.failed=true;this.scene.scene.start('Error',{failures:[String(error instanceof Error?error.message:error)]});}
 private async prepare():Promise<void>{
  const frames = this.manifestData.frames;
  // BitmapWindow needs the first drawing, its look-ahead and the final drawing.
  const needed = new Set([frames.length - 1]);
  for (let i = 0; i <= this.window.ahead && i < frames.length; i++) needed.add(i);
  let warmup: Promise<void> | undefined;
  await prepareCinema(frames, this.scene.cache.binary, this.preparation, (index, bytes) => {
   this.buffers.set(index, bytes);
   if (needed.delete(index) && needed.size === 0) {
    // Decode only verified bytes, within the existing memory budget.
    warmup = this.window.setWindow(0).catch(error => {
     this.preparation.abort();
     this.fail(error);
    });
   }
  });
  if (this.destroyed || this.failed || !warmup) return;
  this.verificationMs = performance.now() - this.preparationStartedAt;
  await warmup;
  if (!this.destroyed && !this.failed) {
   this.preparationMs = performance.now() - this.preparationStartedAt;
   this.ready = true;
  }
 }
 private async decode(index:number):Promise<ImageBitmap>{
  const data=this.buffers.get(index);if(!data)throw new Error('Fotograma sin verificar');
  const bitmap=await createImageBitmap(new Blob([data],{type:'image/webp'}));
  if(bitmap.width!==this.manifestData.width||bitmap.height!==this.manifestData.height){bitmap.close();throw new Error('Dimensiones de escena cinematogrÃ¡fica incorrectas');}
  return bitmap;
 }
 setPaused(value:boolean):void{if(value===this.paused)return;this.paused=value;this.clock.setPaused(value);this.pausedWindow=value?this.window.diagnostics():undefined;}
 allowedStage=7;
 get nextStage():number|undefined{return this.clock.nextStage;}
 get complete():boolean{return this.ready&&this.clock.done&&this.lastRenderedId===this.manifestData.finalFrameId;}
 get label():string{return this.clock.frame?.label??'Terreno original';}
 get visualStage():number{return this.clock.frame?.stage??0;}
 get operation():CinemaFrame['operation']{return this.clock.frame?.operation;}
 get artwork():Phaser.GameObjects.Image{return this.image;}
 /** Reframe the real final scene once for a results overview, never as animation. */
 addFinalForeground(name:string,polygons:readonly(readonly(readonly[number,number])[])[],depth:number,selection?:'metal'|'painted'):void{
  if(!this.complete)throw new Error('La oclusiÃ³n final requiere la obra completa');
  if(selection){
   const points=polygons.flat(),sx=this.manifestData.width/1920,sy=this.manifestData.height/1080;
   const x=Math.max(0,Math.floor(Math.min(...points.map(p=>p[0]))*sx)),y=Math.max(0,Math.floor(Math.min(...points.map(p=>p[1]))*sy));
   const w=Math.min(this.manifestData.width-x,Math.ceil(Math.max(...points.map(p=>p[0]))*sx)-x+1),h=Math.min(this.manifestData.height-y,Math.ceil(Math.max(...points.map(p=>p[1]))*sy)-y+1);
   const pixels=this.surface.context.getImageData(x,y,w,h);let selected=0;
   for(let i=0;i<w*h;i++){
    const j=i*4,r=pixels.data[j]!,g=pixels.data[j+1]!,b=pixels.data[j+2]!,max=Math.max(r,g,b),min=Math.min(r,g,b);
    const material=selection==='painted'||max>105&&max-min<max*.42;
    if(material&&withinSurface([(x+i%w+.5)/sx,(y+Math.floor(i/w)+.5)/sy],polygons))selected++;else pixels.data[j+3]=0;
   }
   const key=this.surfaceKey+'-foreground-'+name,texture=this.scene.textures.createCanvas(key,w,h);if(!texture)throw new Error('No se pudo crear el plano de oclusión');
   texture.context.putImageData(pixels,0,0);texture.refresh();
   const image=this.scene.add.image(x/sx,y/sy,key).setOrigin(0,0).setDisplaySize(w/sx,h/sy).setDepth(depth).setName(name);
   const debug=new URLSearchParams(location.search).get('calibration')==='1'?this.scene.add.image(x/sx,y/sy,key).setOrigin(0,0).setDisplaySize(w/sx,h/sy).setTint(0xff44ee).setAlpha(.38).setDepth(35):undefined;
   this.foreground.push({image,textureKey:key,pixels:selected,...(debug?{debug}:{})});return;
  }
  const shape=this.scene.make.graphics({x:0,y:0},false).fillStyle(0xffffff);
  for(const polygon of polygons)shape.fillPoints(polygon.map(p=>new Phaser.Math.Vector2(p[0],p[1])),true);
  const mask=shape.createGeometryMask(),image=this.scene.add.image(960,540,this.surfaceKey).setDisplaySize(1920,1080).setDepth(depth).setMask(mask).setName(name);
  this.foreground.push({image,shape,mask});
 }
 private clearForeground():void{for(const item of this.foreground){item.image.clearMask();item.image.destroy();item.debug?.destroy();item.mask?.destroy();item.shape?.destroy();if(item.textureKey)this.scene.textures.remove(item.textureKey);}this.foreground.length=0;}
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
  if(this.destroyed||this.paused||this.failed||this.complete)return;
  const delta=this.active?Math.max(0,elapsed-this.lastElapsed):0;this.active=true;this.lastElapsed=elapsed;
  if(!this.ready){this.clock.wait(delta,'resource');return;}
  if(this.pendingDrawIndex!==undefined){this.clock.wait(delta,'presentation');return;}
  if(this.clock.requestedIndex!==this.clock.displayedIndex&&!this.window.get(this.clock.requestedIndex)){
   // setWindow already owns the pending decode and its error handler.
   this.clock.wait(delta,'resource');return;
  }
  if(this.missingIndex===this.clock.requestedIndex)this.clock.wait(delta,'resource');
  else this.clock.update(delta,this.allowedStage);
  const index=this.clock.requestedIndex;
  if(index!==this.clock.displayedIndex){
   const bitmap=this.window.get(index);
   if(bitmap){
    this.onPrepareFrame?.(this.manifestData.frames[index]!,index);const began=performance.now();
    // Every decoded bitmap covers the entire canvas, including transparent pixels.
    const ctx = this.surface.context;
    const prior = ctx.globalCompositeOperation;
    ctx.globalCompositeOperation = 'copy';
    try { ctx.drawImage(bitmap,0,0); }
    finally { ctx.globalCompositeOperation = prior; }
    this.surface.refresh();
    if (!this.image.visible) this.image.setVisible(true);
    this.uploads.push({index,cpuMs:performance.now()-began});this.pendingDrawIndex=index;
   }else{this.clock.wait(0,'resource');if(this.missingIndex!==index){this.decodeMisses++;this.missingIndex=index;}}
  }
 }
 diagnostics():unknown{return{ready:this.ready,verifiedFrames:this.buffers.size,preparationMs:this.preparationMs,verificationMs:this.verificationMs,decodeMisses:this.decodeMisses,active:this.active,expectedFrames:this.manifestData.frames.length,frameIndex:this.clock.displayedIndex,frameId:this.lastRenderedId??null,requestedIndex:this.clock.requestedIndex,visualStage:this.visualStage,label:this.label,complete:this.complete,displayedFrames:this.clock.displayedFrames,finalFrameId:this.manifestData.finalFrameId,finalGeometryVerified:this.manifestData.finalGeometryVerified,renderer:'complete-scene-canvas',drawAcknowledgement:'post-render',assembledBridgeParts:0,timing:this.clock.diagnostics(),decode:this.pausedWindow??this.window.diagnostics(),canvasUpdates:[...this.uploads],compressedBytes:[...this.buffers.values()].reduce((n,b)=>n+b.byteLength,0)};}
 destroy():void{
  if(this.destroyed)return;this.destroyed=true;this.preparation.abort();this.scene.game.events.off(Phaser.Core.Events.POST_RENDER,this.afterRender);this.window.destroy();this.buffers.clear();this.releaseBuffers();this.clearForeground();this.resultsFrame?.destroy();this.resultsCaption?.destroy();this.resultsBackdrop?.destroy();this.image.destroy();this.scene.textures.remove(this.surfaceKey);
 }
}

