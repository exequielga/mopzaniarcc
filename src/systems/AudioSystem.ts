import Phaser from 'phaser';
import {comboRewardKey,resolveComboReward} from '../audio/ComboAudioPolicy';
import {preferences,savePreferences} from '../settings';
import {CUE_TEXT,musicCandidates,unit,effectKey,cueInterval,type MusicPhase} from '../audio/AudioPolicy';

import {applyLevel,playAtLevel,syncLoop,musicLevel,effectsLevel,recordingLevel,measuredLevel} from '../audio/SharedMixer';
import {initialAmbience,worldKey,stageCue,operationCue,operationStops,operationChannel,WORLD_GAIN,type WorldAmbience,type WorldCue,type Environment,type PhysicalChannel} from '../audio/WorldAudioPolicy';

export const AUDIO_EFFECTS=['button','countdown','go','pause','resume','finish','star','tick','review','stamp','install','inauguration','record','hoist','dig','engine','water','wind','power-magnet','power-slow','power-double','power-shield','shield-impact','star-rain','super-combo'] as const;
export type EffectSound=typeof AUDIO_EFFECTS[number]|'acierto'|'error'|'combo';
type Sound=Phaser.Sound.BaseSound;
interface MusicBlend {outgoing:Sound;progress:number;tween?:Phaser.Tweens.Tween}
export class AudioSystem{
 private music:Sound|undefined;private ambience:Sound|undefined;private physical=new Map<PhysicalChannel,Sound>();private ambienceId:WorldAmbience|undefined;
 private last=new Map<string,number>();private cues=new Map<Sound,number|undefined>();private suspended=new Set<Sound>();
 private worldPaused=false;private disposed=false;private variant=0;
 private musicBlend:MusicBlend|undefined;
 private caption:HTMLElement;private captionTimer:Phaser.Time.TimerEvent|undefined;private lastCaption=0;
 constructor(private readonly scene:Phaser.Scene,_ambience:'water'|'wind'='water',_illustrated=false,initialPhase?:MusicPhase){
  this.music=initialPhase?this.addFirst(musicCandidates(initialPhase),true,musicLevel(preferences.musicVolume)):undefined;this.ambienceId=initialAmbience(initialPhase);this.ambience=this.ambienceId?this.addFirst([worldKey(this.ambienceId)],true,recordingLevel(preferences.effectsVolume,WORLD_GAIN[this.ambienceId])):undefined;
  this.caption=document.createElement('aside');this.caption.className='audio-visual-cue';this.caption.setAttribute('role','status');this.caption.setAttribute('aria-live','polite');this.caption.hidden=true;document.querySelector('#ui')?.append(this.caption);
  scene.events.on('audio-preference',this.sync,this);scene.sound.on('unlocked',this.sync,this);document.addEventListener('visibilitychange',this.visibility);
 }
 private visibility=()=>this.sync();
 private addFirst(keys:string[],loop=false,level=effectsLevel(preferences.effectsVolume)):Sound|undefined{for(const key of keys){if(!this.scene.cache.audio.exists(key))continue;try{return this.scene.sound.add(key,{loop,volume:level});}catch{/* Optional audio must not abort a mission. */}}return undefined;}
 private get canPlay():boolean{return !this.disposed&&!this.worldPaused&&!document.hidden&&preferences.sound&&!this.scene.sound.locked;}
 start():void{this.sync();}
 private sync():void{if(this.disposed)return;this.scene.sound.mute=!preferences.sound;const ready=this.canPlay;
  const level=musicLevel(preferences.musicVolume),blend=this.musicBlend;
  syncLoop(this.music,ready&&preferences.musicEnabled,level*(blend?.progress??1));
  if(blend)syncLoop(blend.outgoing,ready&&preferences.musicEnabled,level*(1-blend.progress));
  syncLoop(this.ambience,ready&&preferences.effectsEnabled,this.ambienceId?recordingLevel(preferences.effectsVolume,WORLD_GAIN[this.ambienceId]):0);
  for(const [cue,balance] of this.cues){if(!preferences.sound||!preferences.effectsEnabled){this.releaseCue(cue);}else{const level=balance===undefined?effectsLevel(preferences.effectsVolume):recordingLevel(preferences.effectsVolume,balance);if(!ready){if(cue.isPlaying)cue.pause();}else if(!this.suspended.has(cue)&&cue.isPaused)cue.resume();applyLevel(cue,level);}}
  if(!preferences.visualCues)this.caption.hidden=true;
 }
 /** Physical ambience is explicit. Never use the old short water/engine samples. */
 setWorldAmbience(name:WorldAmbience|undefined):void{if(this.ambienceId===name)return;this.ambience?.destroy();this.ambienceId=name;this.ambience=name?this.addFirst([worldKey(name)],true,recordingLevel(preferences.effectsVolume,WORLD_GAIN[name])):undefined;this.sync();}
 setAmbience(name:'water'|'wind'):void{this.setWorldAmbience(name==='water'?'faucet':'countryside');}
 private releaseCue(cue:Sound):void{this.cues.delete(cue);this.suspended.delete(cue);for(const [channel,sound]of this.physical)if(sound===cue)this.physical.delete(channel);cue.destroy();}
 private stopPhysical(channel?:PhysicalChannel):void{if(channel){const sound=this.physical.get(channel);if(sound)this.releaseCue(sound);}else for(const sound of [...this.physical.values()])this.releaseCue(sound);}
 private playPhysical(name:WorldCue,channel:PhysicalChannel='construction'):void{
  this.stopPhysical(channel);if(!this.canPlay||!preferences.effectsEnabled)return;
  const cue=this.addFirst([worldKey(name)],false,recordingLevel(preferences.effectsVolume,WORLD_GAIN[name]));if(!cue)return;
  this.physical.set(channel,cue);this.registerCue(cue,WORLD_GAIN[name]);
 }
 constructionSound(environment:Environment,stage:number):void{const cue=stageCue(environment,stage);if(cue)this.playPhysical(cue);else this.stopPhysical('construction');}
 operationSound(environment:Environment,phase:string):void{const channel=operationChannel(environment,phase);if(!channel)return;if(operationStops(environment,phase)){this.stopPhysical(channel);return;}const cue=operationCue(environment,phase);if(cue){this.stopPhysical('construction');this.playPhysical(cue,channel);}}
 private registerCue(cue:Sound,balance?:number):void{
  if(this.cues.size>=5){const physical=new Set(this.physical.values());const first=[...this.cues.keys()].find(s=>!physical.has(s))??this.cues.keys().next().value;if(first)this.releaseCue(first);}
  this.cues.set(cue,balance);const level=balance===undefined?effectsLevel(preferences.effectsVolume):recordingLevel(preferences.effectsVolume,balance);
  cue.once('complete',()=>this.releaseCue(cue));if(!playAtLevel(cue,level))this.releaseCue(cue);
 }
 private showCue(name:EffectSound):void{const message=CUE_TEXT[name],now=performance.now();if(!preferences.visualCues||!message||this.worldPaused||document.hidden||now-this.lastCaption<450)return;this.lastCaption=now;this.caption.textContent=message;this.caption.hidden=false;this.captionTimer?.remove(false);this.captionTimer=this.scene.time.delayedCall(1800,()=>{this.caption.hidden=true;});}
 play(name:EffectSound,playbackRate=1):void{
  if(this.disposed)return;this.showCue(name);if(!this.canPlay||!preferences.effectsEnabled)return;
  if(name==='dig'||name==='hoist'){this.playPhysical(name==='dig'?'excavator':'crane');return;}
  if(name==='engine'||name==='water'||name==='wind')return; // Ambiguous legacy events stay silent.
  const now=performance.now();if(now-(this.last.get(name)??-1000)<cueInterval(name))return;this.last.set(name,now);
  const key=comboRewardKey(name)?resolveComboReward(name,k=>this.scene.cache.audio.exists(k)):effectKey(name,name==='acierto'?this.variant++:0);const cue=key?this.addFirst([key]):undefined;if(!cue)return;
  this.registerCue(cue);if('setRate' in cue&&typeof cue.setRate==='function')cue.setRate(Math.max(.8,Math.min(1.3,playbackRate)));
 }
 volume(music:number,effects:number):void{preferences.musicVolume=unit(music,preferences.musicVolume);preferences.effectsVolume=unit(effects,preferences.effectsVolume);savePreferences();this.sync();}
 transition(name:MusicPhase,blendMs=0):void{
  if(this.disposed)return;if(name==='victory'||name==='results')this.stopPhysical();
  const keys=musicCandidates(name),target=keys.find(key=>this.scene.cache.audio.exists(key));
  if(this.music?.key===target){this.sync();return;}
  this.musicBlend?.tween?.remove();this.musicBlend?.outgoing.destroy();this.musicBlend=undefined;
  const incoming=target?this.addFirst(keys,true,musicLevel(preferences.musicVolume)):undefined;
  // Ordinary transitions retain the established mix. An inauguration can opt
  // into a short, gain-preserving blend; results never restart the same track.
  const outgoing=this.music;this.music=incoming;
  if(blendMs>0&&outgoing&&incoming){
   const blend:MusicBlend={outgoing,progress:0};this.musicBlend=blend;this.sync();
   blend.tween=this.scene.tweens.add({targets:blend,progress:1,duration:Math.min(500,blendMs),ease:'Sine.easeInOut',onUpdate:()=>this.sync(),onComplete:()=>{if(this.musicBlend!==blend)return;outgoing.destroy();this.musicBlend=undefined;this.sync();}});
  }else{outgoing?.destroy();this.sync();}
 }
 tension(_active:boolean):void{/* Preserve musical pitch and tempo. The existing clock and visual cues convey urgency. */}
 pause(paused:boolean):void{this.worldPaused=paused;if(paused){this.caption.hidden=true;for(const cue of this.cues.keys())if(cue.isPlaying){this.suspended.add(cue);cue.pause();}}else{for(const cue of this.suspended)if(cue.isPaused&&this.canPlay&&preferences.effectsEnabled)cue.resume();this.suspended.clear();}this.sync();}
 finishRound():void{this.stopPhysical();this.tension(false);this.sync();}
 diagnostics():unknown{return{paused:this.worldPaused,sounds:[this.music,this.musicBlend?.outgoing,this.ambience,...this.cues.keys()].filter((s):s is Sound=>!!s).map(s=>({key:s.key,playing:s.isPlaying,paused:s.isPaused,volume:measuredLevel(s),seek:s instanceof Phaser.Sound.WebAudioSound?s.seek:null})),mix:{music:preferences.musicVolume,effects:preferences.effectsVolume,musicLevel:musicLevel(preferences.musicVolume),effectsLevel:effectsLevel(preferences.effectsVolume),musicEnabled:preferences.musicEnabled,effectsEnabled:preferences.effectsEnabled},musicKey:this.music?.key??null,musicBlend:this.musicBlend?.progress??null,visualCues:preferences.visualCues};}
 destroy():void{this.disposed=true;this.scene.events.off('audio-preference',this.sync,this);this.scene.sound.off('unlocked',this.sync,this);document.removeEventListener('visibilitychange',this.visibility);this.musicBlend?.tween?.remove();this.musicBlend?.outgoing.destroy();this.musicBlend=undefined;this.captionTimer?.remove(false);this.caption.remove();this.music?.destroy();this.music=undefined;this.ambience?.destroy();this.ambience=undefined;this.physical.clear();for(const cue of this.cues.keys())cue.destroy();this.cues.clear();this.suspended.clear();}
}
