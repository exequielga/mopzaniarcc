/** Pure mixer policy: no scene or browser dependency. */
export const MISSION_MUSIC = {
 'game-bridge':'bridge42-music','game-road':'05f-road','game-water':'05f-water','game-airport':'05f-airport',
} as const;
export const NEW_MUSIC = ['road','water','airport','construction','victory','results'] as const;
export const NEW_EFFECTS=['dig','engine','hoist','install','inauguration'] as const;
export type MusicPhase='menu'|'construction'|'victory'|'results'|keyof typeof MISSION_MUSIC;
export function musicCandidates(phase:MusicPhase,illustrated:boolean):string[]{
 if(phase.startsWith('game-'))return [...new Set([...(illustrated?[MISSION_MUSIC[phase as keyof typeof MISSION_MUSIC]]:[]),`music-${phase}`,'bridge42-music','music-theme'])];
 return [`05f-${phase}`,`music-${phase}`,'music-theme'];
}
export function unit(value:unknown,fallback:number):number{return typeof value==='number'&&Number.isFinite(value)?Math.max(0,Math.min(1,value)):fallback;}
export function gain(volume:number,weight:number,fade=1):number{return unit(volume,0)*unit(weight,0)*unit(fade,0);}
export const CUE_TEXT:Readonly<Record<string,string>>={go:'¡Comienza la aventura!',finish:'¡Tiempo terminado!',stamp:'✓ Requisito completo',combo:'¡Combo!', 'super-combo':'¡Súper combo!', 'power-magnet':'Imán activado', 'power-slow':'Tiempo lento', 'power-double':'Puntos dobles', 'power-shield':'Escudo activado','shield-impact':'Escudo protector', 'star-rain':'Lluvia de estrellas',review:'Revisión de requisitos',install:'Pieza instalada',inauguration:'¡Obra inaugurada!',record:'¡Nuevo récord!'};
