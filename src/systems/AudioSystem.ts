import Phaser from 'phaser';
import { preferences,savePreferences } from '../settings';

export const AUDIO_EFFECTS = ['button','countdown','go','pause','resume','finish','star','tick','review','stamp','install','inauguration','record','hoist','dig','engine','water','wind','power-magnet','power-slow','power-double','power-shield','shield-impact','star-rain','super-combo'] as const;
export type EffectSound = typeof AUDIO_EFFECTS[number] | 'acierto' | 'error' | 'combo';
export class AudioSystem {
  private music: Phaser.Sound.BaseSound | undefined;
  private last = new Map<string, number>();
  private musicVolume = preferences.musicVolume;
  private effectsVolume = preferences.effectsVolume;
  private ambience:Phaser.Sound.BaseSound;
  private readonly fading=new Set<Phaser.Sound.BaseSound>();
  private readonly cues=new Set<Phaser.Sound.BaseSound>();
  private worldPaused=false;private readonly suspended=new Set<Phaser.Sound.BaseSound>();
  private variant=0;
  private countdownPitch=0;
  constructor(private readonly scene: Phaser.Scene,ambience:'water'|'wind'='water',private readonly bridge=false) {
    this.music = scene.sound.add(bridge?'bridge42-music':'music-theme', { loop: true, volume: this.musicVolume*(bridge?.7:1) });
    this.ambience=scene.sound.add(`sfx-${ambience}`,{loop:true,volume:this.effectsVolume*.1});
    scene.events.on('audio-preference', this.sync, this);
    scene.sound.on('unlocked',this.sync,this);
  }
  start(): void { this.sync(); }
  setAmbience(name:'water'|'wind'):void{
    const key=`sfx-${name}`;if(this.ambience.key===key)return;
    const previous=this.ambience;this.suspended.delete(previous);previous.stop();previous.destroy();
    this.ambience=this.scene.sound.add(key,{loop:true,volume:this.effectsVolume*.1});this.sync();
  }
  private sync(): void {
    this.scene.sound.mute = !preferences.sound;
    this.applyCategoryMute();
    if(this.worldPaused)return;
    if (preferences.sound && !this.scene.sound.locked && !this.music?.isPlaying && !this.music?.isPaused) this.music?.play();
    if(preferences.sound&&!this.scene.sound.locked&&!this.ambience.isPlaying&&!this.ambience.isPaused)this.ambience.play();
  }
  private applyCategoryMute():void {
    for(const sound of [this.music,...this.fading])if(sound instanceof Phaser.Sound.WebAudioSound||sound instanceof Phaser.Sound.HTML5AudioSound)sound.setMute(!preferences.musicEnabled);
    for(const sound of [this.ambience,...this.cues])if(sound instanceof Phaser.Sound.WebAudioSound||sound instanceof Phaser.Sound.HTML5AudioSound)sound.setMute(!preferences.effectsEnabled);
  }
  play(name: EffectSound): void {
    if (this.worldPaused||!preferences.sound || !preferences.effectsEnabled || this.scene.sound.locked) return;
    const now = performance.now();
    if (now - (this.last.get(name) ?? -1000) < 80) return;
    this.last.set(name, now);
    const variants=['correct1','correct2','correct3'],bad=['bad1','bad2'];
    const bridgeNames:Partial<Record<EffectSound,string>>={acierto:variants[this.variant++%3]!,error:bad[this.variant%2]!,combo:'combo','super-combo':'combo',star:'power','star-rain':'power','power-magnet':'power','power-slow':'power','power-double':'power','power-shield':'power','shield-impact':'bad2',stamp:'requirement',countdown:'countdown',go:'go',tick:'tick',finish:'victory',pause:'pause',resume:'resume'};
    const alternate=this.bridge?bridgeNames[name]:undefined;
    const cue=this.scene.sound.add(alternate?`bridge42-${alternate}`:(AUDIO_EFFECTS as readonly string[]).includes(name) ? `sfx-${name}` : name, { volume: this.effectsVolume*(alternate?.55:1),rate:alternate&&name==='countdown'?1+Math.min(2,this.countdownPitch++)*.12:1 });
    this.cues.add(cue);cue.once('complete',()=>{this.cues.delete(cue);cue.destroy();});cue.play();
  }
  volume(music: number, effects: number): void {
    this.musicVolume = Phaser.Math.Clamp(music,0,1);
    this.effectsVolume = Phaser.Math.Clamp(effects,0,1);
    preferences.musicVolume=this.musicVolume;preferences.effectsVolume=this.effectsVolume;savePreferences();
    if (this.music instanceof Phaser.Sound.WebAudioSound) this.music.setVolume(this.musicVolume*(this.music.key==='bridge42-music'?.7:1));
    if(this.ambience instanceof Phaser.Sound.WebAudioSound)this.ambience.setVolume(this.effectsVolume*.1);
  }
  transition(name:'menu'|'construction'|'victory'|'results'|'game-bridge'|'game-road'|'game-water'|'game-airport'):void{
    if(this.bridge&&(name==='game-bridge'||name==='game-airport'||name==='game-road'||name==='game-water')){this.sync();return;}
    const old=this.music;this.music=this.scene.sound.add(`music-${name}`,{loop:true,volume:this.musicVolume});
    if(old instanceof Phaser.Sound.WebAudioSound&&old.isPlaying){this.fading.add(old);const fade={volume:old.volume};this.scene.tweens.add({targets:fade,volume:0,duration:180,onUpdate:()=>old.setVolume(fade.volume),onComplete:()=>{this.fading.delete(old);old.destroy();}});}else old?.destroy();
    this.sync();
    if(preferences.sound&&!this.scene.sound.locked&&this.ambience.isPaused)this.ambience.resume();
  }
  tension(active: boolean): void { if (this.music instanceof Phaser.Sound.WebAudioSound) this.music.setRate(active ? (this.music.key==='bridge42-music'?1.04:1.06) : 1); }
  pause(paused:boolean):void{
    this.worldPaused=paused;
    if(paused){for(const sound of [this.music,this.ambience,...this.fading,...this.cues])if(sound?.isPlaying){this.suspended.add(sound);sound.pause();}}
    else{this.applyCategoryMute();for(const sound of this.suspended)if(sound.isPaused)sound.resume();this.suspended.clear();this.sync();}
  }
  finishRound():void{this.tension(false);this.music?.pause();this.ambience.pause();}
  diagnostics():unknown{return{paused:this.worldPaused,sounds:[this.music,this.ambience,...this.fading,...this.cues].filter((s):s is Phaser.Sound.BaseSound=>!!s).map(s=>({key:s.key,playing:s.isPlaying,paused:s.isPaused,seek:s instanceof Phaser.Sound.WebAudioSound?s.seek:null}))};}
  destroy(): void { this.scene.events.off('audio-preference',this.sync,this);this.scene.sound.off('unlocked',this.sync,this); this.music?.destroy(); this.music=undefined;this.ambience.destroy();for(const sound of [...this.fading,...this.cues])sound.destroy();this.fading.clear();this.cues.clear();this.suspended.clear(); }
}
