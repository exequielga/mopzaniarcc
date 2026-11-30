import type Phaser from'phaser';

import type{PowerUpSystem}from'../gameplay/PowerUpSystem';
import type{RoundEventSystem}from'../gameplay/RoundEventSystem';
import type{Basket}from'../gameplay/types';
import{ui}from'../ui';
import{preferences}from'../settings';
import{objectDefinition,objectUrl}from'../education/ObjectCatalog';
export class PowerUpHUD{
 private readonly field:Phaser.GameObjects.Image;
 private readonly shards:Phaser.GameObjects.Particles.ParticleEmitter;
 constructor(scene:Phaser.Scene){
  const hud=document.createElement('aside');hud.id='power-up';hud.className='power-up-hud';hud.setAttribute('aria-live','polite');ui.append(hud);
  const events=document.createElement('div');events.id='round-event';events.className='round-event';events.setAttribute('aria-live','polite');ui.append(events);
  this.field=scene.add.image(0,0,'powerups','magnet-field').setDepth(19.5).setVisible(false);
  this.shards=scene.add.particles(0,0,'powerups',{frame:'shards',emitting:false,lifespan:500,speed:{min:45,max:150},scale:{start:.08,end:.015},alpha:{start:.8,end:0},maxParticles:18}).setDepth(24);
 }
 update(power:PowerUpSystem,events:RoundEventSystem,basket:Basket,x:number):void{
  const node=ui.querySelector<HTMLElement>('#power-up'),active=power.active;
  if(node){const key=`${active??''}-${Math.ceil(power.remaining/1000)}`;if(node.dataset.value!==key){node.dataset.value=key;node.hidden=!active;if(active)node.innerHTML=`<img src="${objectUrl(active)}" alt=""><span><b>${objectDefinition(active).childName}</b><small>${Math.ceil(power.remaining/1000)} s</small></span>`;}}
  const event=ui.querySelector('#round-event');if(event){const label=events.active?.label??'';if(event.textContent!==label)event.textContent=label;}
  const frame=active==='power-magnet'?'magnet-field':active==='power-slow'?'slow-field':active==='power-shield'?'shield-field':undefined;
  this.field.setVisible(!!frame);if(frame){this.field.setFrame(frame);const width=active==='power-shield'?265:active==='power-magnet'?360:170;this.field.setScale(width/this.field.width).setPosition(active==='power-shield'?x:basket.x,active==='power-shield'?820:basket.y).setAlpha(preferences.reducedMotion?.65:.78);}
 }
 shieldImpact(x:number,y:number):void{if(!preferences.reducedMotion)this.shards.explode(12,x,y);}
 clear():void{this.field.setVisible(false);ui.querySelector('#power-up')?.remove();ui.querySelector('#round-event')?.remove();}
 destroy():void{this.clear();this.field.destroy();this.shards.destroy();}
}
