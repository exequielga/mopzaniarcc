import type { WholeSceneCinema } from '../bridge42b/WholeSceneCinema';
import { ui } from '../ui';
import './interactive.css';

export interface ConstructionStep {readonly title:string;readonly message:string;readonly action:string;readonly limit:number;readonly beforeStage?:number;readonly afterComplete?:boolean}
const bridgeSteps:readonly ConstructionStep[] = [
 {title:'¡Preparemos el terreno!',message:'Una base fuerte sostiene todo el puente.',action:'¡A trabajar!',limit:2,beforeStage:1},
 {title:'¡Unamos las dos orillas!',message:'Ahora construimos el camino sobre el río.',action:'¡Construir el puente!',limit:7,beforeStage:3},
 {title:'¡El puente está listo!',message:'Ahora las personas podrán cruzar el río.',action:'¡Inaugurar!',limit:7,afterComplete:true},
] as const;

/** Gates only the existing verified whole-scene film. No new bridge pieces. */
export class InteractiveConstruction {
 private step=0;
 private waiting=false;
 private elapsed=0;
 private paused=false;
 private disposed=false;
 private panel:HTMLElement|undefined;
 done=false;
 constructor(private readonly cinema:WholeSceneCinema,private readonly cue:()=>void,private readonly steps:readonly ConstructionStep[]=bridgeSteps){cinema.allowedStage=0;}
 update(delta:number):void {
  if(this.disposed||this.paused||this.done)return;
  if(!this.waiting){
   const next=this.cinema.nextStage;
   const step=this.steps[this.step];
   if(step&&((step.beforeStage!==undefined&&next===step.beforeStage)||(step.afterComplete&&this.cinema.complete)))this.show();
   return;
  }
  this.elapsed+=Math.max(0,delta);
  const progress=this.panel?.querySelector<HTMLElement>('.build-auto-fill');
  if(progress)progress.style.width=`${Math.max(0,100-this.elapsed/120)}%`;
  if(this.elapsed>=12000)this.advance();
 }
 private show():void {
  const step=this.steps[this.step];if(!step)return;
  this.waiting=true;this.elapsed=0;
  const panel=document.createElement('section');panel.className='interactive-build';panel.setAttribute('aria-label',step.title);
  panel.innerHTML=`<div class="build-step">${this.steps.map((_,i)=>`<span class="${i<this.step?'finished':i===this.step?'current':''}">${i<this.step?'✓':i+1}</span>`).join('')}<b>PASO ${this.step+1} DE ${this.steps.length}</b></div><h2>${step.title}</h2><p>${step.message}</p><button type="button">${step.action}<span aria-hidden="true"> ›</span></button><div class="build-auto"><i class="build-auto-fill"></i></div><small>También avanzamos automáticamente si esperas.</small>`;
  panel.querySelector('button')!.addEventListener('click',()=>this.advance());
  this.panel=panel;ui.append(panel);ui.classList.add('interactive-build-wait');
  panel.querySelector('button')!.focus({preventScroll:true});
 }
 private advance():void {
  if(this.disposed||this.paused||!this.waiting)return;
  const step=this.steps[this.step];if(!step)return;
  this.waiting=false;this.removePanel();this.cinema.allowedStage=step.limit;this.cue();this.step++;
  if(this.step===this.steps.length)this.done=true;
 }
 setPaused(value:boolean):void {
  this.paused=value;if(this.panel){this.panel.hidden=value;ui.classList.toggle('interactive-build-wait',!value);if(!value)this.panel.querySelector('button')?.focus({preventScroll:true});}
 }
 private removePanel():void{this.panel?.remove();this.panel=undefined;ui.classList.remove('interactive-build-wait');}
 destroy():void{this.disposed=true;this.removePanel();}
}
