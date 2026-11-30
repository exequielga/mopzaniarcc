import type {Category}from'./types';
export type RoundEventId='star-rain'|'requirement-rush'|'final-rush';
export interface RoundEvent {id:RoundEventId;label:string;started:number;duration:number;missing:readonly Category[];}
export class RoundEventSystem {
 active:RoundEvent|undefined;private primary=false;private final=false;readonly history:RoundEventId[]=[];
 update(elapsed:number,requirements:Readonly<Record<Category,number>>,targets:Readonly<Record<Category,number>>):RoundEvent|undefined{
  if(this.active&&elapsed>=this.active.started+this.active.duration)this.active=undefined;
  const missing=(Object.keys(targets)as Category[]).filter(k=>requirements[k]<targets[k]);
  let event:RoundEvent|undefined;
  if(!this.primary&&elapsed>=30000&&elapsed<43000){this.primary=true;event={id:missing.length?'requirement-rush':'star-rain',label:missing.length?'¡VAMOS, HORMIGÓN!':'¡LLUVIA DE ESTRELLAS!',started:elapsed,duration:4500,missing};}
  if(!this.final&&elapsed>=50000&&elapsed<60000){this.final=true;event={id:'final-rush',label:'¡RECTA FINAL!',started:elapsed,duration:60000-elapsed,missing};}
  if(event){this.active=event;this.history.push(event.id);}return event;
 }
 clear():void{this.active=undefined;}
}
