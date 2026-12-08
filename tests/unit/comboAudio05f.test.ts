import {describe,it,expect} from 'vitest';
import {comboRewardKey,resolveComboReward,playCaptureStamp} from '../../src/audio/ComboAudioPolicy';
describe('05-F-r4 combos',()=>{
 it('distingue combo y súper combo de la captura y del error',()=>{expect(comboRewardKey('combo')).toBe('reward-sfx-combo');expect(comboRewardKey('super-combo')).toBe('reward-sfx-super-combo');for(const e of ['acierto','error','stamp','power-magnet','star'])expect(comboRewardKey(e)).toBeUndefined();});
 it('nunca vuelve a reproducir el jingle antiguo ni un error',()=>{expect(resolveComboReward('combo',k=>k==='pro-sfx-combo'||k==='pro-sfx-error')).toBeUndefined();expect(resolveComboReward('combo',k=>k==='pro-sfx-correct')).toBe('pro-sfx-correct');expect(resolveComboReward('super-combo',()=>true)).toBe('reward-sfx-super-combo');});
 it('no superpone golpe de sello al combo',()=>{expect(playCaptureStamp(true,true)).toBe(false);expect(playCaptureStamp(true,false)).toBe(true);expect(playCaptureStamp(false,false)).toBe(false);});
});
