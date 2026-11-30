import Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import type{MissionWorld}from'./MissionWorld';
import {ModularView}from'./ModularView';
import type{ComponentSpec}from'./ModularView';
import{EnvironmentAnimationSystem}from'./EnvironmentAnimationSystem';
import{MachinerySystem}from'./MachinerySystem';
import{RoadMachinery}from'./RoadMachinery';
import{preferences}from'../settings';
import{SecondaryCast}from'./SecondaryCast';
export class RuralWorld implements MissionWorld{
 readonly view:ModularView;readonly shadow:Phaser.GameObjects.Image;
 protected elapsed=0;protected building:number|undefined;protected readonly finalStage:number;
 private readonly landscape:Phaser.GameObjects.Image;private readonly sky:Phaser.GameObjects.Image;
 private readonly ambient:EnvironmentAnimationSystem;private readonly machines:MachinerySystem;private readonly roadMachines:RoadMachinery|undefined;
 private pointer=0;
 private readonly cast:SecondaryCast;
 constructor(protected readonly scene:Phaser.Scene,protected readonly mission:MissionConfig,specs:readonly ComponentSpec[],roadY=798){
  const scaled=(key:string,x:number,y:number,width:number,depth:number):Phaser.GameObjects.Image=>{const im=scene.add.image(x,y,key,'__BASE').setDepth(depth);return im.setScale(width/im.width);};
  this.sky=scaled('sky',960,540,1980,0);scaled('andes',960,590,1980,1).setAlpha(.8);
  this.landscape=scaled(`${mission.environment}-landscape`,960,680,1980,3);
  scaled('ground',960,710,1980,10);
  this.view=new ModularView(scene,specs,roadY);this.finalStage=mission.timeline.at(-1)!.stage;
  this.ambient=new EnvironmentAnimationSystem(scene,mission.environment==='water'?860:roadY,false);
  // Common machinery is reused by composition, while work components and scenery differ.
  this.machines=new MachinerySystem(scene,this.view,{crane:mission.environment==='water',workY:1007,finalStage:mission.environment==='road'?this.finalStage:-1,...(mission.environment==='water'?{craneY:250,hoistThroughStage:6}:{})});
  this.roadMachines=mission.environment==='road'||mission.environment==='airport'?new RoadMachinery(scene,roadY):undefined;
  if(!scene.textures.exists('soft-contact-shadow')){const canvas=scene.textures.createCanvas('soft-contact-shadow',128,32)!;const g=canvas.context.createRadialGradient(64,16,1,64,16,62);g.addColorStop(0,'rgba(15,43,55,.45)');g.addColorStop(1,'rgba(15,43,55,0)');canvas.context.fillStyle=g;canvas.context.fillRect(0,0,128,32);canvas.refresh();}
  this.shadow=scene.add.image(960,1002,'soft-contact-shadow').setDepth(19).setScale(1.15,.7);
  this.cast=new SecondaryCast(scene);
  for(const[x,frame,width]of [[100,'materials',180],[1770,'barrier',230],[1810,'ferns',250]]as const){const im=scene.add.image(x,1015,'props',frame).setOrigin(.5,1).setDepth(13);im.setScale(width/im.width);}
  scene.input.on('pointermove',this.onPointer,this);scene.events.once(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);
 }
 private onPointer(pointer:Phaser.Input.Pointer):void{this.pointer=(pointer.x-960)/960;}
 construction(elapsed:number):void{this.building=elapsed;this.view.construct(elapsed);}
 update(delta:number):void{
  this.elapsed+=Math.min(50,Math.max(0,delta));const reduced=preferences.reducedMotion,t=reduced?0:this.elapsed;
  this.landscape.x=960-(reduced?0:this.pointer*10);this.sky.x=960+Math.sin(t*.00008)*8;
  this.ambient.update(t,this.view.stage===this.finalStage,reduced);
  this.machines.update(this.building??this.elapsed,this.view.stage,this.building!==undefined&&this.view.stage<this.finalStage,reduced);
  this.roadMachines?.update(this.building??0,this.building===undefined?-1:this.view.stage,reduced);
  this.cast.update(this.elapsed,this.building!==undefined,this.view.stage===this.finalStage);
 }
 diagnostics():{environment:string;layers:number;components:number}{return{environment:this.mission.environment,layers:9,components:this.view.components.length};}
 destroy():void{this.scene.input.off('pointermove',this.onPointer,this);this.scene.events.off(Phaser.Scenes.Events.SHUTDOWN,this.destroy,this);this.machines.destroy();}
}
