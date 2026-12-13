import Phaser from 'phaser';
import type {Site} from './LivingWorldModel';

export interface ArtworkRegion {readonly id:string;readonly rect:readonly[number,number,number,number];readonly kind:'foliage'|'water'|'fabric';readonly amplitude:number;readonly period:number;}
/** Art-directed areas, in the unchanged1920x1080 painting. Architecture and
 * transit surfaces are never displacement layers. Material masks further
 * restrict each area to the actual current painting's foliage or river water. */
export const ARTWORK_REGIONS:Readonly<Record<Site,readonly ArtworkRegion[]>>={
 bridge:[{id:'river-current',rect:[0,540,1120,430],kind:'water',amplitude:4,period:5.8},{id:'near-canopy',rect:[0,260,280,350],kind:'foliage',amplitude:3.6,period:6.8},{id:'right-bank',rect:[1640,735,280,345],kind:'foliage',amplitude:3,period:5.7}],
 road:[{id:'left-canopy',rect:[0,255,250,375],kind:'foliage',amplitude:3.6,period:6.8},{id:'right-canopy',rect:[1730,260,190,450],kind:'foliage',amplitude:3.1,period:7.2},{id:'field-wind',rect:[90,525,360,120],kind:'foliage',amplitude:2.7,period:4.8},{id:'roadside-grass',rect:[1500,585,420,180],kind:'foliage',amplitude:3,period:5.5},{id:'school-flag',rect:[556,335,60,66],kind:'fabric',amplitude:2.6,period:2.4}],
 water:[{id:'rural-canopy',rect:[1710,260,210,450],kind:'foliage',amplitude:3.5,period:7.2},{id:'crop-rows',rect:[100,430,370,140],kind:'foliage',amplitude:2.8,period:5.2},{id:'left-flowers',rect:[0,850,330,230],kind:'foliage',amplitude:3.3,period:6.2},{id:'right-flowers',rect:[1600,880,320,200],kind:'foliage',amplitude:3,period:5.4},{id:'rural-flag',rect:[1685,250,65,75],kind:'fabric',amplitude:2.7,period:2.8}],
 airport:[{id:'foreground-crown',rect:[0,240,220,425],kind:'foliage',amplitude:3.7,period:7.4},{id:'perimeter-shrubs',rect:[1730,390,190,300],kind:'foliage',amplitude:3,period:6.4},{id:'airfield-grass',rect:[1440,620,480,170],kind:'foliage',amplitude:2.9,period:5.1},{id:'tower-flags',rect:[1528,194,65,62],kind:'fabric',amplitude:1.7,period:2.6}],
};
const FRAGMENT=`precision highp float;
uniform sampler2D uMainSampler;uniform vec4 uRegion;uniform vec2 uAmplitude;uniform float uTime;uniform float uKind;
varying vec2 outTexCoord;varying vec4 outTint;
float material(vec3 c){if(uKind>1.5)return max(smoothstep(.12,.3,c.r-c.b),smoothstep(.3,.5,c.b-c.r)*smoothstep(.36,.55,c.b-c.g)*(1.-smoothstep(.38,.5,c.g)));if(uKind>0.5)return smoothstep(.04,.17,c.g-c.r)*smoothstep(.03,.14,c.b-c.r);return smoothstep(.025,.16,c.g-c.r)*smoothstep(.025,.17,c.g-c.b);}
void main(){vec2 uv=outTexCoord;vec4 original=texture2D(uMainSampler,uv);vec2 p=(uv-uRegion.xy)/uRegion.zw;
float edge=smoothstep(0.,.14,min(min(p.x,1.-p.x),min(p.y,1.-p.y)));float mask=material(original.rgb)*edge;
if(uKind>.5&&uKind<1.5){vec2 world=uv*vec2(1920.,1080.);float center=780.-world.x*.223;float width=105.-world.x*.065;mask*=1.-smoothstep(width*.7,width,abs(world.y-center));}
vec2 motion=uKind>1.5?vec2(.2*sin(p.x*14.-uTime)*p.x,sin(p.x*14.-uTime)*p.x):uKind>.5?vec2(sin(p.y*37.+uTime)*.7+sin(p.y*61.-uTime*.73)*.3,cos(p.x*31.-uTime)*.35):vec2(sin(uTime+p.y*5.)*(.5+.5*sin(p.y*2.2)),cos(uTime*.73+p.x*5.)*.25);
vec4 moved=texture2D(uMainSampler,uv+motion*uAmplitude*mask);float safe=mask*material(moved.rgb);
vec3 rgb=mix(original.rgb,moved.rgb,safe);rgb*=1.+safe*(uKind>.5?.022:.018)*sin(uTime+p.y*29.);
// An opaque replacement of the selected original paint, at the same anchor.
// No translated second silhouette, hidden duplicate tree, or whole-scene warp.
float alpha=mask*original.a*outTint.a;gl_FragColor=vec4(rgb*alpha,alpha);}`;
interface Parameters {region:readonly[number,number,number,number];amplitude:readonly[number,number];time:number;kind:number;}
class ArtworkPipeline extends Phaser.Renderer.WebGL.Pipelines.SinglePipeline {
 constructor(game:Phaser.Game){super({game,fragShader:FRAGMENT});}
 onBind(gameObject?:Phaser.GameObjects.GameObject):void{
  const data=(gameObject as Phaser.GameObjects.Image|undefined)?.pipelineData as unknown as Parameters|undefined;if(!data)return;
  this.flush();this.set4f('uRegion',...data.region);this.set2f('uAmplitude',...data.amplitude);this.set1f('uTime',data.time);this.set1f('uKind',data.kind);
 }
}
/** Rendering helper of LivingWorld: no separate clock, event owner, RNG or
 * gameplay state. The active whole-scene canvas remains the canonical source. */
export class LivingArtwork {
 private readonly layers:{region:ArtworkRegion;image:Phaser.GameObjects.Image}[]=[];
 private source:Phaser.GameObjects.Image|undefined;private enabled=false;
 constructor(scene:Phaser.Scene,readonly site:Site){
  const renderer=scene.game.renderer;if(!(renderer instanceof Phaser.Renderer.WebGL.WebGLRenderer))return;
  const name='LivingArtwork06B';if(!renderer.pipelines.has(name))renderer.pipelines.add(name,new ArtworkPipeline(scene.game));
  for(const region of ARTWORK_REGIONS[site])this.layers.push({region,image:scene.add.image(0,0,'__WHITE').setPipeline(name).setDepth(2).setVisible(false).setName('living06b-'+region.id)});
 }
 update(time:number,reduced:boolean,source:Phaser.GameObjects.Image|undefined):void{
  this.source=source;this.enabled=!!source?.visible&&!reduced;
  for(const {region,image} of this.layers){image.setVisible(this.enabled);if(!this.enabled||!source)continue;
   if(image.texture!==source.texture||image.frame!==source.frame)image.setTexture(source.texture.key,source.frame.name);
   image.setPosition(source.x,source.y).setOrigin(source.originX,source.originY).setScale(source.scaleX,source.scaleY);
   const [x,y,w,h]=region.rect,fw=source.frame.realWidth,fh=source.frame.realHeight;
   image.setCrop(x/1920*fw,y/1080*fh,w/1920*fw,h/1080*fh);
   image.pipelineData={region:[x/1920,y/1080,w/1920,h/1080],amplitude:[region.amplitude/1920,region.amplitude/1080],time:time/1000*Math.PI*2/region.period,kind:region.kind==='water'?1:region.kind==='fabric'?2:0};
  }
 }
 diagnostics(){return{enabled:this.enabled,source:this.source?.texture.key,regions:this.layers.map(({region,image})=>({id:region.id,kind:region.kind,rect:region.rect,visible:image.visible,amplitude:region.amplitude})),newTextures:0};}
 destroy():void{for(const {image} of this.layers)image.destroy();this.layers.length=0;}
}
