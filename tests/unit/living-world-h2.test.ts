import {describe,it,expect} from 'vitest';
import {LIVING_DESIGN,advanceLivingClock,birdPose,planePose,windPose,dustPose,ripplePose,wrap} from '../../src/artistic/LivingWorldH2Model';
describe('05-H.2 Living Worlds',()=>{
 it('differentiates all missions',()=>{
  expect(Object.keys(LIVING_DESIGN)).toEqual(['bridge','road','water','airport']);
  expect(LIVING_DESIGN.bridge.dust).toBeNull();expect(LIVING_DESIGN.road.dust).toEqual([690,748]);
  expect(LIVING_DESIGN.water.wind).toBe('seed');expect(LIVING_DESIGN.airport.birds).toBe(0);
 });
 it('freezes pause and reduced motion; clamps abnormal frames',()=>{
  expect(advanceLivingClock(100,16,true,false)).toBe(116);expect(advanceLivingClock(100,4000,true,false)).toBe(200);
  expect(advanceLivingClock(100,16,false,false)).toBe(100);expect(advanceLivingClock(100,16,true,true)).toBe(100);
  expect(advanceLivingClock(100,NaN,true,false)).toBe(100);expect(wrap(-1,10)).toBe(9);
 });
 it('moves across time on a pixel grid with bounded visibility',()=>{
  for(const t of [0,300,5000,15000,60000]){
   const b=birdPose(t,1,'water'),p=planePose(t),w=windPose(t,2),d=dustPose(t,1),r=ripplePose(t,0);
   expect(Math.abs(b.x%2)).toBe(0);expect(b.wing).toBeGreaterThanOrEqual(0);expect(b.wing).toBeLessThan(4);
   for(const value of [p.alpha,w.alpha,d.alpha,r.alpha]){expect(value).toBeGreaterThanOrEqual(0);expect(value).toBeLessThanOrEqual(1);}
  }
  expect(birdPose(0,0,'bridge')).not.toEqual(birdPose(5000,0,'bridge'));
  expect(planePose(0).x).not.toBe(planePose(5000).x);expect(planePose(12500).alpha).toBe(0);
 });
});
