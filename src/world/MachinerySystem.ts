import Phaser from 'phaser';
import type {InstalledPart } from './BridgeView';
import type{ConstructionView}from'./MissionWorld';

function art(scene:Phaser.Scene,key:string,frame:string,x:number,y:number,width:number):Phaser.GameObjects.Image{
  const image=scene.add.image(x,y,key,frame);return image.setScale(width/image.width);
}
export class MachinerySystem {
  private readonly excavator:Phaser.GameObjects.Container;
  private readonly boom:Phaser.GameObjects.Image;private readonly stick:Phaser.GameObjects.Image;private readonly bucket:Phaser.GameObjects.Image;
  private readonly cylinder:Phaser.GameObjects.Image;
  private readonly crane:Phaser.GameObjects.Container;private readonly trolley:Phaser.GameObjects.Image;private readonly hook:Phaser.GameObjects.Image;
  private readonly cable:Phaser.GameObjects.Graphics;private readonly load:Phaser.GameObjects.Image;
  private readonly truck:Phaser.GameObjects.Container;private readonly dump:Phaser.GameObjects.Image;private readonly truckWheels:Phaser.GameObjects.Image[];
  private readonly roller:Phaser.GameObjects.Container;private readonly drum:Phaser.GameObjects.Image;private readonly rear:Phaser.GameObjects.Image;
  private readonly vehicles:{container:Phaser.GameObjects.Container;wheels:Phaser.GameObjects.Image[];offset:number}[]=[];
  private readonly debris:Phaser.GameObjects.Particles.ParticleEmitter;
  private loadId='';
  constructor(scene:Phaser.Scene,private readonly bridge:ConstructionView,private readonly options:{workY?:number;crane?:boolean;finalStage?:number;craneY?:number;hoistThroughStage?:number}={}){
    const tracks=art(scene,'excavator-parts','tracks',0,-25,190),cab=art(scene,'excavator-parts','cab',-8,-85,144);
    this.boom=art(scene,'excavator-parts','boom',-52,-100,185).setOrigin(.1,.72);
    this.stick=art(scene,'excavator-parts','stick',0,0,140).setOrigin(.1,.54);
    this.bucket=art(scene,'excavator-parts','bucket',0,0,105).setOrigin(.88,.12);
    this.cylinder=art(scene,'excavator-parts','cylinder',0,0,80).setOrigin(.08,.5);
    this.excavator=scene.add.container(220,1007,[tracks,cab,this.boom,this.stick,this.bucket,this.cylinder]).setDepth(11);
    const craneY=options.craneY??400,mast=[];for(let i=0;i<Math.max(4,Math.round((955-craneY)/106));i++)mast.push(art(scene,'crane-parts','mast',1820,955-i*106,49).setOrigin(.5,1));
    const wide=options.hoistThroughStage!==undefined,jib=[];for(let i=0;i<(wide?5:4);i++)jib.push(art(scene,'crane-parts','jib',(wide?350:650)+i*291,craneY,300).setOrigin(0,.5));
    this.crane=scene.add.container(0,0,[...mast,...jib,art(scene,'crane-parts','cab',1785,craneY+40,90)]).setDepth(8);
    this.trolley=art(scene,'crane-parts','trolley',1640,craneY+28,46).setDepth(9);
    this.hook=art(scene,'crane-parts','hook',1640,600,25).setOrigin(.5,0).setDepth(9);
    this.cable=scene.add.graphics().setDepth(8.5);
    this.load=scene.add.image(0,0,'bridge-parts','girder').setOrigin(.5,1).setDepth(9).setVisible(false);
    const truck=art(scene,'machines','truck',0,-66,238),dump=art(scene,'machines','dump',-100,-70,177).setOrigin(.07,.92).setFlipX(true);
    this.dump=dump;this.truckWheels=[-75,-38,78].map(x=>art(scene,'machines','wheel',x,-27,46));
    this.truck=scene.add.container(1530,1008,[truck,dump,...this.truckWheels]).setDepth(12).setScale(.88);
    this.drum=art(scene,'machines','drum',-61,-23,47);this.rear=art(scene,'machines','rear-wheel',43,-23,43);
    this.roller=scene.add.container(1400,bridge.roadY,[art(scene,'machines','roller',0,-40,132),this.drum,this.rear]).setDepth(8).setScale(.68).setVisible(false);
    for(const [i,name]of ['car','van'].entries()){
      const wheels=[-34,36].map(x=>art(scene,'machines','tire',x,-10,19));
      const container=scene.add.container(0,bridge.roadY,[art(scene,'machines',name,0,-33,116),...wheels]).setDepth(7.9).setVisible(false);
      this.vehicles.push({container,wheels,offset:i*480});
    }
    this.debris=scene.add.particles(0,0,'effects',{frame:'dust-2',emitting:false,lifespan:600,gravityY:190,speed:{min:25,max:85},angle:{min:80,max:115},scale:{start:.04,end:.09},alpha:{start:.8,end:0},maxParticles:25}).setDepth(12);
    this.update(0,-1,false,false);
  }
  update(time:number,stage:number,construction:boolean,reduced:boolean):void{
    const t=time/1000,working=construction&&stage<3;
    const a=-2.25+(working?Math.sin(t*3)*.3:0),b=1.12+(working?Math.sin(t*3+.9)*.45:0);
    this.boom.rotation=a;
    this.stick.setPosition(this.boom.x+Math.cos(a)*154,this.boom.y+Math.sin(a)*154).setRotation(b);
    this.bucket.setPosition(this.stick.x+Math.cos(b)*118,this.stick.y+Math.sin(b)*118).setRotation(working?Math.sin(t*3+2)*.45:0);
    this.cylinder.setPosition(-52,-100).setRotation(a+.09);
    this.excavator.y=(this.options.workY??1007)+(working&&!reduced?Math.sin(t*11)*.8:0);
    const hoisting=construction&&this.options.crane!==false;
    this.crane.setVisible(hoisting);this.trolley.setVisible(hoisting);this.hook.setVisible(hoisting);this.cable.clear();
    if(hoisting)this.hoist(time,stage);else this.load.setVisible(false);
    this.truck.x=1530+(construction&&stage<2?Math.sin(t)*85:0);
    this.truck.y=(this.options.workY??1007)+1+(construction&&!reduced?Math.sin(t*13)*1.2:0);
    this.dump.rotation=construction&&stage<2?Math.max(0,Math.sin(t*2))*.5:0;
    for(const wheel of this.truckWheels)wheel.rotation=construction?this.truck.x/23:0;
    if(construction&&stage<2&&Math.sin(t*2)>.7&&!reduced)this.debris.explode(1,this.truck.x-95,947);
    this.roller.setVisible(construction&&stage===5);this.roller.x=construction?1400-(time-5400)*.24:1400;
    this.drum.rotation=this.roller.x/23;this.rear.rotation=this.roller.x/21;
    for(const vehicle of this.vehicles){vehicle.container.setVisible(stage===(this.options.finalStage??6));const rural=this.options.finalStage!==undefined;vehicle.container.x=(rural?300:220)+((Math.max(0,time-6700)*.2+vehicle.offset)%(rural?1400:1550));for(const wheel of vehicle.wheels)wheel.rotation=vehicle.container.x/9.5;}
  }
  private hoist(time:number,stage:number):void{
    const next=this.bridge.pending(time);
    const craneY=this.options.craneY??400;
    if(!next||stage<2||next.stage<2||next.stage>(this.options.hoistThroughStage??4)){this.load.setVisible(false);this.trolley.x=1700;this.hook.setPosition(1700,craneY+75);this.drawCable(1700,craneY+75);return;}
    this.attach(next);
    const p=Phaser.Math.Clamp(1-(next.at-time)/260,0,1),travel=Phaser.Math.Easing.Sine.InOut(p);
    const bounds=next.image.getBounds(),x=Phaser.Math.Linear(1700,bounds.centerX,travel),top=bounds.top;
    const y=Phaser.Math.Linear(craneY+140,top,travel);
    this.load.setPosition(x+next.x-bounds.centerX,y+next.y-bounds.top).setVisible(true);
    const hookY=y-32;this.trolley.x=x;this.hook.setPosition(x,hookY-this.hook.displayHeight);this.drawCable(x,this.hook.y);
    this.cable.lineStyle(1.5,0x23364a,.9).lineBetween(x,hookY,x-bounds.width*.26,y+4).lineBetween(x,hookY,x+bounds.width*.26,y+4);
  }
  private attach(part:InstalledPart):void{if(part.id===this.loadId)return;this.loadId=part.id;this.load.setTexture(part.image.texture.key,part.image.frame.name).setOrigin(part.image.originX,part.image.originY).setScale(part.image.scaleX).setRotation(part.image.rotation);}
  private drawCable(x:number,y:number):void{this.cable.lineStyle(2,0x24384e).lineBetween(x,(this.options.craneY??400)+36,x,y);}
  destroy():void{this.debris.destroy();}
}
