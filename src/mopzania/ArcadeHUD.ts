import type Phaser from 'phaser';
import {BridgeHUD} from '../bridge42b/BridgeHUD';
import type {ScoreSystem} from '../gameplay/ScoreSystem';
import type {GameplayConfig} from '../gameplay/types';
import type {ArcadeSession} from './ArcadeSession';
import {ARCADE_STAGES} from './ArcadeConfig';
import {ui} from '../ui';
export const helmetGlyph='<svg viewBox="0 0 48 40" aria-hidden="true"><path d="M7 27C7 4 41 4 41 27L45 29V35H3V29Z" fill="currentColor" stroke="#12345a" stroke-width="3"/><path d="M19 8V22M29 8V22M8 27H40" fill="none" stroke="#fff0b5" stroke-width="3"/></svg>';
export class ArcadeHUD extends BridgeHUD {
 private lastLives=3;private noticeUntil=0;
 constructor(scene:Phaser.Scene,pause:()=>void,private readonly run:ArcadeSession,private readonly record:number){
  super(scene,pause,ARCADE_STAGES[run.stage]!.title,'Tres vidas. ¡Reúne todos los requisitos!');
  ui.classList.add('mopzania-playing');
  const strip=document.createElement('div');strip.className='mopzania-strip';
  strip.innerHTML=`<div class="arcade-stage-label"><strong>MODO MOPZANIA</strong><span>${ARCADE_STAGES[run.stage]!.title} · ETAPA ${run.stage+1} / 4</span></div><div class="arcade-lives" aria-label="3 vidas restantes">${[1,2,3].map(n=>`<span data-life="${n}" aria-label="Vida ${n} disponible">${helmetGlyph}<b>${n}</b></span>`).join('')}</div><div class="arcade-stage-score"><span>PUNTOS DE LA ETAPA</span><b>0</b></div>`;
  ui.querySelector('.bridge-hud')!.append(strip);
  const combo=document.createElement('div');combo.className='arcade-current-combo';combo.innerHTML='<span>COMBO</span><b>0 · ×1</b>';strip.insertBefore(combo,strip.querySelector('.arcade-stage-score'));
  const warning=document.createElement('p');warning.className='arcade-life-warning';warning.setAttribute('role','status');warning.setAttribute('aria-live','assertive');warning.hidden=true;ui.append(warning);
  ui.querySelector('.hud-score > span')!.textContent='PUNTAJE TOTAL';ui.querySelector('.hud-score small')!.classList.remove('sr-only');
 }
 override update(score:ScoreSystem,remaining:number,config:GameplayConfig):void{
  super.update(score,remaining,config);
  ui.querySelector('.hud-score b')!.textContent=String(this.run.total).padStart(5,'0');ui.querySelector('.hud-score small')!.textContent=`RÉCORD ${this.record}`;
  ui.querySelector('.arcade-stage-score b')!.textContent=String(score.score);const lives=ui.querySelector<HTMLElement>('.arcade-lives')!;
  ui.querySelector('.arcade-current-combo b')!.textContent=`${score.streak} · ×${score.multiplier}`;
  lives.setAttribute('aria-label',`${this.run.lives} vidas restantes`);
  for(const life of lives.querySelectorAll<HTMLElement>('[data-life]')){const lost=Number(life.dataset.life)>this.run.lives;life.classList.toggle('lost',lost);life.setAttribute('aria-label',`Vida ${life.dataset.life} ${lost?'perdida':'disponible'}`);}
  const warning=ui.querySelector<HTMLElement>('.arcade-life-warning')!;
  if(this.run.lives<this.lastLives){this.noticeUntil=performance.now()+1800;warning.textContent=this.run.lives===1?'¡CUIDADO! ¡ÚLTIMA VIDA!':`${this.run.lives} VIDAS · ¡ESQUIVA LOS OBJETOS INCORRECTOS!`;this.lastLives=this.run.lives;}
  warning.hidden=this.run.lives!==1&&performance.now()>this.noticeUntil;
 }
}
