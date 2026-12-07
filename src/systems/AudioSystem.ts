import Phaser from 'phaser';
import {preferences,savePreferences} from '../settings';
import {CUE_TEXT,gain,musicCandidates,unit,type MusicPhase} from '../audio/AudioPolicy';

export const AUDIO_EFFECTS=['button','countdown','go','pause','resume','finish','star','tick','review','stamp','install','inauguration','record','hoist','dig','engine','water','wind','power-magnet','power-slow','power-double','power-shield','shield-impact','star-rain','super-combo'] as const;
export type EffectSound=typeof AUDIO_EFFECTS[number]|'acierto'|'error'|'combo';
type Sound=Phaser.Sound.BaseSound;
function volume(sound:Sound|undefined,value:number):void{if(sound instanceof Phaser.Sound.WebAudioSound||sound instanceof Phaser.Sound.HTML5AudioSound)sound.setVolume(value);}
function playing(sound:Sound|undefined,wanted:boolean):void{if(!sound)return;if(wanted){if(sound.isPaused)sound.resume();else if(!sound.isPlaying)sound.play();}else if(sound.isPlaying)sound.pause();}
export class AudioSystem{
 private music:Sound|undefined;private ambience:Sound|undefined;private old:Sound|undefined;private fade:Phaser.Tweens.Tween|undefined;
 private mix={value:1};private last=new Map<string,number>();private cues=new Map<Sound,number>();private suspended=new Set<Sound>();
 private worldPaused=false;private roundEnded=false;private disposed=false;private variant=0;private countdownPitch=0;
 private caption:HTMLElement;private captionTimer:Phaser.Time.TimerEvent|undefined;private lastCaption=0;
 constructor(private readonly scene:Phaser.Scene,ambience:'water'|'wind'='water',private readonly bridge=false){
  this.music=this.addFirst(bridge?['bridge42-music','music-theme']:['music-theme'],true);this.ambience=this.addFirst([`sfx-${ambience}`],true);
  this.caption=document.createElement('aside');this.caption.className='audio-visual-cue';this.caption.setAttribute('role','status');this.caption.setAttribute('aria-live','polite');this.caption.hidden=true;document.querySelector('#ui')?.append(this.caption);
  scene.events.on('audio-preference',this.sync,this);scene.sound.on('unlocked',this.sync,this);document.addEventListener('visibilitychange',this.visibility);
 }
 private visibility=()=>this.sync();
 private addFirst(keys:string[],loop=false):Sound|undefined{for(const key of keys){if(!this.scene.cache.audio.exists(key))continue;try{return this.scene.sound.add(key,{loop,volume:0});}catch{/* Optional audio must not abort a mission. */}}return undefined;}
 private get canPlay():boolean{return !this.disposed&&!this.worldPaused&&!document.hidden&&preferences.sound&&!this.scene.sound.locked;}
 private weight(sound:Sound|undefined):number{return sound?.key==='bridge42-music'?.65:.75;}
 private mixVolumes():void{
  volume(this.music,gain(preferences.musicVolume,this.weight(this.music),this.mix.value));volume(this.old,gain(preferences.musicVolume,this.weight(this.old),1-this.mix.value));
  volume(this.ambience,gain(preferences.effectsVolume,.13));for(const [cue,weight]of this.cues)volume(cue,gain(preferences.effectsVolume,weight));
 }
 start():void{this.sync();}
 private sync():void{if(this.disposed)return;this.scene.sound.mute=!preferences.sound;this.mixVolumes();const ready=this.canPlay;
  playing(this.music,ready&&preferences.musicEnabled&&!this.roundEnded);playing(this.old,ready&&preferences.musicEnabled&&!this.roundEnded);playing(this.ambience,ready&&preferences.effectsEnabled&&!this.roundEnded);
  for(const cue of this.cues.keys()){if(!preferences.sound||!preferences.effectsEnabled){this.cues.delete(cue);this.suspended.delete(cue);cue.destroy();}else if(!ready){if(cue.isPlaying)cue.pause();}else if(!this.suspended.has(cue)&&cue.isPaused)cue.resume();}
  if(!preferences.visualCues)this.caption.hidden=true;
 }
 setAmbience(name:'water'|'wind'):void{const key=`sfx-${name}`;if(this.ambience?.key===key)return;this.ambience?.destroy();this.ambience=this.addFirst([key],true);this.sync();}
 private showCue(name:EffectSound):void{const message=CUE_TEXT[name],now=performance.now();if(!preferences.visualCues||!message||this.worldPaused||document.hidden||now-this.lastCaption<450)return;this.lastCaption=now;this.caption.textContent=message;this.caption.hidden=false;this.captionTimer?.remove(false);this.captionTimer=this.scene.time.delayedCall(1800,()=>{this.caption.hidden=true;});}
 play(name:EffectSound):void{
  if(this.disposed)return;this.showCue(name);if(!this.canPlay||!preferences.effectsEnabled)return;
  const now=performance.now();if(now-(this.last.get(name)??-1000)<90)return;this.last.set(name,now);
  const variants=['correct1','correct2','correct3'],bad=['bad1','bad2'];
  const bridgeNames:Partial<Record<EffectSound,string>>={acierto:variants[this.variant++%3]!,error:bad[this.variant%2]!,combo:'combo','super-combo':'combo',star:'power','star-rain':'power','power-magnet':'power','power-slow':'power','power-double':'power','power-shield':'power','shield-impact':'bad2',stamp:'requirement',countdown:'countdown',go:'go',tick:'tick',finish:'victory',pause:'pause',resume:'resume'};
  const base=(AUDIO_EFFECTS as readonly string[]).includes(name)?`sfx-${name}`:name;const alternate=this.bridge?bridgeNames[name]:undefined;
  const cue=this.addFirst([`05f-sfx-${name}`,...(alternate?[`bridge42-${alternate}`,base]:[base])]);if(!cue)return;
  const weight=name==='tick'?.23:['dig','engine','hoist','install'].includes(name)?.46:alternate?.64:.78;
  if(this.cues.size>=8){const first=this.cues.keys().next().value as Sound|undefined;if(first){this.cues.delete(first);this.suspended.delete(first);first.destroy();}}
  this.cues.set(cue,weight);volume(cue,gain(preferences.effectsVolume,weight));
  cue.once('complete',()=>{this.cues.delete(cue);this.suspended.delete(cue);cue.destroy();});
  const rate=alternate&&name==='countdown'?1+Math.min(2,this.countdownPitch++)*.12:1;
  if(!cue.play({rate})){this.cues.delete(cue);cue.destroy();}
 }
 volume(music:number,effects:number):void{preferences.musicVolume=unit(music,preferences.musicVolume);preferences.effectsVolume=unit(effects,preferences.effectsVolume);savePreferences();this.sync();}
 private clearFade():void{this.fade?.stop();this.fade=undefined;this.old?.destroy();this.old=undefined;this.mix.value=1;}
 transition(name:MusicPhase):void{
  if(this.disposed)return;this.roundEnded=false;
  const keys=musicCandidates(name,this.bridge),target=keys.find(key=>this.scene.cache.audio.exists(key));
  if(!target||this.music?.key===target){this.sync();return;}
  const incoming=this.addFirst(keys,true);if(!incoming){this.sync();return;}
  this.clearFade();const previous=this.music;this.music=incoming;
  if(previous?.isPlaying&&this.canPlay&&preferences.musicEnabled){this.old=previous;this.mix.value=0;this.sync();this.fade=this.scene.tweens.add({targets:this.mix,value:1,duration:380,ease:'Sine.InOut',onUpdate:()=>this.mixVolumes(),onComplete:()=>{this.old?.destroy();this.old=undefined;this.fade=undefined;this.mix.value=1;this.mixVolumes();}});}else{previous?.destroy();this.sync();}
 }
 tension(active:boolean):void{if(this.music instanceof Phaser.Sound.WebAudioSound||this.music instanceof Phaser.Sound.HTML5AudioSound)this.music.setRate(active?1.035:1);}
 pause(paused:boolean):void{this.worldPaused=paused;if(paused){this.caption.hidden=true;for(const cue of this.cues.keys())if(cue.isPlaying){this.suspended.add(cue);cue.pause();}}else{for(const cue of this.suspended)if(cue.isPaused&&this.canPlay&&preferences.effectsEnabled)cue.resume();this.suspended.clear();}this.sync();}
 finishRound():void{this.tension(false);this.roundEnded=true;this.sync();}
 diagnostics():unknown{return{paused:this.worldPaused,sounds:[this.music,this.ambience,this.old,...this.cues.keys()].filter((s):s is Sound=>!!s).map(s=>({key:s.key,playing:s.isPlaying,paused:s.isPaused,seek:s instanceof Phaser.Sound.WebAudioSound?s.seek:null})),mix:{music:preferences.musicVolume,effects:preferences.effectsVolume,musicEnabled:preferences.musicEnabled,effectsEnabled:preferences.effectsEnabled},musicKey:this.music?.key??null,visualCues:preferences.visualCues};}
 destroy():void{this.disposed=true;this.scene.events.off('audio-preference',this.sync,this);this.scene.sound.off('unlocked',this.sync,this);document.removeEventListener('visibilitychange',this.visibility);this.captionTimer?.remove(false);this.caption.remove();this.clearFade();this.music?.destroy();this.music=undefined;this.ambience?.destroy();this.ambience=undefined;for(const cue of this.cues.keys())cue.destroy();this.cues.clear();this.suspended.clear();}
}
