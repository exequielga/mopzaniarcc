import {describe,it,expect} from 'vitest';
import {musicCandidates,gain,unit,NEW_MUSIC,NEW_EFFECTS,effectKey,ambienceKey} from '../../src/audio/AudioPolicy';
describe('05-F política de audio',()=>{
 it('separa cuatro obras sin fallback incorrecto',()=>{const keys=['game-bridge','game-road','game-water','game-airport'] as const;expect(new Set(keys.map(k=>musicCandidates(k,true)[0])).size).toBe(4);for(const k of keys)expect(musicCandidates(k,true)).toHaveLength(1);});
 it('usa temas específicos de construcción, victoria y resultado',()=>{for(const k of ['construction','victory','results'] as const){expect(musicCandidates(k,true)[0]).toBe(k==='victory'?'pro-victory-r5':k==='results'?'pro-encourage-r5':'pro-construction');expect(NEW_MUSIC).toContain(k);}});
 it('normaliza la ganancia y conserva volumen cero',()=>{expect(unit(-1,.3)).toBe(0);expect(unit(Infinity,.3)).toBe(.3);expect(unit(2,.3)).toBe(1);expect(gain(.8,.5,.5)).toBe(.2);expect(gain(0,1)).toBe(0);});
 it('registra efectos licenciados y no recupera síntesis antigua',()=>{expect(NEW_EFFECTS).toContain('engine');expect(effectKey('acierto',0)).not.toBe(effectKey('acierto',1));expect(effectKey('unknown')).toBeUndefined();expect(ambienceKey('wind')).toBe('pro-sfx-wind');});
});
