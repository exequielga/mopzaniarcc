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
  constructor(private readonly scene: Phaser.Scene, pause: ()=>void){
    screen(`${hud()}${controls()}<div class="game-brand"><b>MOPZANIA</b><span>REGISTRO DE CONTRATISTAS Y CONSULTORES<small>MINISTERIO DE OBRAS PÚBLICAS</small></span></div><div class="touch-controls"><button id="touch-left" class="icon-button" aria-label="Mover a la izquierda">←</button><button id="touch-right" class="icon-button" aria-label="Mover a la derecha">→</button></div><div id="countdown" class="countdown"><b>3</b><span>¡ATRAPA LOS REQUISITOS!</span><small>← → / A D · Ratón o arrastre</small><div>${[0,1,2,3].map(i=>spriteIcon(i)).join('')}</div></div><div id="game-overlay"></div>`, 'game');
    ui.querySelector('#pause-preview')?.setAttribute('aria-label','Pausar partida');
    ui.querySelector('.requirement-hud')?.setAttribute('aria-label','Requisitos del Registro · simulación educativa');
    button('pause-preview',pause);bindControls(scene);
    ui.querySelector('.hud-score small')!.textContent=`RÉCORD ${readRecord()}`;
  }
  countdown(value: string): void {const node=ui.querySelector('#countdown b');if(node)node.textContent=value;}
  start(): void {ui.querySelector('#countdown')?.remove();}
  update(score: ScoreSystem, remaining: number, config: GameplayConfig): void {
    const scoreValue=ui.querySelector<HTMLElement>('.hud-score b')!;
    scoreValue.textContent=String(score.score).padStart(5,'0');
    if(score.score!==this.previousScore){scoreValue.classList.remove('hud-pop');void scoreValue.offsetWidth;scoreValue.classList.add('hud-pop');this.previousScore=score.score;}
    ui.dataset.score=String(score.score);
    ui.querySelector('.hud-combo b')!.textContent=`×${score.multiplier}`;
    const seconds=Math.ceil(remaining/1000);
    ui.querySelector('.hud-clock b')!.textContent=`${Math.floor(seconds/60).toString().padStart(2,'0')}:${(seconds%60).toString().padStart(2,'0')}`;
    ui.querySelector('.hud-clock')?.classList.toggle('urgent',seconds<=10);
    ui.querySelector('.hud-goal b')!.textContent=score.complete?'¡EQUIPO COMPLETO!':'¡REÚNE LOS 4 REQUISITOS!';
    CATEGORIES.forEach((key,i)=>{
      const element=ui.querySelectorAll('.requirement-hud > div')[i]!;
      element.querySelector('b')!.textContent=`${score.requirements[key]} / ${config.targets[key]}`;
      (element.querySelector('i') as HTMLElement).style.setProperty('--progress',`${score.requirements[key]/config.targets[key]*100}%`);
      element.classList.toggle('complete',score.requirements[key]>=config.targets[key]);
    });
  }
  paused(resume: ()=>void, home: ()=>void, _volume: (music:number,effects:number)=>void): void {pausePanel(ui,this.scene,resume,home);}
  clearOverlay(): void {ui.querySelector('#game-overlay')!.innerHTML='';}
  finished(score: ScoreSystem,retry: ()=>void,home: ()=>void): void {
    const prior=readRecord(),record=storeRecord(score.score);
    ui.querySelector('#game-overlay')!.innerHTML=`<section class="round-panel finish-panel" role="dialog" aria-modal="true" aria-label="Ronda finalizada"><span class="finish-eyebrow">¡BUEN TRABAJO!</span><h2>${score.complete?'¡UN GRAN EQUIPO!':'¡CADA ACIERTO CUENTA!'}</h2><div class="final-score">${score.score}<small>PUNTOS</small></div><p>${score.score>prior?'¡NUEVO RÉCORD!':`RÉCORD: ${record}`} · ${score.catches} requisitos atrapados</p><p class="round-message">${score.complete?'Requisitos reunidos en esta simulación.':'Sigue practicando: ¡tu próxima gran misión te espera!'}</p><p class="institutional-note">El Registro comprueba antecedentes para participar. La inscripción no adjudica contratos. Requisitos simplificados para aprender jugando.</p><button id="retry-round" class="arcade-button compact">¡JUGAR OTRA VEZ!</button><button id="finish-home" class="secondary-arcade">VOLVER AL INICIO</button></section>`;
    button('retry-round',retry);button('finish-home',home);ui.querySelector<HTMLButtonElement>('#retry-round')?.focus();
  }
}
