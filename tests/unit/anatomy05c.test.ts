import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {ceremonyShadowPoint,reviewedStandingRecognition,type GroundingPose} from '../../src/artistic/AnatomicalGrounding';
const water=JSON.parse(readFileSync('public/assets/water45/ceremony.json','utf8')) as {actors:{id:string;scale:number;position:[number,number];poses:GroundingPose[]}[]};
const hero=water.actors.find(a=>a.id==='hero')!;
describe('05-C.1: reviewed anatomical grounding',()=>{
 it('targets exactly the twelve inspected standing recognition poses',()=>{
  const poses=hero.poses.filter(reviewedStandingRecognition);expect(poses.map(p=>p.id)).toEqual(Array.from({length:12},(_,i)=>`hero-${String(72+i).padStart(3,'0')}`));
 });
 it('projects shadow to feet while preserving the authored faucet anchor and x contact',()=>{
  for(const p of hero.poses.filter(reviewedStandingRecognition)){
   const [x,y]=ceremonyShadowPoint('hero',p,hero.position,hero.scale),s=hero.scale*p.drawingScale;
   expect(x).toBeCloseTo(hero.position[0]+(p.groundContactX-p.pivot[0])*s,8);
   expect(y).toBeCloseTo(hero.position[1]+(488-p.pivot[1])*s,8);expect(y-hero.position[1]).toBeGreaterThan(25);expect(y).toBeLessThan(1080);
  }
 });
 it('preserves earlier action, airborne and other actor ground projections',()=>{
  for(const a of water.actors)for(const p of a.poses){if(a.id==='hero'&&reviewedStandingRecognition(p))continue;expect(ceremonyShadowPoint(a.id,p,a.position,a.scale)[1]).toBe(a.position[1]);}
 });
 it('does not reuse a calibration after a changed pose registration',()=>{
  const p=hero.poses.find(reviewedStandingRecognition)!;expect(reviewedStandingRecognition({...p,bounds:[...p.bounds.slice(0,3),487] as unknown as GroundingPose['bounds']})).toBe(false);
 });
});
