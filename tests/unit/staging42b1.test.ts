import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {stagingManifest,stagingPose,STAGING_TARGETS} from '../../src/bridge42b/CrewStaging';
describe('complete-body staff choreography before construction',()=>{
 it('loads reviewed whole-pose atlases whose native sources still match',()=>{
  const m=JSON.parse(readFileSync('public/assets/bridge42b1/staging.json','utf8'));expect(m.frames).toHaveLength(24);
  for(const p of m.pages){expect(existsSync('public/'+p.image)).toBe(true);expect(existsSync('public/'+p.data)).toBe(true);expect(createHash('sha256').update(readFileSync(p.source)).digest('hex')).toBe(p.sourceSHA256);}
  for(const f of m.frames){expect(f.visibleBounds[1]).toBeGreaterThan(0);expect(f.visibleBounds[3]).toBeLessThanOrEqual(366);expect(f.ppe.helmetPixels).toBeGreaterThan(70);expect(f.ppe.vestPixels).toBeGreaterThan(70);expect(f.ppe.bootPixels).toBeGreaterThan(70);}
  expect(stagingManifest.clips.a.frames).toHaveLength(12);expect(stagingManifest.clips.b.frames).toHaveLength(12);
 });
 it('walks the three distinct staff onto clear soil, without teleporting or rigid pose translation',()=>{
  for(const [role,start]of [['a',1300],['b',1395],['c',1224]]as const){let prior=stagingPose(role,0,start);const seen=new Set<string>();for(let time=20;time<=6500;time+=20){const p=stagingPose(role,time,start);expect(p.x).toBeLessThanOrEqual(prior.x);expect(Math.abs(p.x-prior.x)).toBeLessThanOrEqual(1.601);expect(p.y).toBe(STAGING_TARGETS[role].y);if(p.walking)seen.add(p.frame);prior=p;}expect(prior.x).toBe(STAGING_TARGETS[role].x);expect(prior.walking).toBe(false);expect(seen.size).toBeGreaterThan(8);}
 });
});
