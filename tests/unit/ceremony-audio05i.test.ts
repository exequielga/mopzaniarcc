import {it,expect,vi} from 'vitest';
vi.mock('phaser',()=>({default:{Sound:{WebAudioSound:class{}}}}));
vi.mock('../../src/settings',()=>({preferences:{sound:true,musicEnabled:true,effectsEnabled:true,musicVolume:.6,effectsVolume:.4,visualCues:false},savePreferences:()=>{}}));
import {AudioSystem} from '../../src/systems/AudioSystem';
it('crossfades only on request, preserves channel gain and suspends both tracks',()=>{
 vi.stubGlobal('document',{hidden:false,addEventListener(){},removeEventListener(){},querySelector:()=>({append(){}}),createElement:()=>({hidden:true,setAttribute(){},remove(){}})});
 const sounds:any[]=[];let tween:any;
 const scene:any={cache:{audio:{exists:()=>true}},events:{on(){},off(){}},sound:{locked:false,mute:false,on(){},off(){},add(key:string,config:any){const s={key,volume:config.volume,isPlaying:false,isPaused:false,destroyed:false,setVolume(n:number){this.volume=n;},play(c:any){this.volume=c.volume;this.isPlaying=true;return true;},pause(){this.isPlaying=false;this.isPaused=true;},resume(){this.isPlaying=true;this.isPaused=false;},destroy(){this.destroyed=true;this.isPlaying=false;}};sounds.push(s);return s;}},tweens:{add(config:any){tween=config;return{remove(){}};}}};
 const audio=new AudioSystem(scene,'wind',true,'construction');audio.start();const original=sounds[0];audio.transition('victory',180);expect(original.volume).toBe(.6);
 const incoming=sounds.at(-1);expect(incoming.volume).toBe(0);tween.targets.progress=.4;tween.onUpdate();expect(original.volume+incoming.volume).toBeCloseTo(.6);
 audio.volume(.8,.4);expect(original.volume+incoming.volume).toBeCloseTo(.8);audio.pause(true);expect(original.isPlaying).toBe(false);expect(incoming.isPlaying).toBe(false);audio.pause(false);expect(original.isPlaying).toBe(true);expect(incoming.isPlaying).toBe(true);
 tween.targets.progress=1;tween.onComplete();expect(original.destroyed).toBe(true);expect(incoming.volume).toBe(.8);audio.transition('victory');expect(incoming.destroyed).toBe(false);audio.destroy();expect(incoming.destroyed).toBe(true);vi.unstubAllGlobals();
});
