import type Phaser from 'phaser';
import {bridgeManifest} from '../../bridge42b/assets';
import {LivingClock,placeLayers,sampleLayer,type Placement,type Site,type SampleGrid} from './LivingWorldModel';
import type {MissionEvent} from '../../missions/events';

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
 private readonly transition=(event:MissionEvent):void=>{
  if(event.type==='transition'&&!['MISSION_INTRO','COUNTDOWN','PLAYING'].includes(event.state))this.suspend();
 };
 constructor(private readonly scene:Phaser.Scene,readonly site:Site,backgroundKey:string,reduced:boolean){
  const grid=sampleBackground(scene,backgroundKey);this.reduced=reduced;
  if(grid&&scene.textures.exists(ATLAS)){
   for(const [index,p] of placeLayers(site,grid).entries()){
    const cloudFrame=index%2?9:8,frame=p.spec.kind==='cloud'?cloudFrame:p.spec.kind==='ripple'?4:p.spec.kind==='butterfly'?0:10;
    const key=frameName(frame),b=bounds.get(key);
    if(!b||!scene.textures.get(ATLAS).has(key))continue;
    // Stable scale across complete wing/wave drawings; only the transparent padding registration changes.
    const reference=p.spec.kind==='butterfly'?253:p.spec.kind==='ripple'?319:b[2]-b[0];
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
   a.image.setPosition(p.x,p.y).setAlpha(p.alpha);
  }
 }
 update(delta:number,heroX:number,reduced:boolean):void{
  if(this.disposed||this.stopped||this.paused)return;
  const changed=this.reduced!==reduced;this.reduced=reduced;
  if(reduced&&!changed)return;
  this.clock.step(delta,heroX,reduced);this.paint();
 }
 setPaused(value:boolean):void{this.paused=value;}
 suspend():void{if(this.stopped)return;this.stopped=true;for(const a of this.actors)a.image.setVisible(false);}
 get visibleCount():number{return this.actors.filter(a=>a.image.visible).length;}
 diagnostics(){return {site:this.site,active:!this.stopped&&!this.disposed,paused:this.paused,reduced:this.reduced,quality:this.clock.quality,time:Math.round(this.clock.time),allocated:this.actors.length,visible:this.visibleCount,newTextures:0,layers:this.actors.map(a=>({kind:a.placement.spec.kind,x:a.image.x,y:a.image.y,alpha:a.image.alpha,frame:a.frame,visible:a.image.visible,depth:a.placement.spec.depth}))};}
 destroy():void{if(this.disposed)return;this.disposed=true;this.suspend();this.scene.events.off('mission-event',this.transition);for(const a of this.actors)a.image.destroy();this.actors.length=0;}
}
