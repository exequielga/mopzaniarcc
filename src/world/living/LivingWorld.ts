import type Phaser from 'phaser';
import {bridgeManifest} from '../../bridge42b/assets';
import {LivingClock,placeLayers,sampleLayer,type Placement,type Site,type SampleGrid} from './LivingWorldModel';
import type {MissionEvent} from '../../missions/events';
import {LivingArtwork} from './LivingArtwork';
import {LivingWorldH2} from '../../artistic/LivingWorldH2';

const ATLAS='bridge42-environment';
const frameName=(frame:number)=>`environment-${String(frame).padStart(2,'0')}`;
const bounds=new Map(bridgeManifest.frames.filter(f=>f.page===ATLAS).map(f=>[f.key,f.visibleBounds]));
interface Actor {readonly placement:Placement;readonly image:Phaser.GameObjects.Image;frame:number;readonly scale:number;readonly cloudFrame:number}
function sampleBackground(scene:Phaser.Scene,key:string):SampleGrid|undefined{
 try{
  const source=scene.textures.get(key).getSourceImage() as CanvasImageSource;
  const canvas=document.createElement('canvas');canvas.width=240;canvas.height=135;
  const ctx=canvas.getContext('2d',{willReadFrequently:true});if(!ctx)return undefined;
  ctx.drawImage(source,0,0,canvas.width,canvas.height);
  const rgba=ctx.getImageData(0,0,canvas.width,canvas.height).data;
  return {width:canvas.width,height:canvas.height,rgba};
 }catch{return undefined;} // optional decoration must never block an actual mission
}
/** Reuses original complete environmental illustrations. No new textures, particles, timers, or camera movement. */
export class LivingWorld {
 private readonly actors:Actor[]=[];
 private readonly clock=new LivingClock();
 private paused=false;private stopped=false;private disposed=false;private reduced=false;
 readonly accents:LivingWorldH2;private readonly artwork:LivingArtwork;private source:Phaser.GameObjects.Image|undefined;
 private profile='collection';
 private layoutKey='';
 private readonly transition=(event:MissionEvent):void=>{
  if(event.type==='transition'&&event.state==='CONSTRUCTION')this.profile='construction';
 };
 constructor(private readonly scene:Phaser.Scene,readonly site:Site,backgroundKey:string,reduced:boolean,source?:Phaser.GameObjects.Image){
  const grid=sampleBackground(scene,backgroundKey);this.reduced=reduced;
  this.source=source;this.artwork=new LivingArtwork(scene,site);this.accents=new LivingWorldH2(scene,site);
  if(grid&&scene.textures.exists(ATLAS)){
   for(const [index,p] of placeLayers(site,grid).entries()){
    if(p.spec.kind==='ripple')continue; // the painted river now owns continuous flow
    const cloudFrame=index%2?9:8,frame=p.spec.kind==='cloud'?cloudFrame:p.spec.kind==='butterfly'?0:10;
    const key=frameName(frame),b=bounds.get(key);
    if(!b||!scene.textures.get(ATLAS).has(key))continue;
    // Stable scale across complete wing/wave drawings; only the transparent padding registration changes.
    const reference=p.spec.kind==='butterfly'?253:b[2]-b[0];
    const scale=p.spec.width/reference;
    const image=scene.add.image(p.center.x,p.center.y,ATLAS,key).setScale(scale).setDepth(p.spec.depth).setName(`living05h-${p.spec.kind}-${index}`);
    this.actors.push({placement:p,image,frame,scale,cloudFrame});this.register(this.actors.at(-1)!,frame);
   }
  }
  this.scene.events.on('mission-event',this.transition);
  this.paint();
 }
 private register(a:Actor,frame:number):void{
  const key=frameName(frame),b=bounds.get(key);if(!b||!this.scene.textures.get(ATLAS).has(key))return;
  if(a.image.frame.name!==key)a.image.setFrame(key);
  // Atlas cells are complete 384px illustrations; center the visible painted content.
  a.image.setOrigin((b[0]+b[2])/2/a.image.width,(b[1]+b[3])/2/a.image.height).setScale(a.scale);
  a.frame=frame;
 }
 private paint():void{
  for(const a of this.actors){
   const p=sampleLayer(a.placement,this.clock.time,this.clock.offset,this.reduced),visible=!this.stopped&&p.visible&&(this.clock.quality==='full'||!a.placement.spec.optional);
   a.image.setVisible(visible);if(!visible)continue;
   const frame=a.placement.spec.kind==='cloud'?a.cloudFrame:p.frame;
   if(frame!==a.frame)this.register(a,frame);
   const source=this.source,scale=source?source.displayWidth/1920:1,left=source?source.x-source.displayOriginX*source.scaleX:0,top=source?source.y-source.displayOriginY*source.scaleY:0;
   a.image.setPosition(left+p.x*scale,top+p.y*scale).setScale(a.scale*scale).setAlpha(p.alpha);
  }
 }
 setPresentation(source:Phaser.GameObjects.Image,profile:string):void{this.source=source;this.profile=profile;this.accents.setProfile(profile);const key=`${source.texture.key}/${source.x}/${source.y}/${source.displayWidth}/${source.displayHeight}`;if(key!==this.layoutKey){this.layoutKey=key;this.paint();this.artwork.update(this.clock.time,this.reduced,source);const scale=source.displayWidth/1920;this.accents.setLayout(scale,source.x-source.displayOriginX*source.scaleX,source.y-source.displayOriginY*source.scaleY);}}
 update(delta:number,heroX:number,reduced:boolean):void{
  if(this.disposed||this.stopped||this.paused)return;
  const changed=this.reduced!==reduced;this.reduced=reduced;
  this.artwork.update(this.clock.time,reduced,this.source);
  const source=this.source,scale=source?source.displayWidth/1920:1,left=source?source.x-source.displayOriginX*source.scaleX:0,top=source?source.y-source.displayOriginY*source.scaleY:0;
  this.accents.setLayout(scale,left,top);this.accents.update(delta,heroX,1020,this.clock.time);
  if(reduced&&!changed)return;
  this.clock.step(delta,heroX,reduced);this.paint();
 }
 setPaused(value:boolean):void{this.paused=value;}
 suspend():void{if(this.stopped)return;this.stopped=true;for(const a of this.actors)a.image.setVisible(false);}
 get visibleCount():number{return this.actors.filter(a=>a.image.visible).length;}
 diagnostics(){return {site:this.site,profile:this.profile,active:!this.stopped&&!this.disposed,paused:this.paused,reduced:this.reduced,quality:this.clock.quality,time:Math.round(this.clock.time),allocated:this.actors.length,visible:this.visibleCount,newTextures:0,artwork:this.artwork.diagnostics(),layers:this.actors.map(a=>({kind:a.placement.spec.kind,x:a.image.x,y:a.image.y,alpha:a.image.alpha,frame:a.frame,visible:a.image.visible,depth:a.placement.spec.depth}))};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.suspend();this.scene.events.off('mission-event',this.transition);this.artwork.destroy();this.accents.destroy();for(const a of this.actors)a.image.destroy();this.actors.length=0;}
}
