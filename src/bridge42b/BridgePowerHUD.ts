import {objectDefinition} from '../education/ObjectCatalog';
import type Phaser from 'phaser';
import {ui} from '../ui';

import type {PowerUpSystem} from '../gameplay/PowerUpSystem';
import type {RoundEventSystem} from '../gameplay/RoundEventSystem';
import type {Basket} from '../gameplay/types';
import {bridgeUrl} from './assets';

export class BridgePowerHUD {
 private readonly spark:Phaser.GameObjects.Image;
 constructor(private readonly scene:Phaser.Scene){
  for(const [id,cl]of [['power-up','power-up-hud'],['round-event','round-event']]){const n=document.createElement('aside');n.id=id!;n.className=cl!;n.setAttribute('aria-live','polite');n.hidden=id==='power-up';ui.append(n);}
  this.spark=scene.add.image(0,0,'bridge42-objects','objects-14').setVisible(false).setDepth(35).setDisplaySize(55,55);
 }
 update(power:PowerUpSystem,events:RoundEventSystem,_basket:Basket,_x:number):void{
  const n=ui.querySelector<HTMLElement>('#power-up');if(n){n.hidden=!power.active;const key=`${power.active}-${Math.ceil(power.remaining/1000)}`;if(n.dataset.value!==key){n.dataset.value=key;if(power.active)n.innerHTML=`<img src="${bridgeUrl(power.active)}" alt=""><span><b>${objectDefinition(power.active).childName}</b><small>${Math.ceil(power.remaining/1000)} s</small></span>`;}}
  const e=ui.querySelector('#round-event');if(e)e.textContent=events.active?.label??'';
 }
 shieldImpact(x:number,y:number):void{this.spark.setPosition(x,y).setAlpha(1).setVisible(true);this.scene.tweens.add({targets:this.spark,alpha:0,duration:400,onComplete:()=>this.spark.setVisible(false)});}
 clear():void{this.spark.setVisible(false);ui.querySelector('#power-up')?.remove();ui.querySelector('#round-event')?.remove();}
 destroy():void{this.clear();this.spark.destroy();}
}
