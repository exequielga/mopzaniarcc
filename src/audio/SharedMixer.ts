import {unit} from './AudioPolicy';
/** Same gains in every screen. Only preferences change the channel level.
 * The fixed effects headroom and per-recording balance are not scene ducking. */
export const EFFECTS_HEADROOM=.75;
export const musicLevel=(setting:number):number=>unit(setting,0);
export const effectsLevel=(setting:number):number=>unit(setting,0)*EFFECTS_HEADROOM;
export const recordingLevel=(setting:number,balance:number):number=>effectsLevel(setting)*unit(balance,0);
export interface MixerSound {
 readonly isPlaying:boolean;readonly isPaused:boolean;
 play(config:{volume:number}):boolean;pause():unknown;resume():unknown;
 setVolume?(value:number):unknown;
 readonly volumeNode?:{readonly gain:{value:number}};
}
export function applyLevel(sound:MixerSound|undefined,level:number):void{
 sound?.setVolume?.(level);
 // Phaser schedules the gain at time zero. Chrome does not recompute a
 // disconnected (paused) graph, so also update the AudioParam's intrinsic
 // value. Configuration, paused diagnostics and the next source agree.
 if(sound?.volumeNode)sound.volumeNode.gain.value=level;
}
/** Phaser play can restore the original config; set the volume in the actual
 * play call as well as on the live instance. No volume-zero startup. */
export function playAtLevel(sound:MixerSound,level:number):boolean{
 const ok=sound.play({volume:level});if(ok)applyLevel(sound,level);return ok;
}
export function syncLoop(sound:MixerSound|undefined,wanted:boolean,level:number):void{
 if(!sound)return;
 if(!wanted){if(sound.isPlaying)sound.pause();applyLevel(sound,level);return;}
 if(sound.isPaused){sound.resume();applyLevel(sound,level);}
 else if(!sound.isPlaying)playAtLevel(sound,level);
 else applyLevel(sound,level);
}
export function measuredLevel(sound:unknown):number|null{
 if(!sound||typeof sound!=='object'||!('volume' in sound)||typeof sound.volume!=='number')return null;
 return sound.volume;
}
