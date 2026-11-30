import type Phaser from'phaser';
import type{MissionConfig}from'../missions/MissionSystem';
import{RuralWorld}from'./RuralWorld';
import{airportLayout}from'./mission-layouts';
import{preferences}from'../settings';
export class AirportWorld extends RuralWorld{
 private readonly aircraft:Phaser.GameObjects.Container;private readonly propeller:Phaser.GameObjects.Image;private readonly gears:Phaser.GameObjects.Image[];private readonly planeShadow:Phaser.GameObjects.Image;private readonly windsock:Phaser.GameObjects.Image;
 constructor(scene:Phaser.Scene,mission:MissionConfig){super(scene,mission,airportLayout());
  const part=(frame:string,x:number,y:number,width:number):Phaser.GameObjects.Image=>{const im=scene.add.image(x,y,'aircraft',frame);return im.setScale(width/im.width);};
  this.gears=[part('main-gear',-20,-8,30).setOrigin(.65,.05),part('nose-gear',95,-8,22).setOrigin(.65,.05)];
  this.propeller=part('propeller',137,-29,16);
  this.aircraft=scene.add.container(0,765,[...this.gears,part('body',0,-42,270),part('tail',-100,-40,65).setOrigin(.9,.5),part('wing',0,-37,145).setOrigin(.9,.2),this.propeller]).setDepth(9).setVisible(false);
  this.planeShadow=scene.add.image(0,798,'soft-contact-shadow').setDepth(7.5).setScale(2,.8).setVisible(false);
  this.windsock=scene.add.image(1300,754,'airport-kit','windsock').setOrigin(.5,1).setDepth(8);this.windsock.setScale(100/this.windsock.height);
 }
 override update(delta:number):void{super.update(delta);const complete=this.view.stage===this.finalStage,phase=Math.max(0,(this.building??0)-7200)%8500;
  const lift=preferences.reducedMotion?0:Math.max(0,phase-3000)*.055;
  this.windsock.setVisible(this.view.stage>=7).setAngle(preferences.reducedMotion?0:Math.sin(this.elapsed*.002)*2);
  this.aircraft.setVisible(complete).setPosition(310+phase*.25,765-lift).setAngle(lift>0?-6:0).setAlpha(Math.min(1,phase/180));this.propeller.rotation=preferences.reducedMotion?0:this.elapsed*.025;
  for(const gear of this.gears)gear.rotation=lift>30?Math.min(1.1,(lift-30)*.02):0;
  this.planeShadow.setVisible(complete).setPosition(this.aircraft.x,798).setAlpha(Math.max(.08,.7-lift*.002)).setScale(Math.max(.8,2-lift*.003),.6);
 }
}
