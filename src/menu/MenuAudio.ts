import Phaser from 'phaser';
import { preferences } from '../settings';
import {menuAudioConfig,type MenuAudioConfig} from './assets';

/** Menu-only owner. It never starts the legacy synthesized music-menu track. */
export class MenuAudio {
  readonly config: MenuAudioConfig;
  private music?: Phaser.Sound.BaseSound;
  private ambience?: Phaser.Sound.BaseSound;
  private pending: string | undefined;
  private cues = new Set<Phaser.Sound.BaseSound>();
  private last = new Map<string, number>();
  private active = true;
  private sync = (): void => {
    if (!this.active) return;
    this.scene.sound.mute = !preferences.sound;
    if (!preferences.sound||!preferences.musicEnabled) this.music?.pause();
    if (!preferences.sound||!preferences.effectsEnabled) this.ambience?.pause();
    if (preferences.sound&&!this.scene.sound.locked) {
      if(preferences.musicEnabled){
      if (this.music?.isPaused) this.music.resume();
      else if (!this.music?.isPlaying) this.music?.play();
      }
      if(preferences.effectsEnabled){
      if(this.ambience?.isPaused)this.ambience.resume();else if(!this.ambience?.isPlaying)this.ambience?.play();
      }
    }
  };
  private unlocked=():void=>{this.sync();if(this.pending){const cue=this.pending;this.pending=undefined;this.effect(cue);}};
  constructor(private scene: Phaser.Scene) {
    this.config = menuAudioConfig(scene.cache.json.get('menu42-audio'));
    if (scene.cache.audio.exists('menu42-music')) this.music = scene.sound.add('menu42-music', { loop: true, volume: preferences.musicVolume * .7 });
    if(scene.cache.audio.exists('menu42-sfx-nature'))this.ambience=scene.sound.add('menu42-sfx-nature',{loop:true,volume:preferences.effectsVolume*.055});
    scene.sound.on('unlocked', this.unlocked);
    scene.events.on('audio-preference', this.sync);
    // Phaser already unlocks its shared context from body mouse/touch/key
    // gestures. Reuse that event instead of installing another global listener.
    this.sync();
  }
  activate(): void {
    if (!preferences.sound || !this.active) return;
    const manager = this.scene.sound;
    if (manager instanceof Phaser.Sound.WebAudioSoundManager && manager.context.state === 'suspended') {
      void manager.context.resume().then(() => { if (this.active) this.sync(); }).catch(() => { /* The next valid user gesture retries. */ });
    }
    this.sync();
  }
  get musicAvailable():boolean {return !!this.music;}
  effect(name: string): void {
    if (!this.active || !preferences.sound || !preferences.effectsEnabled || !this.scene.cache.audio.exists(`menu42-sfx-${name}`)) return;
    if(this.scene.sound.locked){this.pending=name;return;}
    const now = performance.now();
    if (now - (this.last.get(name) ?? -1000) < 120) return;
    this.last.set(name, now);
    const cue = this.scene.sound.add(`menu42-sfx-${name}`, { volume: preferences.effectsVolume * (name === 'hover' ? .18 : name==='machine' || name==='dig' ? .09 : .5) });
    this.cues.add(cue);
    cue.once('complete', () => { this.cues.delete(cue); cue.destroy(); });
    cue.play();
  }
  diagnostics(): unknown {
    const manager = this.scene.sound;
    return { musicKey: this.music?.key ?? null, playing: this.music?.isPlaying ?? false, paused: this.music?.isPaused ?? false, ambiencePlaying:this.ambience?.isPlaying??false,seek:this.music instanceof Phaser.Sound.WebAudioSound?this.music.seek:null,duration:this.music?.duration??null,locked: manager.locked, muted: manager.mute, context: manager instanceof Phaser.Sound.WebAudioSoundManager ? manager.context.state : 'html', ownedCues: this.cues.size, source: this.config.music?.title ?? null };
  }
  destroy(): void {
    this.active = false;
    this.scene.sound.off('unlocked', this.unlocked);
    this.scene.events.off('audio-preference', this.sync);
    this.music?.destroy();
    this.ambience?.destroy();
    for (const cue of this.cues) cue.destroy();
    this.cues.clear();
  }
}
