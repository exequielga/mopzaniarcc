import Phaser from 'phaser';
import type {Basket} from '../gameplay/types';
import type {FallingItem} from '../entities/FallingItem';
interface Receipt{sprite:Phaser.GameObjects.Image;graphic:Phaser.GameObjects.Graphics;mask:Phaser.Display.Masks.GeometryMask;offset:number;startY:number;rimY:number;progress:number}
/** Visual continuation after the unchanged physical collision/score event.
 * The object sinks through the measured opening. An invisible clipping mask
 * hides the portion behind the basket, without duplicating any character part.
 */
export class ReceiptSystem{
 private readonly receipts:Receipt[]=[];
 readonly contacts:{id:number;kind:string;x:number;y:number;basket:Basket;frame:string}[]=[];
 constructor(private readonly scene:Phaser.Scene,private readonly basket:()=>Basket){scene.events.on(Phaser.Scenes.Events.POST_UPDATE,this.update,this);}
 receive(item:FallingItem,basket:Basket,frame:string):void{
  const sprite=this.scene.add.image(item.x,item.y,item.texture.key,item.frame.name).setDisplaySize(item.displayWidth,item.displayHeight).setDepth(30);
  const graphic=this.scene.make.graphics({x:0,y:0}),mask=graphic.createGeometryMask();sprite.setMask(mask);
  const receipt:Receipt={sprite,graphic,mask,offset:item.x-basket.x,startY:item.y,rimY:basket.y,progress:0};this.receipts.push(receipt);
  this.contacts.push({id:item.event!.id,kind:item.event!.kind,x:item.x,y:item.y,basket:{...basket},frame});
  this.scene.tweens.add({targets:receipt,progress:1,duration:155,ease:'Sine.in',onComplete:()=>this.remove(receipt)});this.update();
 }
 private update():void{const b=this.basket();for(const r of this.receipts){r.sprite.x=b.x+r.offset*(1-r.progress*.7);r.sprite.y=b.y+(r.startY-r.rimY)*(1-r.progress)+48*r.progress;r.graphic.clear().fillStyle(0xffffff).fillRect(0,0,1920,b.y-b.height/2).fillEllipse(b.x,b.y,b.width,b.height);}}
 private remove(r:Receipt):void{r.sprite.clearMask();r.mask.destroy();r.graphic.destroy();r.sprite.destroy();const i=this.receipts.indexOf(r);if(i>=0)this.receipts.splice(i,1);}
 destroy():void{this.scene.events.off(Phaser.Scenes.Events.POST_UPDATE,this.update,this);for(const r of [...this.receipts])this.remove(r);}
}
