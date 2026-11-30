import Phaser from'phaser';
import{ART}from'../art';
import{MissionSystem}from'../missions/MissionSystem';
import{progression}from'../progression/ProgressionSystem';
import{DIFFICULTIES}from'../gameplay/DifficultySystem';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{bindControls,brand,button,controls,screen,ui}from'../ui';
export class MissionSelection extends Phaser.Scene{
 private difficulty:DifficultyId='constructor';
 constructor(){super('MissionSelection');}
 create():void{
  this.cameras.main.setBackgroundColor('#0c407d');const missions=MissionSystem.available();
  screen(`${brand()}${controls()}<section class="mission-selection"><h1 tabindex="-1">¿QUÉ CONSTRUIMOS HOY?</h1><div class="mission-cards">${missions.map(m=>{const path=ART.find(a=>a.key===m.thumbnail)!.path;return`<button class="mission-card" id="choose-${m.id}" data-mission="${m.id}"><span class="mission-thumbnail" style="background-image:url('${import.meta.env.BASE_URL}${path}')"></span><b>${m.name}</b><small>${m.environment==='water'?'Agua potable rural':m.environment==='airport'?'Infraestructura aeroportuaria':m.environment==='road'?'Obra vial':'Puente'}</small><span>RÉCORD ${progression().recordFor(m.id)}</span><em>${progression().progress.completed.includes(m.id)?'¡Obra completada!':'¡Tu próxima gran obra!'}</em></button>`;}).join('')}</div><div class="difficulty-picker" role="group" aria-label="Dificultad">${DIFFICULTIES.map(id=>`<button id="difficulty-${id}" aria-pressed="${id===this.difficulty}">${id.toUpperCase()}</button>`).join('')}</div><button id="selection-home" class="secondary-arcade">VOLVER AL INICIO</button></section>`,'mission-selection');
  for(const mission of missions)button(`choose-${mission.id}`,()=>this.scene.start('MissionLoader',{missionId:mission.id,difficulty:this.difficulty}));
  for(const id of DIFFICULTIES)button(`difficulty-${id}`,()=>{this.difficulty=id;for(const button of ui.querySelectorAll<HTMLButtonElement>('.difficulty-picker button'))button.setAttribute('aria-pressed',String(button.id===`difficulty-${id}`));});
  button('selection-home',()=>this.scene.start('Menu'));bindControls(this);
 }
}
