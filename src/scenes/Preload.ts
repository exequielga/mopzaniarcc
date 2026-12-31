import {enableResourceRetry} from '../loading/ResourceRetry';
import Phaser from 'phaser';
import { animationManifest, registerAnimations } from '../animation/manifest';
import { DEV_ASSETS } from '../config';
import { screen, ui } from '../ui';
import { ART, SOUNDS, addAtlasFrames } from '../art';
import type { Environment, WorldAudioId } from '../audio/WorldAudioPolicy';
import { AUDIO_EFFECTS } from '../systems/AudioSystem';
import {allObjects} from '../education/ObjectCatalog';
import {loadBridge} from '../bridge42b/assets';
import {COMBO_AUDIO_IDS,comboAudioKey} from '../audio/ComboAudioPolicy';
import {NEW_MUSIC,NEW_EFFECTS} from '../audio/AudioPolicy';
import {unavailableEffects} from '../audio/InstalledEffects';
import {WORLD_AUDIO_IDS,worldKey} from '../audio/WorldAudioPolicy';
import {availableWorldAudio} from '../audio/WorldAudioAvailability';
import {gameAudioAvailable} from '../platform/audioCapabilities';

const missionSounds: Record<Environment, readonly WorldAudioId[]> = {
  bridge: ['river', 'crane'],
  road: ['countryside', 'road-pass', 'car-drive'],
  water: ['countryside', 'faucet'],
  airport: ['airliner', 'crane'],
};

function audio(scene: Phaser.Scene, key: string, path: string): void {
  if (gameAudioAvailable && !scene.cache.audio.exists(key)) scene.load.audio(key, path);
}

export function queueSelectorMusic(scene: Phaser.Scene): void {
  audio(scene, 'pro-encourage-r5', 'assets/audio/phase05f-r2/menu.mp3');
}

function worldAudio(scene: Phaser.Scene, ids: readonly WorldAudioId[]): void {
  for (const id of ids) {
    if (availableWorldAudio.has(id)) audio(scene, worldKey(id), `assets/audio/phase05f-r3/${id}.wav`);
  }
}

// MenuWorld has its own illustrated actors. The large gameplay atlases are
// needed for ceremonies and Showcase, even when the playable actor is BridgePlayer.
export function queueGameplay(scene: Phaser.Scene, environment?: Environment, missionAssets: readonly string[] = []): void {
  const image = (key: string, path: string): void => {
    if (!scene.textures.exists(key)) scene.load.image(key, path);
  };
  for (const asset of ART) {
    if (missionAssets.includes(asset.key)) continue;
    if (/\/(airport43|road44|water45)\//.test(asset.path)) continue;
    if (asset.path.includes('/fase4/') && !['powerups','recognitions4','secondary'].includes(asset.key)) continue;
    image(asset.key, asset.path);
  }
  for (const d of allObjects()) image(d.textureKey, d.image);
  image('pause-panel', 'assets/bridge42b1/pause-panel.webp');
  for (const page of animationManifest(scene.cache.json.get('animations')).pages) image(page.key, page.path);


  if (!environment) return; // Diagnostics enqueue the full sound catalog separately.
  queueSelectorMusic(scene);
  audio(scene, 'pro-victory-r5', 'assets/audio/phase05f-victory/victory.mp3');
  for (const name of NEW_EFFECTS) {
    if (name !== 'tap' && !unavailableEffects.has(name)) audio(scene, `pro-sfx-${name}`, `assets/audio/phase05f-r2/${name}.wav`);
  }
  for (const id of COMBO_AUDIO_IDS) audio(scene, comboAudioKey(id), `assets/audio/phase05f-combos/${id}.wav`);
  for (const name of NEW_MUSIC) {
    // Victory and results use the dedicated r5 tracks in AudioPolicy.
    if (name === environment || name === 'construction') {
      audio(scene, `pro-${name}`, `assets/audio/phase05f-r2/${name}.mp3`);
    }
  }
  worldAudio(scene, missionSounds[environment]);
}

export function prepareGameplay(scene: Phaser.Scene): void {
  addAtlasFrames(scene);
  registerAnimations(scene, animationManifest(scene.cache.json.get('animations')));
}

const diagnostics = DEV_ASSETS || new URLSearchParams(location.search).get('dev') === 'animations';

export class Preload extends Phaser.Scene {
  private failures: string[] = [];
  constructor() { super('Preload'); }
  preload(): void {
    this.failures=[];
    screen('<section class="loading"><span>MOPZANIA</span><h1 tabindex="-1">¡HORMIGÓN SE PREPARA!</h1><progress max="1" value="0" aria-label="Carga de recursos"></progress><p>Preparando la aventura…</p></section>', 'loading');
    enableResourceRetry(this);
    this.load.setBaseURL(import.meta.env.BASE_URL);
    this.load.on('loaderror',(file: Phaser.Loader.File)=>{if(file.type!=='audio')this.failures.push(String(file.url));});
    this.load.on('progress',(value: number)=>{const progress=ui.querySelector('progress');if(progress)progress.value=value;});
    if (diagnostics) {
      queueGameplay(this);
      this.loadDiagnosticAudio();
    } else {
      if (!unavailableEffects.has('tap')) audio(this, 'pro-sfx-tap', 'assets/audio/phase05f-r2/tap.wav');
      worldAudio(this, ['excavator', 'diesel-start']);
    }
    if (DEV_ASSETS) {
      for (const key of SOUNDS) audio(this, key, `assets/audio/${key}.wav`);
      loadBridge(this);
      audio(this, 'music-theme', 'assets/audio/music/mopzania-loop.wav');
      for (const name of ['construction','victory','results']) audio(this, `music-${name}`, `assets/audio/music/${name}.wav`);
      for (const name of AUDIO_EFFECTS) audio(this, `sfx-${name}`, `assets/audio/sfx/${name}.wav`);
    }
    this.events.once(Phaser.Scenes.Events.SHUTDOWN,()=>{this.load.off('loaderror');this.load.off('progress');});
  }
  // Keep the complete diagnostic catalog and the audio installers' verified declarations.
  private loadDiagnosticAudio(): void {
    if(gameAudioAvailable){
     this.load.audio('pro-victory-r5','assets/audio/phase05f-victory/victory.mp3');
     this.load.audio('pro-encourage-r5','assets/audio/phase05f-r2/menu.mp3');
     for(const name of NEW_EFFECTS)if(!unavailableEffects.has(name))this.load.audio(`pro-sfx-${name}`,`assets/audio/phase05f-r2/${name}.wav`);
     for(const id of COMBO_AUDIO_IDS)this.load.audio(comboAudioKey(id),`assets/audio/phase05f-combos/${id}.wav`);
     for(const name of NEW_MUSIC)this.load.audio(`pro-${name}`,`assets/audio/phase05f-r2/${name}.mp3`);
     for(const id of WORLD_AUDIO_IDS)if(availableWorldAudio.has(id))this.load.audio(worldKey(id),`assets/audio/phase05f-r3/${id}.wav`);
    }
  }

  create(): void {
    if(this.failures.length)this.scene.start('Error',{retryScene:'Preload',failures:this.failures});
    else {
      if (diagnostics) prepareGameplay(this);
      const params=new URLSearchParams(window.location.search);
      if(params.get('dev')==='visual'){this.scene.start('MissionLoader',{missionId:params.get('mission')??'MISSION_BRIDGE',preview:true});return;}
      this.scene.start(DEV_ASSETS?'Preview':params.get('dev')==='animations'?'AnimationLab':params.get('dev')==='visual'?'Showcase':'Menu');
    }
  }
}

