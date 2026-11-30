import type Phaser from'phaser';
export class RoadMachinery{
 private readonly grader:Phaser.GameObjects.Container;private readonly blade:Phaser.GameObjects.Image;private readonly wheels:Phaser.GameObjects.Image[];
 private readonly paver:Phaser.GameObjects.Container;private readonly hopper:Phaser.GameObjects.Image;private readonly sprockets:Phaser.GameObjects.Image[];
 constructor(scene:Phaser.Scene,roadY:number){
  const image=(frame:string,x:number,y:number,width:number):Phaser.GameObjects.Image=>{const im=scene.add.image(x,y,'road-machinery',frame);return im.setScale(width/im.width);};
  this.wheels=[-93,-63,110].map(x=>image('tire',x,-24,46));this.blade=image('blade',30,-19,88).setOrigin(.5,.1);
  this.grader=scene.add.container(0,roadY,[image('grader',0,-70,250),this.blade,...this.wheels]).setDepth(8).setVisible(false);
  const tracks=image('tracks',-25,-27,130);this.hopper=image('hopper',65,-52,100).setOrigin(.05,.85);
  this.sprockets=[image('sprocket-left',-69,-28,29),image('sprocket-right',20,-28,32)];
  this.paver=scene.add.container(0,roadY,[tracks,...this.sprockets,image('paver',0,-82,220),this.hopper]).setDepth(8.1).setVisible(false);
 }
 update(elapsed:number,stage:number,reduced:boolean):void{
  const t=elapsed/1000;this.grader.setVisible(stage===1||stage===2);this.grader.x=320+Math.max(0,Math.min(1,(elapsed-550)/1700))*1200;
  this.blade.angle=reduced?0:Math.sin(t*5)*5;for(const wheel of this.wheels)wheel.rotation=this.grader.x/23;
  this.paver.setVisible(stage===4);this.paver.x=320+Math.max(0,Math.min(1,(elapsed-3300)/1100))*1250;
  this.hopper.angle=reduced?-5:-5+Math.sin(t*4)*5;for(const wheel of this.sprockets)wheel.rotation=-this.paver.x/16;
 }
}
