import type {Category}from'./types';
export type RoundEventId='star-rain'|'requirement-rush'|'final-rush';
export interface RoundEvent {id:RoundEventId;label:string;started:number;duration:number;missing:readonly Category[];}
export class RoundEventSystem {
 constructor(private readonly durationMs=60000){}
 active:RoundEvent|undefined;private primary=false;private final=false;readonly history:RoundEventId[]=[];
 update(elapsed:number,requirements:Readonly<Record<Category,number>>,targets:Readonly<Record<Category,number>>):RoundEvent|undefined{
  if(this.active&&elapsed>=this.active.started+this.active.duration)this.active=undefined;
  const missing=(Object.keys(targets)as Category[]).filter(k=>requirements[k]<targets[k]);
  let event:RoundEvent|undefined;
  if(!this.primary&&elapsed>=this.durationMs*.5&&elapsed<this.durationMs*43/60){this.primary=true;event={id:missing.length?'requirement-rush':'star-rain',label:missing.length?'¡VAMOS, HORMIGÓN!':'¡LLUVIA DE ESTRELLAS!',started:elapsed,duration:Math.min(4500,this.durationMs-elapsed),missing};}
  if(!this.final&&elapsed>=this.durationMs*5/6&&elapsed<this.durationMs){this.final=true;event={id:'final-rush',label:'¡RECTA FINAL!',started:elapsed,duration:this.durationMs-elapsed,missing};}
  if(event){this.active=event;this.history.push(event.id);}return event;
 }
 clear():void{this.active=undefined;}
}
