import {objectDefinition} from '../education/ObjectCatalog';
import type Phaser from 'phaser';
import {ui} from '../ui';

import type {PowerUpSystem} from '../gameplay/PowerUpSystem';
import type {RoundEventSystem} from '../gameplay/RoundEventSystem';
import type {Basket} from '../gameplay/types';
import {bridgeUrl} from './assets';

export class BridgePowerHUD {
 private readonly panel: HTMLElement;
 private readonly spark:Phaser.GameObjects.Image;
 constructor(private readonly scene:Phaser.Scene){
  const n=document.createElement('aside');n.id='power-up';n.className='power-up-hud';n.setAttribute('aria-live','polite');n.hidden=true;ui.append(n);this.panel=n;
  this.spark=scene.add.image(0,0,'bridge42-objects','objects-14').setVisible(false).setDepth(35).setDisplaySize(55,55);
 }
 update(power:PowerUpSystem,_events:RoundEventSystem,_basket:Basket,_x:number):void{
  const n=this.panel;if(n.isConnected){if(n.hidden!==!power.active)n.hidden=!power.active;const key=`${power.active}-${Math.ceil(power.remaining/1000)}`;if(n.dataset.value!==key){n.dataset.value=key;if(power.active)n.innerHTML=`<img src="${bridgeUrl(power.active)}" alt=""><span><b>${objectDefinition(power.active).childName}</b><small>${Math.ceil(power.remaining/1000)} s</small></span>`;}}
 }
 shieldImpact(x:number,y:number):void{this.spark.setPosition(x,y).setAlpha(1).setVisible(true);this.scene.tweens.add({targets:this.spark,alpha:0,duration:400,onComplete:()=>this.spark.setVisible(false)});}
 clear():void{this.spark.setVisible(false);ui.querySelector('#power-up')?.remove();ui.querySelector('#round-event')?.remove();}
 destroy():void{this.clear();this.spark.destroy();}
}

