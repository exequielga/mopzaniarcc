import {describe,it,expect} from 'vitest';
import {captureStyle,comboTier,VisualBudget,visualDelta,finalTier,powerWarning,POWER_COLORS,VISUAL_LIMITS,type CaptureCue} from '../../src/arcade/JuiceModel';
const cue=(overrides:Partial<CaptureCue>={}):CaptureCue=>({kind:'profesionales',streak:1,combo:false,protectedHit:false,bonus:false,bad:false,...overrides});
describe('05-G: visual policy does not modify scoring',()=>{
 it('matches the real 3, 6, 10, 15 streak milestones, never a fabricated multiplier',()=>{
  expect([0,2,3,5,6,9,10,14,15,20].map(comboTier)).toEqual([0,0,1,1,2,2,3,3,4,4]);
  const styles=[3,6,10,15].map(streak=>captureStyle(cue({streak,combo:true})));
  expect(styles.map(s=>s.tier)).toEqual([1,2,3,4]);expect(styles.map(s=>s.count)).toEqual([10,12,14,16]);
  expect(captureStyle(cue({streak:15,combo:false})).tone).toBe('requirement');
 });
 it('distinguishes positive captures, bonuses, mistakes, shield and all powers',()=>{
  expect(captureStyle(cue({kind:'banana',bad:true,streak:15,combo:true})).tone).toBe('warning');
  expect(captureStyle(cue({kind:'banana',bad:true,protectedHit:true})).tone).toBe('shield');
  expect(captureStyle(cue({kind:'estrella'})).tone).toBe('star');expect(captureStyle(cue({bonus:true})).tone).toBe('extra');
  expect(new Set((['profesionales','experiencia','recursos','documentos'] as const).map(kind=>captureStyle(cue({kind})).color)).size).toBe(4);
  for(const kind of ['power-magnet','power-slow','power-double','power-shield'] as const){const style=captureStyle(cue({kind}));expect(style.tone).toBe('power');expect(style.color).toBe(POWER_COLORS[kind]);}
 });
 it('limits burst counts with hysteresis and ignores invalid or extreme deltas',()=>{
  const b=new VisualBudget();for(let i=0;i<13;i++)b.update(30,100);expect(b.reduced).toBe(false);b.update(30,100);expect(b.reduced).toBe(true);expect(b.maxBursts).toBe(VISUAL_LIMITS.reducedBursts);expect(b.count(100)).toBe(7);
  for(let i=0;i<29;i++)b.update(60,100);expect(b.reduced).toBe(true);b.update(60,100);expect(b.reduced).toBe(false);expect(b.count(100)).toBe(16);
  expect([NaN,-10,0,16,9999].map(visualDelta)).toEqual([0,0,0,16,100]);
 });
 it('uses only the real remaining time for final stretch and power warnings',()=>{
  expect([10001,10000,3001,3000,1,0].map(finalTier)).toEqual(['none','final','final','critical','critical','none']);
  expect([2001,2000,1,0].map(powerWarning)).toEqual([false,true,true,false]);
 });
});
