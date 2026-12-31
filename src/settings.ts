import {effectsProfile,type EffectsProfile} from './arcade/JuiceModel';
import type Phaser from 'phaser';
import {unit} from './audio/AudioPolicy';
import {effectsLevel} from './audio/SharedMixer';
import './audio/audio-accessibility.css';
const KEY='mopzania.visual.v1';
export interface Preferences {effectsProfile?:EffectsProfile;sound:boolean;reducedMotion:boolean;musicVolume:number;effectsVolume:number;musicEnabled:boolean;effectsEnabled:boolean;highContrast:boolean;visualCues:boolean}
const initial=():Preferences=>({effectsProfile:'auto',sound:false,reducedMotion:window.matchMedia('(prefers-reduced-motion: reduce)').matches,musicVolume:.3,effectsVolume:.45,musicEnabled:true,effectsEnabled:true,highContrast:false,visualCues:false});
function read():Preferences{
 const d=initial();try{const raw:unknown=JSON.parse(localStorage.getItem(KEY)??'null');if(!raw||typeof raw!=='object')return d;const r=raw as Partial<Preferences>;
 return {...d,effectsProfile:effectsProfile(r.effectsProfile),sound:typeof r.sound==='boolean'?r.sound:d.sound,reducedMotion:typeof r.reducedMotion==='boolean'?r.reducedMotion:d.reducedMotion,musicVolume:unit(r.musicVolume,d.musicVolume),effectsVolume:unit(r.effectsVolume,d.effectsVolume),musicEnabled:typeof r.musicEnabled==='boolean'?r.musicEnabled:true,effectsEnabled:typeof r.effectsEnabled==='boolean'?r.effectsEnabled:true,highContrast:r.highContrast===true,visualCues:r.visualCues===true};}catch{return d;}
}
export const preferences=read();
let temporaryBackup:Preferences|undefined;
export function temporaryPreferences(overrides:Partial<Preferences>):void{temporaryBackup??={...preferences};Object.assign(preferences,overrides);applyAccessibility();}
export function restorePreferences():void{if(!temporaryBackup)return;Object.assign(preferences,temporaryBackup);temporaryBackup=undefined;applyAccessibility();}
function applyAccessibility():void{document.documentElement.classList.toggle('a11y-contrast',preferences.highContrast);document.documentElement.classList.toggle('a11y-reduced',preferences.reducedMotion);document.querySelector('#ui')?.classList.toggle('reduced-motion',preferences.reducedMotion);}
applyAccessibility();
export function savePreferences():void{applyAccessibility();if(temporaryBackup)return;try{localStorage.setItem(KEY,JSON.stringify(preferences));}catch{/* Session only. */}}
export function buttonSound(scene:Phaser.Scene):void{if(preferences.sound&&preferences.effectsEnabled&&!scene.sound.locked&&scene.cache.audio.exists('pro-sfx-tap'))scene.sound.play('pro-sfx-tap',{volume:effectsLevel(preferences.effectsVolume)});}

