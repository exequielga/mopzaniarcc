import Phaser from 'phaser';
import { hud } from '../components/Hud';
import { bindControls, button, controls, glyph, screen, ui } from '../ui';
import { preferences } from '../settings';
import{createMissionWorld}from'../world/MissionWorldFactory';
import type{MissionWorld}from'../world/MissionWorld';
import{MissionSystem}from'../missions/MissionSystem';
import{HormigonAnimationController}from'../animation/HormigonAnimationController';

export class Showcase extends Phaser.Scene {
  private world?: MissionWorld;
  private paused = false;
  private player:HormigonAnimationController|undefined;
  constructor() { super('Showcase'); }
  create(data:{missionId?:string}={}): void {
    this.paused = false;
    const mission=data.missionId?MissionSystem.preview(data.missionId):MissionSystem.get('MISSION_BRIDGE');
    this.world=createMissionWorld(this,mission);this.world.view.setStage(0);
    this.player=new HormigonAnimationController(this,960);this.player.sprite.setName('mission-hormigon');this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>this.player?.destroy());
    screen(`${hud()}${controls()}<div class="preview-mission-label"><span>ESCENA VISUAL DE REFERENCIA</span><h1 tabindex="-1">¡Cada gran obra empieza con un equipo!</h1><p>La zona central queda libre para los objetos de la próxima fase.</p></div><div class="mission-bottom"><button id="home" class="secondary-arcade">${glyph('home')} VOLVER AL INICIO</button><span>FASE 4 · INSPECCIÓN <small>Temporizador, puntos y contadores de muestra. Sin partida activa.</small></span></div>`, 'showcase');
    button('home', () => this.scene.start('Menu'));
    const label=ui.querySelector('.preview-mission-label')!;label.innerHTML=`<span>INSPECCIÓN INTERNA · ${mission.name}</span><h1 tabindex="-1">Componentes, perspectiva y ambiente</h1><label>Etapa <select id="preview-stage">${mission.timeline.map(step=>`<option value="${step.stage}">${step.stage} · ${step.label}</option>`).join('')}</select></label>`;
    ui.querySelector<HTMLSelectElement>('#preview-stage')!.addEventListener('change',event=>this.world?.view.setStage(Number((event.target as HTMLSelectElement).value)));
    if(this.world.view.availability==='pending'){label.querySelector('h1')!.textContent='Cinemática del puente pendiente';ui.querySelector('#preview-stage')!.innerHTML='<option value="0">0 · Terreno sin construir</option>';}
    button('pause-preview', () => {
      this.paused = !this.paused;
      ui.querySelector('#pause-preview')?.setAttribute('aria-pressed', String(this.paused));
      ui.querySelector('#pause-preview')?.setAttribute('aria-label', this.paused ? 'Reanudar vista previa' : 'Pausar vista previa');
    });
    bindControls(this);
    this.sound.mute = !preferences.sound;
  }
  update(_time: number, delta: number): void { if (!this.paused){this.world?.update(delta);this.player?.update(delta,0);} }
}
