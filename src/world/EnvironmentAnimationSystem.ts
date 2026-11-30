import type Phaser from 'phaser';
export class EnvironmentAnimationSystem {
  private readonly foam:Phaser.GameObjects.Image[]=[];
  private readonly flags:Phaser.GameObjects.Image[]=[];
  private readonly birds:Phaser.GameObjects.Image[]=[];
  private readonly leaves:Phaser.GameObjects.Image;
  constructor(scene:Phaser.Scene,roadY:number,water=true){
    if(water)for(let i=0;i<4;i++){const image=scene.add.image(250+i*440,840+(i%2)*65,'ambient','foam-0').setDepth(5).setAlpha(.38);image.setScale(150/image.width);this.foam.push(image);}
    for(const x of [690,1665]){const image=scene.add.image(x,roadY-13,'ambient','flag-0').setOrigin(.12,1).setDepth(8);image.setScale(95/image.height).setVisible(false);this.flags.push(image);}
    for(let i=0;i<2;i++){const image=scene.add.image(300+i*140,285+i*30,'ambient','bird-up').setDepth(2.5).setAlpha(.65);image.setScale(42/image.width);this.birds.push(image);}
    this.leaves=scene.add.image(1875,1095,'ambient','branch').setOrigin(.65,1).setDepth(23);this.leaves.setScale(295/this.leaves.width);
  }
  update(time:number,complete:boolean,reduced:boolean):void{
    const t=reduced?0:time/1000,index=Math.floor(t*5)%4;
    for(const [i,image]of this.foam.entries()){image.setFrame(`foam-${(index+i)%4}`);image.x=(250+i*440+t*18)%2050-60;image.alpha=.29+Math.sin(t+i)*.07;}
    for(const image of this.flags)image.setVisible(complete).setFrame(`flag-${index}`);
    for(const [i,image]of this.birds.entries()){image.x=250+i*140+(t*27)%1550;image.y=285+i*30+Math.sin(t+i)*12;image.setFrame(Math.floor(t*3)%2?'bird-down':'bird-up');}
    this.leaves.angle=Math.sin(t*.8)*.8;
  }
}
