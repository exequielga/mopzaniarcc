import type Phaser from 'phaser';
import {preferences} from '../settings';
import {LIVING_DESIGN,advanceLivingClock,birdPose,planePose,dustPose,pixel,type LivingSite} from './LivingWorldH2Model';

// Indexed pixel silhouettes. Integer positions and nearest-neighbour-sized blocks;
// no interpolated rotations, stretched scenery, filters or new dependencies.
const BIRD = [
 ['#..........#','##........##','.##......##.','..##....##..','...##..##...','....####....','.....##.....'],
 ['............','............','##........##','.###....###.','...######...','.....##.....','............'],
 ['............','............','.....##.....','....####....','...##..##...','.###....###.','##........##'],
 ['............','............','##........##','.###....###.','...######...','.....##.....','............'],
] as const;
const DUST=['..###..','.#####.','#######','######.','.####..'] as const;
type Palette=Readonly<Record<string,number>>;
const BIRD_PALETTE={ '#':0x29465a };
type FlightArt={calibration?:string;poses?:readonly {phase:string;page:string;frame:string;bounds:readonly [number,number,number,number]}[]};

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
 private profile='collection';private layout={scale:1,x:0,y:0};private planeScale=1;private planeRight=false;
 private readonly wakes:{x:number;y:number;born:number;direction:number}[]=[];
 private readonly design;
 constructor(private readonly scene:Phaser.Scene,private readonly site:LivingSite){
  this.design=LIVING_DESIGN[site];
  this.sky=scene.add.graphics().setDepth(2.4).setName('living-h2-sky');
  this.ground=scene.add.graphics().setDepth(4).setName('living-h2-ground');
  if(site==='airport'){
   // The very same authored atlas as the inaugural flight; never scale the
   // full-screen landscape or reuse a cropped screenshot as an aircraft.
   const manifest=scene.cache.json.get('airport43-flight') as FlightArt|undefined;
   this.planeRight=manifest?.calibration==='06-B';
   const airborne=manifest?.poses?.filter(p=>p.phase==='climb')??[];
   const pose=airborne[Math.floor(airborne.length/2)];
   if(pose&&scene.textures.exists(pose.page)&&scene.textures.get(pose.page).has(pose.frame)){
    const [l,top,r,bottom]=pose.bounds;
    if(r>l&&bottom>top){
     const plane=scene.add.image(0,0,pose.page,pose.frame).setDepth(2.3).setName('living-h2-distant-aircraft');
     this.planeScale=110/(r-l);plane.setOrigin((l+r)/(2*plane.width),(top+bottom)/(2*plane.height)).setScale(this.planeScale);this.plane=plane;
    }
   }
  }
  this.draw(960,1020);this.setVisibility(!preferences.reducedMotion);
  scene.events.once('shutdown',this.destroy,this);
 }
 private setVisibility(value:boolean):void{
  this.visible=value;this.sky.setVisible(value);this.ground.setVisible(value);
  this.plane?.setVisible(value&&['results','arcade-transition','celebration'].includes(this.profile));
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
 setProfile(profile:string):void{if(profile===this.profile)return;this.profile=profile;this.wakes.length=0;this.lastX=undefined;this.setVisibility(this.visible);}
 setLayout(scale:number,x:number,y:number):void{if(this.layout.scale===scale&&this.layout.x===x&&this.layout.y===y)return;this.layout={scale,x,y};this.sky.setPosition(x,y).setScale(scale);this.ground.setPosition(x,y).setScale(scale);const p=planePose(this.elapsed);this.plane?.setPosition(x+(this.planeRight?p.x:1920-p.x)*scale,y+p.y*scale).setScale(this.planeScale*scale);}
 update(delta:number,heroX:number,groundY:number,clockTime?:number):void{
  if(this.destroyed||!this.active)return;
  const reduced=preferences.reducedMotion;
  if(reduced!==this.lastReduced){this.lastReduced=reduced;this.setVisibility(!reduced);this.lastX=heroX;this.distance=0;this.wakes.length=0;this.drawnAt=-1000;}
  if(reduced)return;
  this.elapsed=clockTime??advanceLivingClock(this.elapsed,delta,true,false);
  if(this.profile==='collection'&&this.lastX!==undefined){const dx=heroX-this.lastX;
   if(Math.abs(dx)<140&&Math.abs(dx)>.5){this.distance+=Math.abs(dx);if(this.distance>=45){this.distance=0;if(this.wakes.length>=6)this.wakes.shift();this.wakes.push({x:heroX-Math.sign(dx)*40,y:groundY-12,born:this.elapsed,direction:Math.sign(dx)});}}
  }
  this.lastX=heroX;
  if(this.elapsed-this.drawnAt<33)return; // bounded 30 Hz drawing; physics untouched
  this.drawnAt=this.elapsed;this.draw(heroX,groundY);
 }
 private draw(_heroX:number,_groundY:number):void{
  const t=this.elapsed;this.sky.clear();this.ground.clear();
  for(let i=0;i<this.design.birds;i++){
   const p=birdPose(t,i,this.site);this.stamp(this.sky,BIRD[p.wing]!,p.x,p.y,i%3===0?3:2,BIRD_PALETTE,p.alpha);
  }
  if(this.site==='airport'){
   const p=planePose(t),l=this.layout;this.plane?.setPosition(l.x+(this.planeRight?p.x:1920-p.x)*l.scale,l.y+p.y*l.scale).setScale(this.planeScale*l.scale).setAlpha(p.alpha*.86);
  }
  if(this.design.dust&&this.profile==='collection'){const [x,y]=this.design.dust;for(let i=0;i<5;i++){
   const p=dustPose(t,i);this.stamp(this.ground,DUST,x+45+p.x,y+p.y,p.size,{'#':this.site==='road'?0xc8a16d:0xd9b98b},p.alpha);
  }}
  while(this.wakes.length&&t-this.wakes[0]!.born>650)this.wakes.shift();
  for(const w of this.wakes){const p=(t-w.born)/650;this.stamp(this.ground,DUST,w.x-w.direction*p*28,w.y-p*14,2,{'#':0xc7ad83},(1-p)*.43);}
 }
 finish():void{if(this.destroyed)return;this.active=false;this.wakes.length=0;this.setVisibility(false);}
 diagnostics(){return {site:this.site,profile:this.profile,layout:this.layout,active:this.active,visible:this.visible,elapsed:this.elapsed,clouds:0,birds:this.design.birds,plane:this.plane?.visible??false,river:this.site==='bridge',workDust:this.design.dust!==null&&this.profile==='collection',wind:this.design.wind,wakes:this.wakes.length};}
 destroy():void{if(this.destroyed)return;this.destroyed=true;this.active=false;this.scene.events.off('shutdown',this.destroy,this);this.sky.destroy();this.ground.destroy();this.plane?.destroy();this.plane=undefined;this.wakes.length=0;}
}
