import { CATEGORIES } from '../gameplay/types';
import type { RoundResult } from '../missions/MissionFlow';
import type { MissionConfig } from '../missions/MissionSystem';
import { BRIDGE_MISSION } from '../missions/MissionSystem';
import { button,spriteIcon,ui } from '../ui';
import { readRecord,storeRecord } from './GameHUD';
import { preferences } from '../settings';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{progression}from'../progression/ProgressionSystem';
import{bestRecognition}from'../progression/RecognitionSystem';
import{objectDefinition}from'../education/ObjectCatalog';

export const RECOGNITIONS=['Explorador de Obras','Experto en Requisitos','Maestro de la Recolección','Guardián de las Obras de Chile'] as const;
export function recognition(result:RoundResult):number{return !result.complete?0:result.score>=10000&&result.maxCombo>=15?3:result.score>=6000?2:1;}
export function missionIntro(mission:MissionConfig):void{
  const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<span>TU MISIÓN</span><h2>${mission.name}</h2><p>${mission.description}</p><div>${[0,1,2,3].map(i=>spriteIcon(i)).join('')}</div><small>${mission.targets.profesionales} de cada categoría · 60 segundos</small>`;
}
export function missionCountdown(value:string):void{
  const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<b>${value}</b><span>¡ATRAPA LOS REQUISITOS!</span><small>← → / A D · Ratón o arrastre</small>`;
}
export function planning(progress:number,missionName='Un puente para Chile'):void{
  let node=ui.querySelector<HTMLElement>('#mission-plan');
  if(!node){node=document.createElement('aside');node.id='mission-plan';node.className='mission-plan';ui.append(node);}
  const key=String(Math.round(progress*100));if(node.dataset.progress===key)return;node.dataset.progress=key;
  node.innerHTML=`${spriteIcon(3)}<span>PLANO DE LA MISIÓN<b>${missionName}</b><small>${Math.round(progress*100)}% del expediente preparado</small></span><i style="--progress:${progress*100}%"></i>`;
}
export function flyRequirement(index:number,x:number,y:number,imageSrc?:string):void{
  const destination=ui.querySelectorAll<HTMLElement>('.requirement-hud > div')[index];if(!destination)return;
  destination.classList.remove('hud-pop');void destination.offsetWidth;destination.classList.add('hud-pop');
  if(preferences.reducedMotion)return;
  const node=document.createElement('div');node.className='requirement-flight';node.innerHTML=imageSrc?`<img src="${imageSrc}" alt="" width="70" height="70">`:spriteIcon(index);node.style.left=`${x}px`;node.style.top=`${y}px`;ui.append(node);
  const rect=destination.getBoundingClientRect(),root=ui.getBoundingClientRect(),scale=root.width/1920;
  const animation=node.animate([{transform:'translate(-50%,-50%) scale(1)',opacity:1},{transform:`translate(${(rect.x-root.x+rect.width/2)/scale-x}px,${(rect.y-root.y+rect.height/2)/scale-y}px) scale(.5)`,opacity:0}],{duration:520,easing:'cubic-bezier(.2,.7,.3,1)'});
  animation.onfinish=()=>node.remove();
}
export function phaseBanner(title:string,message:string,badge='MISIÓN PUENTE'):void{
  ui.querySelector('#countdown')?.remove();ui.querySelector('#mission-plan')?.remove();
  let banner=ui.querySelector<HTMLElement>('#mission-banner');if(!banner){banner=document.createElement('section');banner.id='mission-banner';banner.className='mission-banner';banner.setAttribute('aria-live','polite');ui.append(banner);}
  const key=title+message+badge;if(banner.dataset.message===key)return;banner.dataset.message=key;
  banner.innerHTML=`<span>${badge}</span><h2>${title}</h2><p>${message}</p>`;
}
export function results(result:RoundResult,retry:()=>void,home:()=>void,options?:{mission:MissionConfig;difficulty:DifficultyId;other:()=>void;newRecord:boolean;unlocked:string[];constructionAvailable?:boolean}):void{
  ui.querySelector('#post-home')?.remove();
  ui.querySelector('#mission-banner')?.remove();
  const mission=options?.mission??BRIDGE_MISSION,prior=readRecord(),record=options?progression().recordFor(mission.id,options.difficulty):storeRecord(result.score),award=recognition(result);
  const requirements=CATEGORIES.map((k,i)=>`<div class="${result.requirements[k]>=result.targets[k]?'complete':''}">${spriteIcon(i)}<span>${objectDefinition(k).childName}<b>${result.requirements[k]} / ${result.targets[k]}${result.requirements[k]<result.targets[k]?` · faltan ${result.targets[k]-result.requirements[k]}`:' · ¡listo!'}</b></span></div>`).join('');
  ui.querySelector('#game-overlay')!.innerHTML=`<section class="mission-results" role="dialog" aria-modal="true" aria-label="Ronda finalizada"><span class="finish-eyebrow">${result.complete?'¡DOS ORILLAS CONECTADAS!':'¡CADA ACIERTO CUENTA!'}</span><h2>${BRIDGE_MISSION.name}</h2><div class="result-award award-${award}" aria-hidden="true"></div><p class="award-name">${RECOGNITIONS[award]}</p><small class="symbolic-note">Reconocimiento simbólico del juego · no es una certificación</small><div class="result-numbers"><div><b>${result.score}</b><span>PUNTOS</span></div><div><b>${result.maxCombo}</b><span>COMBO MÁXIMO</span></div><div><b>${record}</b><span>${result.score>prior?'¡NUEVO RÉCORD!':'RÉCORD'}</span></div></div><div class="result-requirements">${requirements}</div><p class="result-message">${result.complete?'¡Gran trabajo en equipo! El puente ya conecta dos orillas.':'¡Vamos por los requisitos que faltan! Tu próxima misión te espera.'}</p><p class="institutional-note">${BRIDGE_MISSION.educationalMessage}</p><button id="retry-round" class="arcade-button compact">¡JUGAR OTRA VEZ!</button><button id="finish-home" class="secondary-arcade">VOLVER AL INICIO</button></section>`;
  button('retry-round',retry);button('finish-home',home);ui.querySelector<HTMLButtonElement>('#retry-round')?.focus();
  if(options){
    const badge=bestRecognition(result,progression().progress.completed),image=ui.querySelector<HTMLElement>('.result-award')!;
    image.className='result-award';image.style.backgroundImage=`url('${import.meta.env.BASE_URL}assets/production/${badge.texture==='recognitions4'?'fase4/recognitions4':'fase3/recognitions'}.webp')`;image.style.backgroundSize=`${badge.columns*100}% 200%`;image.style.backgroundPosition=`${badge.index%badge.columns/(badge.columns-1)*100}% ${Math.floor(badge.index/badge.columns)*100}%`;
    ui.querySelector('.award-name')!.textContent=badge.name;image.setAttribute('aria-label',badge.description);
    ui.classList.add('showing-results');ui.querySelector('.mission-results h2')!.textContent=mission.name;
    ui.querySelector('.finish-eyebrow')!.textContent=result.complete?'¡OBRA COMPLETADA!':'¡CADA ACIERTO CUENTA!';
    ui.querySelector('.result-message')!.textContent=result.complete?'¡Gran trabajo! Juntos construimos oportunidades.':'¡Vamos por los requisitos que faltan!';
    ui.querySelector('.institutional-note')!.textContent=mission.educationalMessage;
    const scoreLabel=ui.querySelectorAll('.result-numbers span')[2];if(scoreLabel)scoreLabel.textContent=options.newRecord?'¡NUEVO RÉCORD!':'RÉCORD DE LA OBRA';
    const actions=document.createElement('div');actions.className='result-actions';const other=document.createElement('button');other.id='other-work';other.className='secondary-arcade';other.textContent='OTRA OBRA';other.addEventListener('click',options.other);actions.append(other,ui.querySelector('#finish-home')!);ui.querySelector('.mission-results')!.append(actions);
    const title=document.createElement('h2');title.className='result-world-title';title.textContent=result.complete?'¡LO CONSTRUIMOS JUNTOS!':'¡VAMOS POR LA PRÓXIMA OBRA!';ui.append(title);
    if(options.constructionAvailable===false){
      if(result.complete){ui.querySelector('.finish-eyebrow')!.textContent='¡REQUISITOS COMPLETOS!';ui.querySelector('.result-message')!.textContent='¡Preparaste la empresa! La construcción del puente sigue en preparación.';title.textContent='¡BUEN TRABAJO EN EQUIPO!';}
      else title.textContent='¡SIGAMOS REUNIENDO REQUISITOS!';
    }
  }
}
