import {HudValues} from '../components/HudValues';
import {controlHint} from '../input/InputManager';
import { hud } from './Hud';
import { bindControls, button, controls, screen, spriteIcon, ui } from '../ui';
import type Phaser from 'phaser';
import type { ScoreSystem } from '../gameplay/ScoreSystem';
import { CATEGORIES } from '../gameplay/types';
import type { GameplayConfig } from '../gameplay/types';
import{progression}from'../progression/ProgressionSystem';
import{pausePanel}from'../education/PausePanel';

export function readRecord(): number {
  return progression().progress.record;
}
export function storeRecord(score: number): number {
  const record=Math.max(readRecord(),score);try{localStorage.setItem('mopzania.record.v1',String(record));}catch{/* Storage is optional. */}return record;
}
export class GameHUD {
  private previousScore=0;
  private readonly values: HudValues<typeof CATEGORIES[number]>;
 private lastCombo?: number;
  private lastGoal?: boolean;
  constructor(private readonly scene: Phaser.Scene, pause: ()=>void){
    screen(`${hud()}${controls()}<div class="game-brand"><b>MOPZANIA</b><span>REGISTRO DE CONTRATISTAS Y CONSULTORES<small>MINISTERIO DE OBRAS PÚBLICAS</small></span></div><div id="countdown" class="countdown"><b>3</b><span>¡ATRAPA LOS REQUISITOS!</span><small>${controlHint()}</small><div>${[0,1,2,3].map(i=>spriteIcon(i)).join('')}</div></div><div id="game-overlay"></div>`, 'game');
    ui.querySelector('#pause-preview')?.setAttribute('aria-label','Pausar partida');
    ui.querySelector('.requirement-hud')?.setAttribute('aria-label','Requisitos para participar en obras públicas');
    this.values = new HudValues(ui, CATEGORIES, true);
  button('pause-preview',pause);bindControls(scene);
    ui.querySelector('.hud-score small')!.textContent=`RÉCORD ${readRecord()}`;
  }
  countdown(value: string): void {const node=ui.querySelector('#countdown b');if(node)node.textContent=value;}
  start(): void {ui.querySelector('#countdown')?.remove();}
  update(score: ScoreSystem, remaining: number, config: GameplayConfig): void {
    this.values.update(score.score, score.score, remaining, score.requirements, config.targets);
    if (score.score !== this.previousScore) {
      const points = ui.querySelector<HTMLElement>('.hud-score b')!;
      points.classList.remove('hud-pop');
      void points.offsetWidth;
      points.classList.add('hud-pop');
      this.previousScore = score.score;
    }
    if (this.lastCombo !== score.multiplier) {
      this.lastCombo = score.multiplier;
      ui.querySelector('.hud-combo b')!.textContent = `×${score.multiplier}`;
    }
    if (this.lastGoal !== score.complete) {
      this.lastGoal = score.complete;
      ui.querySelector('.hud-goal b')!.textContent = score.complete ? '¡EQUIPO COMPLETO!' : '¡REÚNE LOS 4 REQUISITOS!';
    }
  }
  paused(resume: ()=>void, home: ()=>void, _volume: (music:number,effects:number)=>void): void {pausePanel(ui,this.scene,resume,home);}
  clearOverlay(): void {ui.querySelector('#game-overlay')!.innerHTML='';}
  finished(score: ScoreSystem,retry: ()=>void,home: ()=>void): void {
    const prior=readRecord(),record=storeRecord(score.score);
    ui.querySelector('#game-overlay')!.innerHTML=`<section class="round-panel finish-panel" role="dialog" aria-modal="true" aria-label="Ronda finalizada"><span class="finish-eyebrow">¡BUEN TRABAJO!</span><h2>${score.complete?'¡UN GRAN EQUIPO!':'¡CADA ACIERTO CUENTA!'}</h2><div class="final-score">${score.score}<small>PUNTOS</small></div><p>${score.score>prior?'¡NUEVO RÉCORD!':`RÉCORD: ${record}`} · ${score.catches} requisitos atrapados</p><p class="round-message">${score.complete?'¡Reuniste todos los requisitos!':'Sigue practicando: ¡tu próxima gran misión te espera!'}</p><p class="institutional-note">El Registro ayuda a comprobar que las empresas estén preparadas para participar en obras públicas.</p><button id="retry-round" class="arcade-button compact">¡JUGAR OTRA VEZ!</button><button id="finish-home" class="secondary-arcade">VOLVER AL INICIO</button></section>`;
    button('retry-round',retry);button('finish-home',home);ui.querySelector<HTMLButtonElement>('#retry-round')?.focus();
  }
}

