import type Phaser from'phaser';
import type{ConstructionView}from'./MissionWorld';
import type{InstalledPart}from'./BridgeView';
export interface ComponentSpec{id:string;key:string;frame:string;stage:number;at:number;x:number;y:number;width:number;dependencies:readonly string[];rotation?:number;origin?:{x:number;y:number};}
export class ModularView implements ConstructionView{
 readonly components:InstalledPart[]=[];readonly parts:Phaser.GameObjects.Image[]=[];stage=0;
 constructor(scene:Phaser.Scene,specs:readonly ComponentSpec[],readonly roadY:number){
  for(const spec of specs){const image=scene.add.image(spec.x,spec.y,spec.key,spec.frame).setOrigin(spec.origin?.x??.5,spec.origin?.y??1).setRotation(spec.rotation??0).setDepth(7).setVisible(false);image.setScale(spec.width/image.width);
   const reflection=scene.add.image(spec.x,spec.y,spec.key,spec.frame).setVisible(false);this.components.push({...spec,image,reflection});this.parts.push(image);
  }
 }
 setStage(stage:number):void{this.stage=stage;for(const p of this.components)p.image.setVisible(p.stage<=stage);}
 construct(elapsed:number):void{for(const p of this.components)p.image.setVisible(p.at<=elapsed);}
 pending(elapsed:number):InstalledPart|undefined{return [...this.components].sort((a,b)=>a.at-b.at).find(p=>p.at>elapsed);}
 manifest():unknown{return this.components.map(({id,stage,at,x,y,width,dependencies})=>({id,stage,at,x,y,width,dependencies:[...dependencies],pivot:{x:.5,y:1}}));}
}
