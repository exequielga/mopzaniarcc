import {gamePointInUI} from '../platform/ResponsiveLayoutManager';
import {controlHint} from '../input/InputManager';
import './victory.css';
import './round-summary.css';
import { CATEGORIES } from '../gameplay/types';
import type { RoundResult } from '../missions/MissionFlow';
import type { MissionConfig } from '../missions/MissionSystem';
import { BRIDGE_MISSION } from '../missions/MissionSystem';
import { button,spriteIcon,ui } from '../ui';
import { readRecord,storeRecord } from './GameHUD';
import { preferences } from '../settings';
import {roadCopy} from '../road44/presentation';
import {waterCopy} from '../water45/presentation';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{progression}from'../progression/ProgressionSystem';
import{resultRecognitions}from'../progression/RecognitionSystem';
import{objectDefinition}from'../education/ObjectCatalog';

export const RECOGNITIONS=['Explorador de Obras','Experto en Requisitos','Maestro de la Recolección','Guardián de las Obras de Chile'] as const;
export function recognition(result:RoundResult):number{return !result.complete?0:result.score>=10000&&result.maxCombo>=15?3:result.score>=6000?2:1;}
export function missionIntro(mission:MissionConfig):void{
  const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<span>TU MISIÓN</span><h2>${mission.name}</h2><p>${mission.description}</p><div>${[0,1,2,3].map(i=>spriteIcon(i)).join('')}</div><small>${mission.targets.profesionales} de cada categoría · 60 segundos</small>`;
}
export function missionCountdown(value:string):void{
  const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<b>${value}</b><span>¡ATRAPA LOS REQUISITOS!</span><small>${controlHint()}</small>`;
}
export function planning(progress:number,missionName='Un puente para Chile'):void{
  let node=ui.querySelector<HTMLElement>('#mission-plan');
  if(!node){node=document.createElement('aside');node.id='mission-plan';node.className='mission-plan';ui.append(node);}
  const key=String(Math.round(progress*100));if(node.dataset.progress===key)return;node.dataset.progress=key;
  node.innerHTML=`${spriteIcon(3)}<span>PLANO DE LA MISIÓN<b>${missionName}</b><small>${Math.round(progress*100)}% de los requisitos reunidos</small></span><i style="--progress:${progress*100}%"></i>`;
}
export function flyRequirement(index:number,x:number,y:number,imageSrc?:string):void{
  const destination=ui.querySelectorAll<HTMLElement>('.requirement-hud > div')[index];if(!destination)return;
  destination.classList.remove('hud-pop');void destination.offsetWidth;destination.classList.add('hud-pop');
  if(preferences.reducedMotion)return;
  [x,y]=gamePointInUI(x,y);
  const node=document.createElement('div');node.className='requirement-flight';node.innerHTML=imageSrc?`<img src="${imageSrc}" alt="" width="70" height="70">`:spriteIcon(index);node.style.left=`${x}px`;node.style.top=`${y}px`;ui.append(node);
  const rect=destination.getBoundingClientRect(),root=ui.getBoundingClientRect(),scale=ui.classList.contains('compact-ui')?1:root.width/1920;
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
  ui.querySelector('#post-home')?.remove();ui.querySelector('#mission-banner')?.remove();ui.querySelector('.result-world-title')?.remove();
  const mission=options?.mission??BRIDGE_MISSION,prior=readRecord();
  const record=options?progression().recordFor(mission.id,options.difficulty):storeRecord(result.score);
  const won=result.complete&&options?.constructionAvailable!==false;
  const {primary:badge,guardian}=resultRecognitions(result,won,options?.unlocked??[]);
  const guardianNotice=guardian?'<p class="victory-guardian" role="status"><strong>¡NUEVO LOGRO!</strong> '+guardian.name+' · ¡Completaste las cuatro obras!</p>':'';
  const total=CATEGORIES.reduce((n,k)=>n+result.targets[k],0), collected=CATEGORIES.reduce((n,k)=>n+Math.min(result.requirements[k],result.targets[k]),0);
  const fresh=options?.newRecord??result.score>prior;
  const fmt=(n:number)=>n.toLocaleString('es-CL');
  const missing=total-collected;
  const requirements=CATEGORIES.map((k,i)=>{
    const target=result.targets[k],count=Math.min(result.requirements[k],target),left=target-count;
    const state=left===0?'✓ Listo':left===1?'Falta 1':`Faltan ${left}`;
    const label=objectDefinition(k).childName;
    return `<div class="${left?'pending':'complete'}" aria-label="${label}: ${count} de ${target}. ${state}">${spriteIcon(i)}<span>${label}<b>${count} / ${target} <em>${state}</em></b><i class="victory-meter" style="--fill:${target?count/target*100:100}%"></i></span></div>`;
  }).join('');
  ui.classList.add('showing-results');
  ui.querySelector('#game-overlay')!.innerHTML=`<section class="mission-results victory-panel ${won?'victory-won':'victory-try'}" role="dialog" aria-modal="true" aria-labelledby="victory-heading"><header class="victory-header"><span class="finish-eyebrow">${mission.name}</span><h2 id="victory-heading">${won?(mission.environment==='water'?waterCopy.resultTitle:mission.environment==='road'?roadCopy.resultTitle:mission.environment==='airport'?'¡MISIÓN COMPLETADA!':'¡LO LOGRASTE!'):result.complete?'¡EQUIPO PREPARADO!':'¡SIGUE INTENTÁNDOLO!'}</h2><p>${won?(mission.environment==='water'?waterCopy.resultMessage:mission.environment==='road'?roadCopy.resultMessage:mission.environment==='airport'?'¡Construiste un aeropuerto que conecta a Chile!':'¡Tu esfuerzo hizo posible una nueva obra!'):result.complete?'¡Reuniste todo lo necesario!':'¡Cada intento cuenta!'}</p>${guardianNotice}</header><div class="victory-medal-row"><div class="victory-medal-stage"><div class="result-award" role="img" aria-label="${badge.name}"></div></div><div class="victory-medal-copy"><span>${won?'MEDALLA CONSEGUIDA':'TU RECONOCIMIENTO'}</span><p class="award-name">${badge.name}</p><p>${won?badge.description:'En tu próxima partida, intenta superar tu récord.'}</p></div></div><div class="result-numbers"><div><b>${fmt(result.score)}</b><span>PUNTOS</span></div><div><b>${fmt(result.maxCombo)}</b><span>MEJOR RACHA</span></div><div class="${fresh?'victory-record':''}"><b>${fmt(record)}</b><span>${fresh?'¡NUEVO RÉCORD!':'TU RÉCORD'}</span></div></div><div class="victory-requirement-title"><strong>Requisitos reunidos</strong><span>${collected} / ${total}</span></div><div class="result-requirements">${requirements}</div><p class="result-message">${won&&mission.id===BRIDGE_MISSION.id?'¡Ahora las personas pueden cruzar el río!':won?(mission.environment==='water'?waterCopy.benefit:mission.environment==='road'?roadCopy.benefit:mission.environment==='airport'?'¡Ahora más personas podrán viajar y visitar a sus familias!':'¡Juntos construimos un Chile mejor!'):result.complete?'¡Excelente trabajo en equipo!':`${missing===1?'¡Te faltó un objeto!':`Te faltaron ${missing} objetos.`} Busca las categorías en amarillo.`}</p><div class="result-navigation"><button id="retry-round" class="arcade-button compact">¡JUGAR OTRA VEZ!</button><div class="result-actions">${options?'<button id="other-work" class="secondary-arcade">OTRA OBRA</button>':''}<button id="finish-home" class="secondary-arcade">VOLVER AL INICIO</button></div></div></section>`;
  const image=ui.querySelector<HTMLElement>('.result-award')!;
  image.style.backgroundImage=`url('${import.meta.env.BASE_URL}${badge.image??`assets/production/${badge.texture==='recognitions4'?'fase4/recognitions4':'fase3/recognitions'}.webp`}')`;
  image.style.backgroundSize=badge.image?'contain':`${badge.columns*100}% 200%`;
  image.style.backgroundPosition=badge.image?'center':`${badge.index%badge.columns/(badge.columns-1)*100}% ${Math.floor(badge.index/badge.columns)*100}%`;
  if(badge.image)image.style.backgroundRepeat='no-repeat';
  const panel=ui.querySelector<HTMLElement>('.mission-results')!;
  panel.addEventListener('keydown',event=>{
    if(event.key!=='Tab')return;
    const first=panel.querySelector<HTMLButtonElement>('#retry-round')!;
    const last=panel.querySelector<HTMLButtonElement>('#finish-home')!;
    if(event.shiftKey&&document.activeElement===first){event.preventDefault();last.focus();}
    else if(!event.shiftKey&&document.activeElement===last){event.preventDefault();first.focus();}
  });
  button('retry-round',retry);button('finish-home',home);if(options)button('other-work',options.other);
  ui.querySelector<HTMLButtonElement>('#retry-round')?.focus({preventScroll:true});
}

