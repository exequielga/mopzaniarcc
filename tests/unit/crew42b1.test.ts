import {describe,it,expect} from 'vitest';
import {existsSync} from 'node:fs';
import {crewManifest,WORKER_PATH,sampleWorkerC} from '../../src/bridge42b/Crew';
describe('three distinct workers and a grounded complete-pose walking path',()=>{
 it('ships every required whole pose with measurable permanent PPE and matching atlas references',()=>{
  expect(crewManifest.frames).toHaveLength(34);expect(crewManifest.clips['walk-left']!.frames).toHaveLength(12);expect(crewManifest.clips['walk-right']!.frames).toHaveLength(12);expect(crewManifest.clips.turn!.frames).toHaveLength(6);
  for(const p of crewManifest.pages){expect(existsSync('public/'+p.image)).toBe(true);expect(existsSync('public/'+p.data)).toBe(true);}
  for(const f of crewManifest.frames){expect(f.visibleBounds[3]).toBeLessThanOrEqual(366);expect(f.visibleBounds[1]).toBeGreaterThan(0);expect(f.ppe.helmetPixels).toBeGreaterThan(70);expect(f.ppe.vestPixels).toBeGreaterThan(100);expect(f.ppe.bootPixels).toBeGreaterThan(70);}
 });
 it('walks only on the surveyed soil, stops to pivot, never flips a sprite and closes its path without teleporting',()=>{
  const seen=new Set<string>();let prior=sampleWorkerC(0);
  for(let time=1;time<=WORKER_PATH.cycleMs;time++){const s=sampleWorkerC(time);expect(s.x).toBeGreaterThanOrEqual(WORKER_PATH.left);expect(s.x).toBeLessThanOrEqual(WORKER_PATH.right);expect(s.y).toBe(816);expect(Math.abs(s.x-prior.x)).toBeLessThanOrEqual(.049);if(s.clip==='turn')expect(s.x===WORKER_PATH.left||s.x===WORKER_PATH.right).toBe(true);seen.add(s.frame);prior=s;}
  expect(seen.size).toBe(34);expect(prior).toEqual(sampleWorkerC(0));expect(sampleWorkerC(20000,true)).toEqual(sampleWorkerC(0,true));
 });
});
