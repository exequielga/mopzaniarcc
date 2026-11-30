import type Phaser from'phaser';
import{preferences}from'../settings';
export class SecondaryCast{
 private readonly engineer:Phaser.GameObjects.Sprite;private readonly worker:Phaser.GameObjects.Sprite;
 constructor(scene:Phaser.Scene,bridge=false){
  for(const name of ['engineer-review','engineer-point','worker-walk','worker-wave'])if(!scene.anims.exists(`secondary-${name}`))scene.anims.create({key:`secondary-${name}`,frames:Array.from({length:4},(_,i)=>({key:'secondary',frame:`${name}-${i}`})),frameRate:name==='worker-walk'?6:4,repeat:-1});
  const y=bridge?1005:845;
  this.engineer=scene.add.sprite(bridge?350:300,y,'secondary','engineer-review-0').setOrigin(.5,1).setDepth(14);this.engineer.setScale((bridge?145:130)/this.engineer.height);
  this.worker=scene.add.sprite(bridge?1680:1700,y,'secondary','worker-walk-0').setOrigin(.5,1).setDepth(14);this.worker.setScale((bridge?150:135)/this.worker.height);this.engineer.y+=16*this.engineer.scaleY;this.worker.y+=16*this.worker.scaleY;
 }
 update(time:number,building:boolean,complete:boolean):void{
  const engineer=building?'engineer-point':'engineer-review',worker=complete?'worker-wave':'worker-walk';
  this.engineer.play(`secondary-${engineer}`,true);this.worker.play(`secondary-${worker}`,true);
  if(preferences.reducedMotion){this.engineer.anims.pause();this.worker.anims.pause();}else{this.engineer.anims.resume();this.worker.anims.resume();}
  this.worker.setFlipX(!complete&&Math.sin(time*.0005)<0);
 }
}
