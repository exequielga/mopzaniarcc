/** Pure presentation policy: never reads or writes gameplay or construction state. */
export type Site='bridge'|'airport'|'road'|'water';
export type Kind='cloud'|'ripple'|'butterfly'|'leaf';
export type Surface='sky'|'water'|'green';
export type Quality='full'|'economy';
export interface Point {readonly x:number;readonly y:number}
export interface SampleGrid {readonly width:number;readonly height:number;readonly rgba:ArrayLike<number>}
export interface LayerSpec {readonly kind:Kind;readonly surface:Surface;readonly target:Point;readonly width:number;readonly travelX:number;readonly travelY:number;readonly period:number;readonly alpha:number;readonly parallax:number;readonly optional:boolean;readonly depth:number}
export interface Placement {readonly spec:LayerSpec;readonly center:Point;readonly phase:number}
const WIDTH=1920,HEIGHT=1080,TAU=Math.PI*2;
const clamp=(v:number,lo:number,hi:number)=>Math.min(hi,Math.max(lo,v));
const spec=(kind:Kind,surface:Surface,x:number,y:number,width:number,travelX:number,travelY:number,period:number,alpha:number,parallax:number,optional:boolean,depth:number):LayerSpec=>({kind,surface,target:{x,y},width,travelX,travelY,period,alpha,parallax,optional,depth});
// Different cloud sizes and speeds create independent apparent distance planes.
// All natural elements are smaller than the 96px collectible hit art except clouds, which stay in the sky.
const cloud=(x:number,y:number,w:number,far:boolean,optional=false)=>spec('cloud','sky',x,y,w,far?22:40,3,far?42000:31000,far?.47:.66,far?6:13,optional,2);
const ripple=(x:number,y:number,w:number,optional=false)=>spec('ripple','water',x,y,w,12,3,4800,.37,0,optional,3);
const butterfly=(x:number,y:number,w:number,optional=false)=>spec('butterfly','green',x,y,w,25,13,6200,.88,5,optional,3.2);
const leaf=(x:number,y:number,optional=true)=>spec('leaf','green',x,y,19,18,9,7800,.58,8,optional,3.1);
export const SITE_LAYERS:Readonly<Record<Site,readonly LayerSpec[]>>={
 bridge:[cloud(720,150,138,true),cloud(1510,145,200,false),cloud(1110,185,94,true,true),ripple(130,753,70),ripple(430,680,76),ripple(744,620,58,true),ripple(970,565,42,true),butterfly(155,900,30,true),leaf(1765,905)],
 airport:[cloud(560,160,145,true),cloud(1470,155,210,false),cloud(1050,180,105,true,true),leaf(145,890,false),leaf(1770,870,true)],
 road:[cloud(620,155,135,true),cloud(1480,160,185,false),cloud(1040,188,95,true,true),butterfly(155,850,31),butterfly(1740,860,26,true),leaf(175,925),leaf(1740,925)],
 water:[cloud(690,152,132,true),cloud(1470,155,190,false),cloud(1100,185,100,true,true),butterfly(155,850,31),butterfly(1750,870,26,true),leaf(180,925),leaf(1740,925)],
};
/** The initial background is immutable. Sample its actual colors to avoid painting clouds over trees/buildings or ripples over land. */
export function surfaceAt(g:SampleGrid,x:number,y:number,surface:Surface):boolean{
 if(!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>=WIDTH||y<0||y>=HEIGHT||g.width<1||g.height<1)return false;
 const i=(Math.min(g.height-1,Math.floor(y/HEIGHT*g.height))*g.width+Math.min(g.width-1,Math.floor(x/WIDTH*g.width)))*4;
 const r=g.rgba[i]??0,b=g.rgba[i+2]??0,green=g.rgba[i+1]??0,a=g.rgba[i+3]??0;
 if(a<200)return false;
 if(surface==='sky')return b>105&&b-r>35&&b-green>9&&green-r>12;
 if(surface==='water')return green>75&&green-r>26&&b-r>22&&b>=green-38&&b-green<55;
 return green>60&&green-r>6&&green-b>12;
}
function fits(g:SampleGrid,s:LayerSpec,p:Point):boolean{
 // Use the whole movement envelope, including the player-relative parallax offset.
 const dx=s.width/2+s.travelX+s.parallax+3;
 const dy=s.width*(s.kind==='cloud'?.34:s.kind==='ripple'?.18:.4)+s.travelY+3;
 if(p.x-dx<0||p.x+dx>=WIDTH||p.y-dy<0||p.y+dy>=HEIGHT)return false;
 let hits=0,total=0;
 for(const x of [-1,-.5,0,.5,1])for(const y of [-1,0,1]){total++;if(surfaceAt(g,p.x+dx*x,p.y+dy*y,s.surface))hits++;}
 // Clouds/ripples must remain in the correct surface; insects can hover above a green patch.
 return surfaceAt(g,p.x,p.y,s.surface)&&hits>=(s.surface==='green'?5: s.surface==='sky'?13:12)&&total===15;
}
export function placeLayers(site:Site,grid:SampleGrid):Placement[]{
 const placed:Placement[]=[];
 for(const [i,s] of SITE_LAYERS[site].entries()){
  // Try near the art-directed anchor first, then a bounded local search. Never guess if no safe surface exists.
  const candidates:Point[]=[];
  const xr=s.surface==='sky'?190:s.surface==='water'?85:140,yr=s.surface==='sky'?70:s.surface==='water'?65:110;
  for(let dx=-xr;dx<=xr;dx+=10)for(let dy=-yr;dy<=yr;dy+=10)candidates.push({x:s.target.x+dx,y:s.target.y+dy});
  candidates.push(s.target);
  candidates.sort((a,b)=>Math.hypot(a.x-s.target.x,a.y-s.target.y)-Math.hypot(b.x-s.target.x,b.y-s.target.y));
  const center=candidates.find(p=>{
   if(s.surface==='sky'&&(p.y<108||p.y>238))return false;
   if(s.surface==='green'&&(p.y<700||p.y>1010||p.x>360&&p.x<1560))return false;
   if(s.surface==='water'&&(p.y<470||p.y>850))return false;
   if(placed.some(a=>a.spec.surface===s.surface&&Math.hypot(a.center.x-p.x,a.center.y-p.y)<(a.spec.width+s.width)/2+(s.kind==='cloud'?60:12)))return false;
   return fits(grid,s,p);
  });
  if(center)placed.push({spec:s,center,phase:(i*1.618)%TAU});
 }
 return placed;
}
export function sampleLayer(p:Placement,time:number,heroOffset:number,reduced:boolean):{x:number;y:number;alpha:number;frame:number;visible:boolean}{
 const s=p.spec,t=Number.isFinite(time)?Math.max(0,time):0,angle=reduced?0:t/s.period*TAU+p.phase;
 const parallax=reduced?0:clamp(Number.isFinite(heroOffset)?heroOffset:0,-1,1)*s.parallax;
 const phase=reduced?0:angle;
 const drift=((t/s.period+p.phase/TAU)%1+1)%1;
 const fade=Math.min(1,drift*8,(1-drift)*8);
 const dx=s.kind==='cloud'?(2*drift-1)*s.travelX:Math.sin(phase)*s.travelX;
 const frame=s.kind==='ripple'?4+Math.floor(t/220+p.phase)%4:s.kind==='butterfly'?Math.floor(t/115+p.phase)%4:s.kind==='leaf'?10:8;
 return {x:p.center.x+(reduced?0:dx-parallax),y:p.center.y+(reduced?0:Math.sin(phase*.7+p.phase)*s.travelY),alpha:s.alpha*(reduced?1:s.kind==='cloud'?fade:.9+.1*Math.sin(phase)),frame:reduced?(s.kind==='ripple'?4:s.kind==='butterfly'?0:frame):frame,visible:!reduced||s.kind==='cloud'||s.kind==='ripple'};
}
export class LivingClock {
 time=0;quality:Quality='full';offset=0;private slow=0;private fast=0;
 step(delta:number,heroX:number,reduced:boolean):void{
  if(reduced){this.offset=0;return;}
  if(!Number.isFinite(delta)||delta<=0||delta>250)return; // no resume jump or hidden-tab time debt
  const ms=Math.min(50,delta);this.time+=ms;
  const target=clamp((Number.isFinite(heroX)?heroX-WIDTH/2:0)/750,-1,1);
  this.offset+=(target-this.offset)*(1-Math.exp(-ms/250));
  if(delta>1000/42){this.slow+=ms;this.fast=0;}else if(delta<1000/52){this.fast+=ms;this.slow=Math.max(0,this.slow-ms*2);}else{this.slow=Math.max(0,this.slow-ms);this.fast=0;}
  if(this.quality==='full'&&this.slow>=1800){this.quality='economy';this.slow=0;this.fast=0;}
  if(this.quality==='economy'&&this.fast>=5000){this.quality='full';this.fast=0;this.slow=0;}
 }
}
