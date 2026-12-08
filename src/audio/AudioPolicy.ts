/** Scene-specific audio policy. Missing licensed audio stays silent. */
export const MISSION_MUSIC = {
 'game-bridge':'pro-bridge','game-road':'pro-road','game-water':'pro-water','game-airport':'pro-airport',
} as const;
export const NEW_MUSIC = ['bridge','road','water','airport','construction','victory','results'] as const;
export const NEW_EFFECTS = ["tap", "hover", "tick", "toggle", "pause", "resume", "correct", "correct-alt", "go", "error", "review", "shield", "stamp", "dig", "install", "power", "combo", "super-combo", "record", "inauguration", "finish", "engine", "water", "hoist", "wind"] as const;
export type MusicPhase='menu'|'construction'|'victory'|'results'|keyof typeof MISSION_MUSIC;
export function musicCandidates(phase:MusicPhase,_illustrated=true):string[]{
 if(phase==='victory')return ['pro-victory-r5'];
 if(phase==='results')return ['pro-encourage-r5'];
 return [phase.startsWith('game-')?MISSION_MUSIC[phase as keyof typeof MISSION_MUSIC]:`pro-${phase}`];
}
const EFFECT_MAP:Readonly<Record<string,typeof NEW_EFFECTS[number]>>={button:'tap',countdown:'tick',go:'go',pause:'pause',resume:'resume',finish:'finish',star:'power',tick:'tick',review:'review',stamp:'stamp',install:'install',inauguration:'inauguration',record:'record',hoist:'hoist',dig:'dig',engine:'engine',water:'water','power-magnet':'power','power-slow':'power','power-double':'power','power-shield':'power','shield-impact':'shield','star-rain':'combo','super-combo':'super-combo',acierto:'correct',error:'error',combo:'combo'};
export function effectKey(event:string,variant=0):string|undefined{
 const id=event==='acierto'&&variant%2===1?'correct-alt':EFFECT_MAP[event];return id?`pro-sfx-${id}`:undefined;
}
export function ambienceKey(kind:'water'|'wind'):string|undefined{return `pro-sfx-${kind}`;}
export function cueInterval(name:string):number{return ['combo','super-combo','engine','dig','hoist','install'].includes(name)?500: name==='tick'||name==='countdown'?300:110;}
export function cueWeight(name:string):number{return name==='tick'||name==='countdown'?.22:['dig','engine','hoist','install'].includes(name)?.44:['combo','super-combo','record','inauguration'].includes(name)?.65:.53;}
export function unit(value:unknown,fallback:number):number{return typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback;}
export function gain(volume:number,weight:number,fade=1):number{return unit(volume,0)*unit(weight,0)*unit(fade,0);}
export const CUE_TEXT:Readonly<Record<string,string>>={go:'¡Comienza la aventura!',finish:'¡Tiempo terminado!',stamp:'✓ Requisito completo',combo:'¡Combo!', 'super-combo':'¡Súper combo!', 'power-magnet':'Imán activado', 'power-slow':'Tiempo lento', 'power-double':'Puntos dobles', 'power-shield':'Escudo activado','shield-impact':'Escudo protector', 'star-rain':'Lluvia de estrellas',review:'Revisión de requisitos',install:'Pieza instalada',inauguration:'¡Obra inaugurada!',record:'¡Nuevo récord!'};
