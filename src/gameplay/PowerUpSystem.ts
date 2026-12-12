import type { Basket,ItemKind } from './types';
export const POWER_NAMES=['power-magnet','power-slow','power-double','power-shield']as const;
export type PowerKind=typeof POWER_NAMES[number];
export interface PowerDefinition {id:PowerKind;label:string;duration:number;frame:string;sound:PowerKind;animation:'powerup-activate';window:readonly[number,number];}
export const POWERS:Readonly<Record<PowerKind,PowerDefinition>>={
 'power-magnet':{id:'power-magnet',label:'¡IMÁN DE REQUISITOS!',duration:5000,frame:'magnet',sound:'power-magnet',animation:'powerup-activate',window:[18000,48000]},
 'power-slow':{id:'power-slow',label:'¡TIEMPO LENTO!',duration:5000,frame:'slow',sound:'power-slow',animation:'powerup-activate',window:[18000,48000]},
 'power-double':{id:'power-double',label:'¡PUNTOS ×2!',duration:6000,frame:'double',sound:'power-double',animation:'powerup-activate',window:[18000,48000]},
 'power-shield':{id:'power-shield',label:'¡ESCUDO PROTECTOR!',duration:10000,frame:'shield',sound:'power-shield',animation:'powerup-activate',window:[18000,48000]},
};
export const isPower=(kind:ItemKind):kind is PowerKind=>(POWER_NAMES as readonly string[]).includes(kind);
export class PowerUpSystem {
 active:PowerKind|undefined;private started=0;private expires=0;private now=0;
 readonly used:PowerKind[]=[];protectedHits=0;private readonly collisions=new Set<number>();
 constructor(readonly replacement:'replace'|'ignore'='replace',readonly magnetRadius=220,private readonly allowed:readonly PowerKind[]=POWER_NAMES){}
 activate(kind:PowerKind,elapsed:number,collisionId:number):boolean{
  if(!this.allowed.includes(kind))return false;
  this.update(elapsed);if(this.collisions.has(collisionId))return false;this.collisions.add(collisionId);
  if(this.active&&this.replacement==='ignore')return false;
  this.active=kind;this.started=this.now;this.expires=this.now+POWERS[kind].duration;this.used.push(kind);return true;
 }
 update(elapsed:number):void{this.now=Math.max(this.now,elapsed);if(this.now>=this.expires)this.active=undefined;}
 fallDelta(from:number,to:number):number{const delta=Math.max(0,to-from);return this.active==='power-slow'?delta-.4*Math.max(0,Math.min(to,this.expires)-Math.max(from,this.started)):delta;}
 get remaining():number{return this.active?Math.max(0,this.expires-this.now):0;}
 get multiplier():number{return this.active==='power-double'?2:1;}
 get fallScale():number{return this.active==='power-slow'?.6:1;}
 projectedFall(remaining:number):number{return remaining-(this.active==='power-slow'?.4*Math.min(remaining,this.remaining):0);}
 arrivalDelay(fallDistance:number):number{const distance=Math.max(0,fallDistance);if(this.active!=='power-slow')return distance;return distance<=this.remaining*.6?distance/.6:this.remaining+distance-this.remaining*.6;}
 absorb():boolean{if(this.active!=='power-shield')return false;this.active=undefined;this.protectedHits++;return true;}
 attraction(x:number,y:number,basket:Basket,delta:number,correct:boolean):{x:number;y:number}{
  if(this.active!=='power-magnet'||!correct||Math.hypot(basket.x-x,basket.y-y)>this.magnetRadius||y>basket.y)return{x:0,y:0};
  const factor=1-Math.exp(-5*Math.min(100,Math.max(0,delta))/1000),limit=180*Math.min(100,Math.max(0,delta))/1000;
  return{x:Math.max(-limit,Math.min(limit,(basket.x-x)*factor)),y:Math.min(limit,Math.max(0,(basket.y-y)*factor*.6))};
 }
 clear():void{this.active=undefined;}
}
