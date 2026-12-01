import Phaser from 'phaser';
import { animationManifest, registerAnimations } from '../animation/manifest';
import { DEV_ASSETS } from '../config';
import { screen, ui } from '../ui';
import { AUDIO_EFFECTS } from '../systems/AudioSystem';
import {allObjects} from '../education/ObjectCatalog';
import {loadBridge} from '../bridge42b/assets';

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
    this.load.on('loaderror',(file: Phaser.Loader.File)=>this.failures.push(String(file.url)));
    this.load.on('progress',(value: number)=>{const progress=ui.querySelector('progress');if(progress)progress.value=value;});
    for(const page of animationManifest(this.cache.json.get('animations')).pages)this.load.image(page.key,page.path);
    this.load.audio('music-theme','assets/audio/music/mopzania-loop.wav');
    for(const name of ['construction','victory','results'])this.load.audio(`music-${name}`,`assets/audio/music/${name}.wav`);
    for(const name of AUDIO_EFFECTS)this.load.audio(`sfx-${name}`,`assets/audio/sfx/${name}.wav`);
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
