import type Phaser from 'phaser';
import {preferences} from '../settings';
import type {PowerKind} from '../gameplay/PowerUpSystem';
import {captureStyle,POWER_COLORS,VISUAL_LIMITS,VisualBudget,visualDelta,type CaptureCue,type JuiceStyle} from './JuiceModel';

interface Burst {x:number;y:number;age:number;style:JuiceStyle;seed:number;active:boolean}
const TAU=Math.PI*2;
const ease=(t:number):number=>1-(1-t)*(1-t)*(1-t);
/** Two persistent graphics objects. Fixed slots; no emitters, timers, textures or tweens per capture. */
export class JuiceRenderer {
 private readonly front:Phaser.GameObjects.Graphics;
 private readonly rear:Phaser.GameObjects.Graphics;
 private readonly slots:Burst[];
 private readonly budget=new VisualBudget();
 private syncProfile():void {
  this.budget.setProfile(preferences.effectsProfile ?? 'auto');
 }
 private serial=0;private clock=0;private captures=0;private lastTone:JuiceStyle['tone']|null=null;private disposed=false;private paused=false;
 private power:PowerKind|undefined;private powerX=0;private powerY=0;private powerLeft=0;
 constructor(private readonly scene:Phaser.Scene){
  this.front=scene.add.graphics().setDepth(34).setName('juice05g-capture').setVisible(false);
  this.rear=scene.add.graphics().setDepth(19.5).setName('juice05g-power').setVisible(false);
  const empty=captureStyle({kind:'profesionales',streak:0,combo:false,protectedHit:false,bonus:false,bad:false});
  this.slots=Array.from({length:VISUAL_LIMITS.bursts},()=>({x:0,y:0,age:0,style:empty,seed:0,active:false}));
 }
 capture(x:number,y:number,cue:CaptureCue):JuiceStyle{
  const style=captureStyle(cue);
  if(!this.disposed&&!this.paused){this.captures++;this.lastTone=style.tone;}
  this.syncProfile();
  if(this.disposed||this.paused||preferences.reducedMotion||!Number.isFinite(x)||!Number.isFinite(y))return style;
  const active=this.slots.filter(b=>b.active);
  let slot=active.length<this.budget.maxBursts?this.slots.find(b=>!b.active):undefined;
  if(!slot){slot=active.reduce<Burst|undefined>((best,b)=>!best||b.style.priority<best.style.priority||(b.style.priority===best.style.priority&&b.age>best.age)?b:best,undefined);if(slot&&slot.style.priority>style.priority)return style;}
  if(slot)Object.assign(slot,{x,y,age:0,style,seed:(++this.serial*2.39996323)%TAU,active:true});
  return style;
 }
 setPower(kind:PowerKind|undefined,x:number,y:number,remaining:number):void{
  if(this.disposed)return;
  this.power=kind;this.powerX=x;this.powerY=y;this.powerLeft=remaining;
  if(!kind&&this.rear.visible){this.rear.clear();this.rear.setVisible(false);}
 }
 update(delta:number):void{
  if(this.disposed||this.paused)return;
  const dt=visualDelta(delta);this.clock=(this.clock+dt)%60000;this.syncProfile();this.budget.update(this.scene.game.loop.actualFps,delta);
  if(preferences.reducedMotion){for(const b of this.slots)b.active=false;}
  else for(const b of this.slots){if(!b.active)continue;b.age+=dt;if(b.age>=b.style.duration)b.active=false;}
  // Drop only the weakest/oldest effects if sustained low FPS shrinks the budget.
  let active=this.slots.filter(b=>b.active);
  if(active.length>this.budget.maxBursts){active.sort((a,b)=>b.style.priority-a.style.priority||a.age-b.age);for(const b of active.slice(this.budget.maxBursts))b.active=false;active=active.slice(0,this.budget.maxBursts);}
  if(active.length){this.front.clear();this.front.setVisible(true);for(const b of active)this.drawBurst(b);}
  else if(this.front.visible){this.front.clear();this.front.setVisible(false);}
  this.drawPower();
 }
 private drawBurst(b:Burst):void{
  const g=this.front,s=b.style,t=Math.min(1,b.age/s.duration),p=ease(t),alpha=(1-t)*(1-t)*(1+1.45*t),warn=s.tone==='warning';
  const color=preferences.highContrast?(warn?0xffad91:0xffff92):s.color;
  // Small contact ring, away from the requirement receipt and object lanes.
  if(!warn){g.lineStyle(s.tier>=3?4:3,color,alpha*.72);g.strokeEllipse(b.x,b.y,20+s.radius*p*1.65,8+s.radius*p*.65);}
  const count=this.budget.count(s.count);
  for(let i=0;i<count;i++){
   const angle=b.seed+i*TAU/count+(warn?0:(i%2?1:-1)*t*.21),dist=(18+s.radius*p)*(.74+.26*((i%3)/2));
   const x=b.x+Math.cos(angle)*dist,y=b.y+Math.sin(angle)*dist*.67-26*p+30*t*t;
   const r=(warn?3:4+(i%3===0?2:0))*(1-.58*t)*(1+.14*Math.sin(6.28*t+i)),a=alpha*(i%2===0?1:.72);
   if(warn){g.lineStyle(2,color,a);g.lineBetween(x-r,y,x+r,y+2);}
   else if(i%3===0){g.fillStyle(s.accent,a);g.fillTriangle(x,y-r*1.8,x+r*.6,y,x-r*.6,y);g.fillTriangle(x,y+r*1.8,x+r*.6,y,x-r*.6,y);g.fillTriangle(x-r*1.7,y,x,y-r*.5,x,y+r*.5);g.fillTriangle(x+r*1.7,y,x,y-r*.5,x,y+r*.5);}
   else{g.fillStyle(color,a);g.fillCircle(x,y,r);}
  }
 }
 private drawPower():void{
  const g=this.rear;if(!this.power||this.powerLeft<=0){if(g.visible){g.clear();g.setVisible(false);}return;}
  const reduced=preferences.reducedMotion, color=preferences.highContrast?0xffff92:POWER_COLORS[this.power];
  const t=reduced?0:this.clock/1000,opacity=this.powerLeft<=2000?.65:.85;
  const x=this.powerX,y=this.powerY,width=(this.power==='power-shield'?216:182)+(reduced?0:4*Math.sin(t*4));
  g.clear();g.setVisible(true);
  g.lineStyle(5,0x102f50,.56);g.strokeEllipse(x,y,width,23);
  g.lineStyle(3,color,opacity);g.strokeEllipse(x,y,width,23);
  // Ground-level indicators, not costume/body overlays. No occlusion of falling objects.
  if(!reduced&&!this.budget.reduced){for(let i=0;i<3;i++){const a=t*2.4+i*TAU/3;g.fillStyle(color,.85);g.fillCircle(x+Math.cos(a)*width/2,y+Math.sin(a)*11.5,3.8);}}
  if(this.power==='power-double'){g.lineStyle(2,color,.65);g.strokeEllipse(x,y,width-24,14);}
  if(this.power==='power-shield'){g.lineStyle(2,color,.55);g.strokeEllipse(x,y,width+16,33);}
 }
 get economical():boolean{this.syncProfile();return this.budget.reduced;}
 diagnostics(){this.syncProfile();const active=this.slots.filter(b=>b.active);return{effectsProfile:this.budget.mode,captures:this.captures,lastTone:this.lastTone,activeBursts:active.length,maxBursts:this.budget.maxBursts,particleCount:active.reduce((n,b)=>n+this.budget.count(b.style.count),0),economical:this.budget.reduced,power:this.power??null,powerRemaining:this.powerLeft,ages:active.map(b=>Math.round(b.age))};}
 pause(value:boolean):void{this.paused=value;}
 clear():void{for(const b of this.slots)b.active=false;this.power=undefined;this.powerLeft=0;this.front.clear().setVisible(false);this.rear.clear().setVisible(false);}
 destroy():void{if(this.disposed)return;this.disposed=true;this.front.destroy();this.rear.destroy();}
}

