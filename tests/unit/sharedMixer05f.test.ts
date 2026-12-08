import {describe,it,expect} from 'vitest';
import {musicLevel,effectsLevel,recordingLevel,playAtLevel,syncLoop,type MixerSound} from '../../src/audio/SharedMixer';
class ResettingSound implements MixerSound{
 isPlaying=false;isPaused=false;volume=0;starts=0;
 play(config:{volume:number}){this.volume=config.volume;this.isPlaying=true;this.isPaused=false;this.starts++;return true;}
 pause(){this.isPaused=true;this.isPlaying=false;}
 resume(){this.isPaused=false;this.isPlaying=true;}
 setVolume(v:number){this.volume=v;}
}
describe('05-F-r6: mezcla estable y sin cambios por pantalla',()=>{
 it('conserva exactamente la preferencia de música y el margen fijo de efectos',()=>{for(const n of [0,.25,.6,1]){expect(musicLevel(n)).toBe(n);expect(effectsLevel(n)).toBeCloseTo(n*.75);expect(recordingLevel(n,.085)).toBeCloseTo(n*.75*.085);}});
 it('aplica el volumen desde la llamada play y no arranca de nuevo al sincronizar',()=>{const s=new ResettingSound();syncLoop(s,true,.65);expect(s.volume).toBe(.65);syncLoop(s,true,.65);expect(s.starts).toBe(1);syncLoop(s,true,.35);expect(s.volume).toBe(.35);expect(s.starts).toBe(1);});
 it('pausa, conserva nivel y reanuda sin reiniciar',()=>{const s=new ResettingSound();syncLoop(s,true,.65);syncLoop(s,false,.65);expect(s.isPaused).toBe(true);expect(s.volume).toBe(.65);syncLoop(s,false,.45);syncLoop(s,true,.45);expect(s.starts).toBe(1);expect(s.volume).toBe(.45);expect(s.isPlaying).toBe(true);});
 it('no reemplaza volumen cero por el valor inicial',()=>{const s=new ResettingSound();expect(playAtLevel(s,0)).toBe(true);expect(s.volume).toBe(0);});
});
