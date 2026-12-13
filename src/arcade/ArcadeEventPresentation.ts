import {comboTier} from './JuiceModel';
import type {EffectSound} from '../systems/AudioSystem';
export interface EventPresentation {priority:number;duration:number;intensity:number;zone:'capture'|'headline';sound?:EffectSound;reduced:'still';}
/** Shared event policy. No spawn, scoring, capture or reward authority. */
export const EVENT_PRESENTATIONS={
 'game-over':{priority:120,duration:1100,intensity:4,zone:'headline',reduced:'still'},
 'stage-complete':{priority:110,duration:4200,intensity:4,zone:'headline',sound:'stamp',reduced:'still'},
 'team-complete':{priority:100,duration:2400,intensity:4,zone:'headline',reduced:'still'},
 'last-life':{priority:90,duration:1800,intensity:3,zone:'headline',reduced:'still'},
 'life-lost':{priority:85,duration:1400,intensity:2,zone:'headline',reduced:'still'},
 'requirement-rush':{priority:75,duration:1800,intensity:3,zone:'headline',sound:'go',reduced:'still'},
 'star-rain':{priority:75,duration:1900,intensity:3,zone:'headline',sound:'star-rain',reduced:'still'},
 'final-rush':{priority:55,duration:1800,intensity:3,zone:'headline',reduced:'still'},
 requirement:{priority:45,duration:1200,intensity:1,zone:'capture',reduced:'still'},
} as const satisfies Record<string,EventPresentation>;
export function comboPresentation(streak:number,multiplier:number){
 const tier=comboTier(streak),name=['RACHA','¡COMBO!','¡SUPER COMBO!','¡MEGA COMBO!','¡COMBO IMPARABLE!'][tier]!;
 return{tier,name,multiplier,priority:65+tier,duration:1450,intensity:tier,sound:(tier>=3?'super-combo':'combo') as EffectSound};
}
