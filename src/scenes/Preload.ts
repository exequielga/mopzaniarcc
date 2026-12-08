import Phaser from 'phaser';
import { animationManifest, registerAnimations } from '../animation/manifest';
import { DEV_ASSETS } from '../config';
import { screen, ui } from '../ui';
import { AUDIO_EFFECTS } from '../systems/AudioSystem';
import {allObjects} from '../education/ObjectCatalog';
import {loadBridge} from '../bridge42b/assets';
import {COMBO_AUDIO_IDS,comboAudioKey} from '../audio/ComboAudioPolicy';
import {NEW_MUSIC,NEW_EFFECTS} from '../audio/AudioPolicy';
import {unavailableEffects} from '../audio/InstalledEffects';
import {WORLD_AUDIO_IDS,worldKey} from '../audio/WorldAudioPolicy';
import {availableWorldAudio} from '../audio/WorldAudioAvailability';
import {gameAudioAvailable} from '../platform/audioCapabilities';

export class Preload extends Phaser.Scene {
  private failures: string[] = [];
  constructor() { super('Preload'); }
  preload(): void {
    this.failures=[];
    screen('<section class="loading"><span>MOPZANIA</span><h1 tabindex="-1">¡HORMIGÓN SE PREPARA!</h1><progress max="1" value="0" aria-label="Carga de animaciones"></progress><p>Preparando los movimientos de la misión…</p></section>', 'loading');
    this.load.setBaseURL(import.meta.env.BASE_URL);
    if(DEV_ASSETS)loadBridge(this);
    for(const d of allObjects())this.load.image(d.textureKey,d.image);
    this.load.image('pause-panel','assets/bridge42b1/pause-panel.webp');
    this.load.on('loaderror',(file: Phaser.Loader.File)=>{if(file.type!=='audio')this.failures.push(String(file.url));});
    this.load.on('progress',(value: number)=>{const progress=ui.querySelector('progress');if(progress)progress.value=value;});
    for(const page of animationManifest(this.cache.json.get('animations')).pages)this.load.image(page.key,page.path);
    if(gameAudioAvailable){
     this.load.audio('pro-victory-r5','assets/audio/phase05f-victory/victory.mp3');
     this.load.audio('pro-encourage-r5','assets/audio/phase05f-r2/menu.mp3');
     // Retain legacy preview resources only in developer mode, never as production fallback.
     if(DEV_ASSETS){
      this.load.audio('music-theme','assets/audio/music/mopzania-loop.wav');
      for(const name of ['construction','victory','results'])this.load.audio(`music-${name}`,`assets/audio/music/${name}.wav`);
      for(const name of AUDIO_EFFECTS)this.load.audio(`sfx-${name}`,`assets/audio/sfx/${name}.wav`);
     }
     for(const name of NEW_EFFECTS)if(!unavailableEffects.has(name))this.load.audio(`pro-sfx-${name}`,`assets/audio/phase05f-r2/${name}.wav`);
     for(const id of COMBO_AUDIO_IDS)this.load.audio(comboAudioKey(id),`assets/audio/phase05f-combos/${id}.wav`);
     for(const name of NEW_MUSIC)this.load.audio(`pro-${name}`,`assets/audio/phase05f-r2/${name}.mp3`);
     for(const id of WORLD_AUDIO_IDS)if(availableWorldAudio.has(id))this.load.audio(worldKey(id),`assets/audio/phase05f-r3/${id}.wav`);
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.load.off('loaderror');this.load.off('progress');});
  }
  create(): void {
    if(this.failures.length)this.scene.start('Error',{failures:this.failures});
    else {
      registerAnimations(this,animationManifest(this.cache.json.get('animations')));
      const params=new URLSearchParams(window.location.search);
      if(params.get('dev')==='visual'){this.scene.start('MissionLoader',{missionId:params.get('mission')??'MISSION_BRIDGE',preview:true});return;}
      this.scene.start(DEV_ASSETS?'Preview':params.get('dev')==='animations'?'AnimationLab':params.get('dev')==='visual'?'Showcase':'Menu');
    }
  }
}
