import {loadingPanel} from '../loading/LoadingPanel';
import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from 'phaser';
import {ART} from '../art';
import {cinemaManifest} from '../bridge42b/CinemaAssets';
import {MissionSystem} from '../missions/MissionSystem';
import {progression} from '../progression/ProgressionSystem';
import {DIFFICULTIES} from '../gameplay/DifficultySystem';
import type {DifficultyId} from '../gameplay/DifficultySystem';
import {buttonSound} from '../settings';
import {bindControls,brand,button,controls,screen,ui} from '../ui';
import './mission-selection.css';
import {menuUrl} from '../menu/assets';
import {queueSelectorMusic} from './Preload';
import {MenuAudio} from '../menu/MenuAudio';
import {passportGlyph} from '../passport/PassportView';
import {openArcadePassport,workMedal,bindMedalImages} from '../passport/ArcadePassport';
const copy={bridge:{title:'Puente',text:'Conecta las dos orillas.'},road:{title:'Carretera',text:'Abre nuevos caminos.'},water:{title:'Agua Potable Rural',text:'Lleva agua a las familias.'},airport:{title:'Aeropuerto',text:'Conecta nuevos destinos.'}};
const levels:Record<DifficultyId,string>={explorador:'Más tranquilo',constructor:'El desafío clásico',experto:'¡A toda velocidad!'};
const format=(n:number)=>n.toLocaleString('es-CL');
export class MissionSelection extends Phaser.Scene {
 private difficulty:DifficultyId='constructor';
 constructor(){super('MissionSelection');}
 preload():void{
  enableResourceRetry(this);
  loadingPanel(this,ui,'MissionSelection');
  this.load.setBaseURL(import.meta.env.BASE_URL);
  queueSelectorMusic(this);
 }
 create():void{
  this.cameras.main.setBackgroundColor('#10234d');
  const missions=MissionSystem.available(),progress=progression();
  const completed=missions.filter(m=>progress.progress.completed.includes(m.id)).length;
  let leaving=false;
  screen(`<div class="works-backdrop illustrated-selector-backdrop" aria-hidden="true" style="--selector-art:url('${new URL(menuUrl('background'),document.baseURI).href}')"></div>${brand()}${controls()}
  <section class="mission-selection works-selection adventure-selector" aria-labelledby="works-title">
   <header class="works-heading"><button id="selection-home" class="secondary-arcade selector-back" aria-label="Volver al inicio">← <span>Inicio</span></button><div class="selector-heading"><p class="works-kicker">TU PRÓXIMA AVENTURA</p><h1 id="works-title" tabindex="-1">Elige tu obra</h1></div><button id="selection-passport" class="works-progress passport-progress" aria-haspopup="dialog"><span class="passport-selector-label">${passportGlyph()} MIS MEDALLAS</span><strong>${completed} / ${missions.length}</strong><span>Obras completadas</span><progress value="${completed}" max="${Math.max(1,missions.length)}" aria-label="Obras completadas"></progress></button></header>
   <div class="works-level selector-level"><span class="works-level-label">TU DESAFÍO</span><div class="difficulty-picker" role="group" aria-label="Dificultad">${DIFFICULTIES.map(id=>`<button id="difficulty-${id}" aria-pressed="${id===this.difficulty}"><b>${id.toUpperCase()}</b><small>${levels[id]}</small></button>`).join('')}</div></div>
   <div class="mission-cards works-grid" data-count="${missions.length}">${missions.map((m,index)=>{const info=copy[m.environment],done=progress.progress.completed.includes(m.id);const path=m.environment==='bridge'?cinemaManifest.frames.at(-1)?.path:ART.find(a=>a.key===m.thumbnail)?.path;return `<button class="mission-card works-card" id="choose-${m.id}" data-mission="${m.id}" data-environment="${m.environment}"><span class="mission-thumbnail works-art">${path?`<img src="${import.meta.env.BASE_URL}${path}" alt="" draggable="false">`:''}<span class="works-status ${done?'is-complete':''}">${done?'✓ COMPLETADA':`AVENTURA ${index+1}`}</span>${workMedal(m.id)}</span><span class="works-body"><b>${info.title}</b><small>${info.text}</small><span class="works-record">RÉCORD <strong>${format(progress.recordFor(m.id,this.difficulty))}</strong></span><span class="works-play illustrated-work-play"><img class="works-play-art" src="${new URL(menuUrl('play'),document.baseURI).href}" alt="" draggable="false"><span class="works-play-label">¡JUGAR!</span></span></span></button>`;}).join('')}${missions.length?'':'<p class="works-empty">Pronto tendremos nuevas aventuras.</p>'}</div>
  </section>`,'mission-selection');
  for(const img of ui.querySelectorAll<HTMLImageElement>('.works-art > img')){const fallback=()=>{img.hidden=true;};img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();}
  for(const img of ui.querySelectorAll<HTMLImageElement>('.works-play-art')){const fallback=()=>img.parentElement?.classList.add('art-missing');img.addEventListener('error',fallback,{once:true});if(img.complete&&!img.naturalWidth)fallback();}
  bindMedalImages(ui);
  // The globally preloaded r5 encouragement track is the same Carefree MP3
  // as the cover. The menu cache itself is released on leaving Menu.
  const audio=new MenuAudio(this,'pro-encourage-r5');
  this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>audio.destroy());
  const launch=(missionId:string,difficulty:DifficultyId)=>{if(leaving||!missions.some(m=>m.id===missionId))return;leaving=true;buttonSound(this);this.scene.start('MissionLoader',{missionId,difficulty});};
  for(const mission of missions)button(`choose-${mission.id}`,()=>launch(mission.id,this.difficulty));
  button('selection-passport',()=>{if(!leaving){buttonSound(this);openArcadePassport(this,ui,{difficulty:this.difficulty,play:launch});}});
  for(const id of DIFFICULTIES)button(`difficulty-${id}`,()=>{if(leaving)return;this.difficulty=id;buttonSound(this);for(const item of ui.querySelectorAll<HTMLButtonElement>('.difficulty-picker button'))item.setAttribute('aria-pressed',String(item.id===`difficulty-${id}`));for(const mission of missions){const value=ui.querySelector(`#choose-${mission.id} .works-record strong`);if(value)value.textContent=format(progress.recordFor(mission.id,id));}});
  button('selection-home',()=>{if(!leaving){leaving=true;buttonSound(this);this.scene.start('Menu');}});bindControls(this);
 }
}

