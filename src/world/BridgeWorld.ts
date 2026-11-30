import Phaser from 'phaser';
import { preferences } from '../settings';
import { BridgeView } from './BridgeView';
import { EnvironmentLayerSystem } from './EnvironmentLayerSystem';
import { EnvironmentAnimationSystem } from './EnvironmentAnimationSystem';
import { MachinerySystem } from './MachinerySystem';
import{SecondaryCast}from'./SecondaryCast';

/** Eleven independent depth layers, with native aspect ratios and reusable animation systems. */
export class BridgeWorld {
  readonly bridge:BridgeView;
  get view():BridgeView{return this.bridge;}
  diagnostics():{environment:string;layers:number;components:number}{return{environment:'bridge',layers:11,components:this.bridge.components.length};}
  readonly layers:readonly Phaser.GameObjects.GameObject[];
  readonly shadow:Phaser.GameObjects.Image;
  private readonly environment:EnvironmentLayerSystem;
  private readonly ambient:EnvironmentAnimationSystem;
  private readonly machines:MachinerySystem;
  private readonly cast:SecondaryCast|undefined;
  private readonly water:Phaser.GameObjects.TileSprite;
  private readonly reflectionGraphic:Phaser.GameObjects.Graphics;
  private readonly reflectionMask:Phaser.Display.Masks.GeometryMask;
  private destroyed=false;
  private elapsed=0;private pointerX=0;private buildingTime:number|undefined;
  constructor(private readonly scene:Phaser.Scene){
    this.environment=new EnvironmentLayerSystem(scene);
    this.water=scene.add.tileSprite(960,883,1920,290,'river').setTileScale(.9).setDepth(4).setName('layer-river');
    this.bridge=new BridgeView(scene);
    this.reflectionGraphic=scene.make.graphics({x:0,y:0}).fillStyle(0xffffff).fillRect(0,778,1920,225);
    this.reflectionMask=this.reflectionGraphic.createGeometryMask();
    for(const part of this.bridge.components)part.reflection.setMask(this.reflectionMask);
    this.ambient=new EnvironmentAnimationSystem(scene,this.bridge.roadY);
    if(!scene.textures.exists('soft-contact-shadow')){
      const canvas=scene.textures.createCanvas('soft-contact-shadow',128,32)!;
      const gradient=canvas.context.createRadialGradient(64,16,1,64,16,62);gradient.addColorStop(0,'rgba(15,43,55,.45)');gradient.addColorStop(1,'rgba(15,43,55,0)');
      canvas.context.fillStyle=gradient;canvas.context.fillRect(0,0,128,32);canvas.refresh();
    }
    this.shadow=scene.add.image(960,1002,'soft-contact-shadow').setDepth(19).setScale(1.15,.7);
    for(const [x,w]of [[220,210],[1530,230]] as const)scene.add.image(x,1004,'soft-contact-shadow').setDepth(10.5).setScale(w/128,.7);
    const prop=(x:number,y:number,frame:string,w:number,depth:number):void=>{const im=scene.add.image(x,y,'props',frame).setOrigin(.5,1).setDepth(depth);im.setScale(w/im.width);};
    prop(115,1005,'materials',195,11);prop(1760,1013,'barrier',235,13);prop(150,1022,'cones',140,13);prop(1835,1070,'ferns',300,22);
    this.machines=new MachinerySystem(scene,this.bridge);
    this.cast=scene.textures.exists('secondary')?new SecondaryCast(scene,true):undefined;
    this.layers=[...this.environment.images.values(),this.water,...this.bridge.parts];
    scene.input.on('pointermove',this.onPointer,this);scene.events.once(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);
  }
  private onPointer(pointer:Phaser.Input.Pointer):void{this.pointerX=(pointer.x-960)/960;}
  construction(time:number):void{this.buildingTime=time;this.bridge.construct(time);}
  update(delta:number):void{
    this.elapsed+=Math.min(delta,50);const reduced=preferences.reducedMotion;
    this.environment.parallax(reduced?0:this.pointerX,this.elapsed/1000);
    if(!reduced){this.water.tilePositionX=this.elapsed*.008;this.water.tilePositionY=Math.sin(this.elapsed*.0006)*3;}
    this.ambient.update(this.elapsed,this.bridge.stage===6,reduced);
    this.machines.update(this.buildingTime??this.elapsed,this.bridge.stage,this.buildingTime!==undefined&&this.bridge.stage<6,reduced);
    this.cast?.update(this.elapsed,this.buildingTime!==undefined,this.bridge.stage===6);
    this.scene.registry.set('ambient-time',this.elapsed);
  }
  destroy():void{if(this.destroyed)return;this.destroyed=true;this.scene.input.off('pointermove',this.onPointer,this);this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);for(const part of this.bridge.components)part.reflection.clearMask();this.reflectionMask.destroy();this.reflectionGraphic.destroy();this.machines.destroy();}
}
