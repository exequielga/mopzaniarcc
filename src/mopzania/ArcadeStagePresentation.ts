import {benefits} from '../education/WorkBenefits';
import {ARCADE_STAGES} from './ArcadeConfig';
import type {ArcadeSession} from './ArcadeSession';
import {workMedal,bindMedalImages} from '../passport/ArcadePassport';
import {helmetGlyph} from './ArcadeHUD';
import {ART} from '../art';
import {preferences} from '../settings';
import './stage-transition.css';

export const ARCADE_TRANSITION_MS=7500;
/** A view of an already consolidated stage. Owns no score or advance authority. */
export class ArcadeStagePresentation {
 private reading=false;
 private elapsed=0;private readonly root:HTMLElement;private readonly score:HTMLElement;
 private readonly previous:number;private readonly total:number;
 constructor(private readonly host:HTMLElement,run:ArcadeSession,leave:()=>void){
  const stage=ARCADE_STAGES[run.stage]!,next=ARCADE_STAGES[run.stage+1];this.total=run.total;this.previous=run.total-run.stageScore;
  this.root=document.createElement('section');this.root.className='arcade-stage-transition stage06b';this.root.setAttribute('role','status');this.root.dataset.stage=String(run.stage);this.root.dataset.total=String(run.total);
  const thumbnail=next?ART.find(a=>a.key===(next.missionId==='MISSION_ROAD'?'road44-thumbnail':next.missionId==='MISSION_WATER'?'water45-thumbnail':'airport43-thumbnail')):undefined;
  this.root.innerHTML=`<div class="stage06b-rays" aria-hidden="true"></div><header class="stage06b-reward">${workMedal(stage.missionId,true)}<div><span>ETAPA ${run.stage+1} / 4 · OBRA INAUGURADA</span><h2>¡${stage.title.toUpperCase()}<em>COMPLETADO!</em></h2></div><div class="stage06b-bank"><small>PUNTAJE ACUMULADO</small><strong>${this.previous.toLocaleString('es-CL')}</strong></div></header><ol class="stage06b-route" aria-label="Avance del desafío">${ARCADE_STAGES.map((s,i)=>`<li class="${i<=run.stage?'complete':''}" aria-current="${i===run.stage?'step':'false'}"><b>${i<=run.stage?'✓':i+1}</b><span>${s.title}</span></li>`).join('')}</ol><aside class="stage06b-next">${next&&thumbnail?`<span>SIGUIENTE DESAFÍO</span><img src="${import.meta.env.BASE_URL+thumbnail.path}" alt="Vista de ${next.title}"><h3>${next.title}</h3><div class="stage06b-new-lives">${helmetGlyph.repeat(3)}<b>3 VIDAS NUEVAS</b></div>`:'<span>¡LAS CUATRO OBRAS ESTÁN LISTAS!</span><h3>GRAN VICTORIA<br>MOPZANIA</h3><p>¡Tu reconocimiento te espera!</p>'}</aside><button class="secondary-arcade stage06b-exit" aria-label="Salir del desafío"><span class="stage06b-exit-wide" aria-hidden="true">SALIR DEL DESAFÍO</span><span class="stage06b-exit-short" aria-hidden="true">SALIR</span></button><div class="stage06b-wipe" aria-hidden="true"></div>`;
  this.score=this.root.querySelector('.stage06b-bank strong')!;this.root.querySelector('button')!.addEventListener('click',leave);
  const lesson=document.createElement('button');
  lesson.type='button';lesson.className='stage-lesson';
  lesson.innerHTML='<strong>Hormigón · ¿A quién ayuda?</strong><span></span><b>Leer sin prisa</b>';
  lesson.querySelector('span')!.textContent=benefits[stage.missionId==='MISSION_BRIDGE'?'bridge':
   stage.missionId==='MISSION_ROAD'?'road':stage.missionId==='MISSION_WATER'?'water':'airport'];
  lesson.addEventListener('click',()=>{
   if(this.elapsed>=ARCADE_TRANSITION_MS-500)return;
   this.reading=!this.reading;
   lesson.querySelector('b')!.textContent=this.reading?'Continuar ▶':'Leer sin prisa';
   if(!this.reading)this.elapsed=ARCADE_TRANSITION_MS-500;
  });
  this.root.append(lesson);
  host.classList.add('arcade-transition-active');host.querySelector('#game-overlay')!.replaceChildren(this.root);bindMedalImages(this.root);
 }
 update(delta:number):boolean{
  if(!this.reading)this.elapsed+=Math.max(0,Math.min(100,delta));const p=preferences.reducedMotion?1:Math.min(1,this.elapsed/1100);
  this.score.textContent=Math.round(this.previous+(this.total-this.previous)*(1-(1-p)**3)).toLocaleString('es-CL');
  if(this.elapsed>=ARCADE_TRANSITION_MS-500)this.root.classList.add('stage06b-leaving');
  return this.elapsed>=ARCADE_TRANSITION_MS;
 }
 diagnostics(){return{elapsed:this.elapsed,total:this.total,previous:this.previous,displayedScore:this.score.textContent,leaving:this.root.classList.contains('stage06b-leaving')};}
 setPaused(value:boolean):void{this.root.classList.toggle('stage06b-paused',value);}
 destroy():void{this.root.getAnimations({subtree:true}).forEach(a=>a.cancel());this.root.remove();this.host.classList.remove('arcade-transition-active');}
}
