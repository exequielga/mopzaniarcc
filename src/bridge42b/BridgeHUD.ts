import {button,screen,ui} from '../ui';
import type Phaser from 'phaser';
import type {ScoreSystem} from '../gameplay/ScoreSystem';
import {CATEGORIES} from '../gameplay/types';
import type {GameplayConfig} from '../gameplay/types';
import {bridgeUrl} from './assets';
import './bridge.css';
import {objectDefinition} from '../education/ObjectCatalog';
import {pausePanel} from '../education/PausePanel';

export class BridgeHUD {
 private multiplier=1;
 constructor(private readonly scene:Phaser.Scene,pause:()=>void,missionName='Un puente para Chile',message='¡Atrapa los requisitos!'){
  screen(`<header class="bridge-hud"><div class="hud-score"><span>PUNTOS</span><b>00000</b><small class="sr-only"></small></div><div class="hud-clock" aria-label="Tiempo restante"><b>01:00</b></div><div class="requirement-hud" aria-label="Requisitos para participar en obras públicas">${CATEGORIES.map(k=>`<div aria-label="${objectDefinition(k).childName}"><img src="${bridgeUrl(k)}" alt="${objectDefinition(k).childName}"><b>0 / 3</b><span class="requirement-name">${objectDefinition(k).childName}</span><i></i></div>`).join('')}</div><button id="pause-preview" aria-label="Pausar partida"><img src="${bridgeUrl('pause')}" alt=""></button></header><div class="hud-combo" hidden><b>×1</b></div><div class="hud-goal sr-only"><b></b></div><div id="countdown" class="bridge-countdown" role="status"><h2>${missionName}</h2><p>${message}</p><small>← → / A D · Ratón o arrastre</small></div><div class="touch-controls" ${navigator.maxTouchPoints?'':'hidden'}><button id="touch-left" aria-label="Mover a la izquierda">←</button><button id="touch-right" aria-label="Mover a la derecha">→</button></div><div id="game-overlay"></div>`,'game');
  ui.classList.add('bridge42-playing');
  button('pause-preview',pause);
 }
 countdown(value:string):void{const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<b class="sr-only">${value}</b><img src="${bridgeUrl(value==='3'?'count3':value==='2'?'count2':value==='1'?'count1':'vamos')}" alt="${value}">`;}
 start():void{const node=ui.querySelector('#countdown');this.scene.time.delayedCall(550,()=>node?.remove());}
 update(score:ScoreSystem,remaining:number,config:GameplayConfig):void{
  ui.dataset.score=String(score.score);ui.querySelector('.hud-score b')!.textContent=String(score.score).padStart(5,'0');
  const seconds=Math.ceil(remaining/1000);ui.querySelector('.hud-clock b')!.textContent=`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
  ui.querySelector('.hud-clock')!.classList.toggle('urgent',seconds<=10);
  CATEGORIES.forEach((k,i)=>{const n=ui.querySelectorAll('.requirement-hud > div')[i]!;n.querySelector('b')!.textContent=`${score.requirements[k]} / ${config.targets[k]}`;n.classList.toggle('complete',score.requirements[k]>=config.targets[k]);});
  const combo=ui.querySelector<HTMLElement>('.hud-combo')!;
  if(this.multiplier!==score.multiplier){this.multiplier=score.multiplier;combo.hidden=score.multiplier<2;combo.querySelector('b')!.textContent=`¡COMBO ×${score.multiplier}!`;combo.style.animation='none';void combo.offsetWidth;combo.style.animation='';}
 }
 paused(resume:()=>void,home:()=>void,_volume:(music:number,effects:number)=>void):void{pausePanel(ui,this.scene,resume,home);}
 clearOverlay():void{ui.querySelector('#game-overlay')!.innerHTML='';}
}
