import {HudValues} from '../components/HudValues';
import {controlHint} from '../input/InputManager';
import {button,screen,ui} from '../ui';
import type Phaser from 'phaser';
import type {ScoreSystem} from '../gameplay/ScoreSystem';
import {CATEGORIES} from '../gameplay/types';
import type {GameplayConfig} from '../gameplay/types';
import {bridgeUrl} from './assets';
import './bridge.css';
import './mission-hud.css';
import {objectDefinition} from '../education/ObjectCatalog';
import {pausePanel} from '../education/PausePanel';

export class BridgeHUD {
 private multiplier=1;
 private readonly values: HudValues<typeof CATEGORIES[number]>;
 protected displayScore(score: ScoreSystem): number { return score.score; }
  constructor(private readonly scene:Phaser.Scene,pause:()=>void,missionName='Un puente para Chile',message='¡Atrapa los requisitos!'){
  screen(`<header class="bridge-hud work-hud"><div class="hud-score"><span>PUNTOS</span><b>00000</b><small class="work-record"></small></div><div class="hud-clock" aria-label="Tiempo restante"><svg viewBox="0 0 32 32" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><circle cx="16" cy="17" r="12"/><path d="M16 10v8l5 3M12 2h8"/></svg><b>01:00</b></div><div class="requirement-hud" aria-label="Requisitos para participar en obras públicas">${CATEGORIES.map(k=>`<div aria-label="${objectDefinition(k).childName}"><img src="${bridgeUrl(k)}" alt="${objectDefinition(k).childName}"><b>0 / 3</b><span class="requirement-name">${objectDefinition(k).childName}</span><i></i></div>`).join('')}</div><button id="pause-preview" aria-label="Pausar partida"><img src="${bridgeUrl('pause')}" alt=""></button></header><div class="hud-combo" hidden><b>×1</b></div><div class="hud-goal sr-only"><b></b></div><div id="countdown" class="bridge-countdown" role="status"><h2>${missionName}</h2><p>${message}</p><small>${controlHint()}</small></div><div id="game-overlay"></div>`,'game');
  ui.classList.add('bridge42-playing');
  this.values = new HudValues(ui, CATEGORIES, true);
  button('pause-preview',pause);
 }
 countdown(value:string):void{const node=ui.querySelector('#countdown');if(node)node.innerHTML=`<b class="sr-only">${value}</b><img src="${bridgeUrl(value==='3'?'count3':value==='2'?'count2':value==='1'?'count1':'vamos')}" alt="${value}">`;}
 start():void{const node=ui.querySelector('#countdown');this.scene.time.delayedCall(550,()=>node?.remove());}
 update(score:ScoreSystem,remaining:number,config:GameplayConfig):void{
  this.values.update(score.score, this.displayScore(score), remaining, score.requirements, config.targets);
  if (this.multiplier === score.multiplier) return;
  this.multiplier = score.multiplier;
  const combo = ui.querySelector<HTMLElement>('.hud-combo')!;
  combo.hidden = score.multiplier < 2;
  combo.querySelector('b')!.textContent = `¡COMBO ×${score.multiplier}!`;
  combo.style.animation = 'none';
  void combo.offsetWidth;
  combo.style.animation = '';
 }
 paused(resume:()=>void,home:()=>void,_volume:(music:number,effects:number)=>void):void{pausePanel(ui,this.scene,resume,home);}
 clearOverlay():void{ui.querySelector('#game-overlay')!.innerHTML='';}
}


