import type Phaser from 'phaser';

const KEY = 'mopzania.visual.v1';
export interface Preferences { sound: boolean; reducedMotion: boolean;musicVolume:number;effectsVolume:number;musicEnabled:boolean;effectsEnabled:boolean }
const initial = (): Preferences => ({ sound: false, reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,musicVolume:.3,effectsVolume:.45,musicEnabled:true,effectsEnabled:true });
function read(): Preferences {
  try {
    const data: unknown = JSON.parse(localStorage.getItem(KEY) ?? 'null');
    if (data && typeof data === 'object' && 'sound' in data && 'reducedMotion' in data
      && typeof data.sound === 'boolean' && typeof data.reducedMotion === 'boolean') {const r=data as Partial<Preferences>;return{sound:data.sound,reducedMotion:data.reducedMotion,musicVolume:typeof r.musicVolume==='number'&&r.musicVolume>=0&&r.musicVolume<=1?r.musicVolume:.3,effectsVolume:typeof r.effectsVolume==='number'&&r.effectsVolume>=0&&r.effectsVolume<=1?r.effectsVolume:.45,musicEnabled:typeof r.musicEnabled==='boolean'?r.musicEnabled:true,effectsEnabled:typeof r.effectsEnabled==='boolean'?r.effectsEnabled:true};}
  } catch { /* Restricted storage must not prevent opening the visual preview. */ }
  return initial();
}
export const preferences = read();
export function savePreferences(): void {
  try { localStorage.setItem(KEY, JSON.stringify(preferences)); } catch { /* Session-only preferences remain usable. */ }
}
export function buttonSound(scene: Phaser.Scene): void {
  if (preferences.sound && preferences.effectsEnabled && !scene.sound.locked) scene.sound.play('inicio', { volume: 0.16 });
}
