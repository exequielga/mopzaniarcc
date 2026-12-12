import Phaser from 'phaser';
import { hud } from '../components/Hud';
import { bindControls, button, controls, glyph, screen, ui } from '../ui';
import { preferences } from '../settings';
import{createMissionWorld}from'../world/MissionWorldFactory';
import type{MissionWorld}from'../world/MissionWorld';
import{MissionSystem}from'../missions/MissionSystem';
import{HormigonAnimationController}from'../animation/HormigonAnimationController';
import{presentAttractCinema,loadAttractCinema}from'../mopzania/AttractCinema';

export class Showcase extends Phaser.Scene {
  private world?: MissionWorld;
  private paused = false;
  private player:HormigonAnimationController|undefined;
  private review=false;private reviewStarted=false;private filmElapsed=0;
  private attract=false;private attractIndex=0;private attractHold=0;
  constructor() { super('Showcase'); }
  create(data:{missionId?:string;attract?:boolean;attractIndex?:number}={}): void {
    this.paused = false;
    this.review=false;this.reviewStarted=false;this.filmElapsed=0;
    this.attract=data.attract===true;this.attractIndex=data.attractIndex??0;this.attractHold=0;
    const mission=data.missionId?MissionSystem.preview(data.missionId):MissionSystem.get('MISSION_BRIDGE');
    this.world=createMissionWorld(this,mission);this.world.view.setStage(0);
    this.player=new HormigonAnimationController(this,960);this.player.sprite.setName('mission-hormigon');this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.player?.destroy());
    if(this.attract){this.player.sprite.x=430;this.review=true;this.world.prepareConstruction?.();presentAttractCinema(this,this.attractIndex,mission.environment);if(new URLSearchParams(location.search).get('qa')==='1'){Object.assign(window,{__MOPZANIA_ATTRACT_QA__:()=>({missionId:mission.id,world:this.world?.diagnostics(),index:this.attractIndex})});this.events.once('shutdown',()=>{delete (window as any).__MOPZANIA_ATTRACT_QA__;});}return;}
    screen(`${hud()}${controls()}<div class="preview-mission-label"><span>ESCENA VISUAL DE REFERENCIA</span><h1 tabindex="-1">¡Cada gran obra empieza con un equipo!</h1><p>La zona central queda libre para los objetos de la próxima fase.</p></div><div class="mission-bottom"><button id="home" class="secondary-arcade">${glyph('home')} VOLVER AL INICIO</button><span>FASE 4 · INSPECCIÓN <small>Temporizador, puntos y contadores de muestra. Sin partida activa.</small></span></div>`, 'showcase');
    button('home', () => this.scene.start('Menu'));
    const label=ui.querySelector('.preview-mission-label')!;label.innerHTML=`<span>INSPECCIÓN INTERNA · ${mission.name}</span><h1 tabindex="-1">Componentes, perspectiva y ambiente</h1><label>Etapa <select id="preview-stage">${mission.timeline.map(step=>`<option value="${step.stage}">${step.stage} · ${step.label}</option>`).join('')}</select></label>`;
    ui.querySelector<HTMLSelectElement>('#preview-stage')!.addEventListener('change',event=>this.world?.view.setStage(Number((event.target as HTMLSelectElement).value)));
    if(new URLSearchParams(location.search).has('calibration')&&this.world.startInauguration){
      const play=document.createElement('button');play.id='calibration-play';play.textContent='Reproducir construcción e inauguración';label.append(play);
      play.addEventListener('click',()=>{if(this.review)return;this.review=true;this.world?.prepareConstruction?.();play.disabled=true;});
      const repeat=document.createElement('button');repeat.id='calibration-repeat';repeat.textContent='Repetir inspección';label.append(repeat);repeat.addEventListener('click',()=>this.scene.restart(data));
      Object.assign(window,{__MOPZANIA_CALIBRATION_QA__:()=>({review:this.review,world:this.world?.diagnostics(),fps:this.game.loop.actualFps})});
      this.events.once('shutdown',()=>{delete (window as unknown as {__MOPZANIA_CALIBRATION_QA__?:unknown}).__MOPZANIA_CALIBRATION_QA__;});
    }
    if(this.world.view.availability==='pending'){label.querySelector('h1')!.textContent='Cinemática del puente pendiente';ui.querySelector('#preview-stage')!.innerHTML='<option value="0">0 · Terreno sin construir</option>';}
    button('pause-preview', () => {
      this.paused = !this.paused;
      this.world?.setPaused?.(this.paused);
      if(this.paused)this.sys.pause();else this.sys.resume();
      ui.querySelector('#pause-preview')?.setAttribute('aria-pressed', String(this.paused));
      ui.querySelector('#pause-preview')?.setAttribute('aria-label', this.paused ? 'Reanudar vista previa' : 'Pausar vista previa');
    });
    bindControls(this);
    this.sound.mute = !preferences.sound;
  }
  update(_time: number, delta: number): void { if (!this.paused){
    if(this.review){this.filmElapsed+=delta;this.world?.construction(this.filmElapsed);if(this.world?.view.complete&&!this.reviewStarted&&this.player){this.reviewStarted=true;this.world.startInauguration?.(this.player.sprite);}}
    this.world?.update(delta);this.player?.update(delta,0);
    if(this.attract&&this.world?.readyForVictory){this.attractHold+=delta;if(this.attractHold>=3000){this.attract=false;loadAttractCinema(this,(this.attractIndex+1)%4);}}
  } }
}
