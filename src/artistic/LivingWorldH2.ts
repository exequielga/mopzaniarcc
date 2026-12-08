import type Phaser from 'phaser';
import {preferences} from '../settings';
import {LIVING_DESIGN,advanceLivingClock,birdPose,planePose,windPose,dustPose,ripplePose,pixel,type LivingSite} from './LivingWorldH2Model';

// Indexed pixel silhouettes. Integer positions and nearest-neighbour-sized blocks;
// no interpolated rotations, stretched scenery, filters or new dependencies.
const BIRD = [
 ['#..........#','##........##','.##......##.','..##....##..','...##..##...','....####....','.....##.....'],
 ['............','............','##........##','.###....###.','...######...','.....##.....','............'],
 ['............','............','.....##.....','....####....','...##..##...','.###....###.','##........##'],
 ['............','............','##........##','.###....###.','...######...','.....##.....','............'],
] as const;
const LEAF=['..##.','.###.','####.','###..','.#...'] as const;
const SEED=['..+..','.+++.', '..#..','..#..','.#...'] as const;
const GRIT=['.##.','####','.##.'] as const;
const DUST=['..###..','.#####.','#######','######.','.####..'] as const;
type Palette=Readonly<Record<string,number>>;
const BIRD_PALETTE={ '#':0x29465a };
type FlightArt={poses?:readonly {phase:string;page:string;frame:string;bounds:readonly [number,number,number,number]}[]};

export class LivingWorldH2 {
 private elapsed=0;
 private drawnAt=-1000;
 private active=true;
 private destroyed=false;
 private visible=true;
 private lastReduced=preferences.reducedMotion;
 private lastX:number|undefined;
 private distance=0;
 private readonly sky:Phaser.GameObjects.Graphics;
 private readonly ground:Phaser.GameObjects.Graphics;
 private plane:Phaser.GameObjects.Image|undefined;
 private readonly clouds:Phaser.GameObjects.Image[]=[];
 private readonly wakes:{x:number;y:number;born:number;direction:number}[]=[];
 private readonly design;
 constructor(private readonly scene:Phaser.Scene,private readonly site:LivingSite){
  this.design=LIVING_DESIGN[site];
  this.sky=scene.add.graphics().setDepth(2.4).setName('living-h2-sky');
  this.ground=scene.add.graphics().setDepth(4).setName('living-h2-ground');
  // Reuse authored cloud frames, retaining their aspect ratio.
  if(this.design.cloud&&scene.textures.exists('bridge42-environment')){
   for(const [frame,x,y,w] of [['environment-08',360,156,220],['environment-09',1500,205,176]] as const){
    if(!scene.textures.get('bridge42-environment').has(frame))continue;
    const cloud=scene.add.image(x,y,'bridge42-environment',frame).setDepth(2.1).setName('living-h2-cloud');
    cloud.setScale(w/cloud.width).setAlpha(.42);this.clouds.push(cloud);
   }
  }
  if(site==='airport'){
   // The very same authored atlas as the inaugural flight; never scale the
   // full-screen landscape or reuse a cropped screenshot as an aircraft.
   const manifest=scene.cache.json.get('airport43-flight') as FlightArt|undefined;
   const airborne=manifest?.poses?.filter(p=>p.phase==='climb')??[];
   const pose=airborne[Math.floor(airborne.length/2)];
   if(pose&&scene.textures.exists(pose.page)&&scene.textures.get(pose.page).has(pose.frame)){
    const [l,top,r,bottom]=pose.bounds;
    if(r>l&&bottom>top){
     const plane=scene.add.image(0,0,pose.page,pose.frame).setDepth(2.3).setName('living-h2-distant-aircraft');
     plane.setOrigin((l+r)/(2*plane.width),(top+bottom)/(2*plane.height)).setScale(110/(r-l));this.plane=plane;
    }
   }
  }
  this.draw(960,1020);this.setVisibility(!preferences.reducedMotion);
  scene.events.once('shutdown',this.destroy,this);
 }
 private setVisibility(value:boolean):void{
  this.visible=value;this.sky.setVisible(value);this.ground.setVisible(value);
  for(const cloud of this.clouds)cloud.setVisible(value);
  this.plane?.setVisible(value);
 }
 private stamp(g:Phaser.GameObjects.Graphics,rows:readonly string[],x:number,y:number,scale:number,palette:Palette,alpha:number,flip=false):void{
  if(alpha<=.01)return;
  const w=rows[0]?.length??0;
  for(let j=0;j<rows.length;j++){
   const row=rows[j]!;let i=0;
   while(i<row.length){const ch=row[i]!,start=i;while(i<row.length&&row[i]===ch)i++;
    const color=palette[ch];if(color===undefined)continue;
    g.fillStyle(color,alpha).fillRect(pixel(x)+(flip?w-i:start)*scale,pixel(y)+j*scale,(i-start)*scale,scale);
   }
  }
 }
 update(delta:number,heroX:number,groundY:number):void{
  if(this.destroyed||!this.active)return;
  const reduced=preferences.reducedMotion;
  if(reduced!==this.lastReduced){this.lastReduced=reduced;this.setVisibility(!reduced);this.lastX=heroX;this.distance=0;this.wakes.length=0;this.drawnAt=-1000;}
  if(reduced)return;
  this.elapsed=advanceLivingClock(this.elapsed,delta,true,false);
  if(this.lastX!==undefined){const dx=heroX-this.lastX;
   if(Math.abs(dx)<140&&Math.abs(dx)>.5){this.distance+=Math.abs(dx);if(this.distance>=45){this.distance=0;if(this.wakes.length>=6)this.wakes.shift();this.wakes.push({x:heroX-Math.sign(dx)*40,y:groundY-12,born:this.elapsed,direction:Math.sign(dx)});}}
  }
  this.lastX=heroX;
  if(this.elapsed-this.drawnAt<33)return; // bounded 30 Hz drawing; physics untouched
  this.drawnAt=this.elapsed;this.draw(heroX,groundY);
 }
 private draw(heroX:number,groundY:number):void{
  const t=this.elapsed;this.sky.clear();this.ground.clear();
  for(let i=0;i<this.clouds.length;i++){
   const c=this.clouds[i]!;c.x=pixel((i===0?360:1500)+Math.sin(t/(i===0?14000:20000)+i*.8)*115);c.y=pixel((i===0?156:205)+Math.sin(t/9000+i)*8);
  }
  for(let i=0;i<this.design.birds;i++){
   const p=birdPose(t,i,this.site);this.stamp(this.sky,BIRD[p.wing]!,p.x,p.y,i%3===0?3:2,BIRD_PALETTE,p.alpha);
  }
  if(this.site==='airport'){
   const p=planePose(t);this.plane?.setPosition(1920-p.x,p.y).setAlpha(p.alpha*.86);
   // Thin wind traces, rather than a second foreground aircraft.
   for(let i=0;i<3;i++){const x=pixel(100+((t/45+i*630)%1720)),y=315+i*18;this.sky.fillStyle(0xe9f2ed,.35).fillRect(x,y,38,2).fillRect(x+42,y,12,2);}
  }
  if(this.site==='bridge'){
   // River positions inherited from the original scene's authored ripple anchors.
   const anchors=[[130,780],[430,699],[744,634],[970,583]] as const;
   for(let i=0;i<anchors.length;i++)for(let j=0;j<2;j++){
    const [x,y]=anchors[i]!,p=ripplePose(t,i*2+j);this.ground.fillStyle(0xc2f4e3,p.alpha).fillRect(x-24+p.x,y+j*9,p.width,3).fillRect(x-14+p.x,y+j*9+4,Math.max(8,p.width-16),2);
   }
  }
  if(this.design.dust){const [x,y]=this.design.dust;for(let i=0;i<5;i++){
   const p=dustPose(t,i);this.stamp(this.ground,DUST,x+45+p.x,y+p.y,p.size,{'#':this.site==='road'?0xc8a16d:0xd9b98b},p.alpha);
  }}
  // Leaf/seed movement near the foreground, never collectible silhouettes.
  for(let i=0;i<5;i++){
   const p=windPose(t,i);if(Math.abs(p.x-heroX)<95)continue;
   const y=Math.min(p.y,groundY-42);
   if(this.design.wind==='leaf')this.stamp(this.ground,LEAF,p.x,y,2,{'#':i%2===0?0x719249:0xc4a65d},p.alpha*.85,p.flip);
   else if(this.design.wind==='seed')this.stamp(this.ground,SEED,p.x,y,2,{'#':0xb6a06a,'+':0xf0e2b4},p.alpha*.9,p.flip);
   else this.stamp(this.ground,GRIT,p.x,y,2,{'#':0xd4bba0},p.alpha*.42);
  }
  while(this.wakes.length&&t-this.wakes[0]!.born>650)this.wakes.shift();
  for(const w of this.wakes){const p=(t-w.born)/650;this.stamp(this.ground,DUST,w.x-w.direction*p*28,w.y-p*14,2,{'#':0xc7ad83},(1-p)*.43);}
 }
 finish():void{if(this.destroyed)return;this.active=false;this.wakes.length=0;this.setVisibility(false);}
 diagnostics(){return {site:this.site,active:this.active,visible:this.visible,elapsed:this.elapsed,clouds:this.clouds.length,birds:this.design.birds,plane:this.plane!==undefined,river:this.site==='bridge',workDust:this.design.dust!==null,wind:this.design.wind,wakes:this.wakes.length};}
 destroy():void{if(this.destroyed)return;this.destroyed=true;this.active=false;this.scene.events.off('shutdown',this.destroy,this);this.sky.destroy();this.ground.destroy();this.plane?.destroy();this.plane=undefined;for(const c of this.clouds)c.destroy();this.clouds.length=0;this.wakes.length=0;}
}
