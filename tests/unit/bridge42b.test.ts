import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {matchesPreservedMenuContent} from '../helpers/preservation';
import {gameplayConfig} from '../../src/gameplay/config';
import {bridgeSpawnPlan} from '../../src/bridge42b/spawn';
import {CATEGORIES} from '../../src/gameplay/types';
const config=gameplayConfig(JSON.parse(readFileSync('public/data/gameplay.json','utf8')));
const manifest=JSON.parse(readFileSync('public/assets/bridge42b/manifest.json','utf8'));
describe('Bridge 4.2-B presentation contract',()=>{
 it('keeps protected menu art and rules outside authorized UI/input changes',()=>{
  const baseline=JSON.parse(readFileSync('docs/reconstruction/bridge-4-2b/BASELINE.json','utf8'));
  const correctedMenuFiles=['src/menu/MenuWorld.ts','src/menu/assets.ts','src/menu/manifest.generated.json','public/assets/menu42a/manifest.json','src/menu/MenuInterface.ts','src/menu/MenuAudio.ts'];
  //5.1 explicitly centralizes keyboard/pause input. WorldPauseSystem no longer
  // owns a duplicate keyboard controller; its actual freeze/resume is tested
  // in browser. Every art byte is additionally protected by the5.1 baseline.
  const authorizedInput51=['src/systems/WorldPauseSystem.ts'];
  const paths=Object.keys(baseline).filter(p=>!correctedMenuFiles.includes(p)&&!authorizedInput51.includes(p)&&(p.startsWith('src/menu/')||p.startsWith('public/assets/menu42a/')||['src/scenes/Menu.ts','src/gameplay/ScoreSystem.ts','src/gameplay/CollisionSystem.ts','src/systems/WorldPauseSystem.ts','src/construction/ConstructionSystem.ts'].includes(p)));
  expect(paths.length).toBeGreaterThan(20);
  for(const p of paths)expect(matchesPreservedMenuContent(p,baseline[p]),p).toBe(true);
 });
 it('uses complete replacement catch poses, stable whole-frame size and measured openings',()=>{
  expect(manifest.clips.catch.frames).toHaveLength(12);expect(manifest.clips.catch.fps).toBe(30);
  for(const f of manifest.frames.filter((f:{key:string})=>f.key.startsWith('hero-'))){
   expect(f.basket.width).toBeGreaterThan(35);expect(f.basket.y).toBeGreaterThan(200);expect(f.basket.y).toBeLessThan(f.visibleBounds[3]);
   expect(f.basket.width).toBeLessThanOrEqual(80);expect(f.apertureMeasurement).toBeTruthy();
   expect(f.visibleBounds[3]-f.visibleBounds[1]).toBeGreaterThan(210);expect(f.visibleBounds[3]-f.visibleBounds[1]).toBeLessThan(270);
   expect(f.visibleBounds[0]).toBeGreaterThan(0);expect(f.visibleBounds[1]).toBeGreaterThan(0);expect(f.visibleBounds[2]).toBeLessThan(384);expect(f.visibleBounds[3]).toBeLessThan(384);
  }
  const idle=manifest.frames.find((f:{key:string})=>f.key==='hero-idle-07').basket,receiving=manifest.frames.find((f:{key:string})=>f.key==='hero-catch-03').basket;
  expect(idle.y).toBeGreaterThanOrEqual(284);expect(idle.y).toBeLessThanOrEqual(294);expect(receiving.y).toBeGreaterThanOrEqual(264);expect(receiving.y).toBeLessThanOrEqual(274);
  for(const clip of ['idle','blink','start','run-right','run-left','stop','turn','catch','special','hit','recover','celebrate'])expect(manifest.clips[clip]).toBeTruthy();
 });
 it('never ships rejected haze or truck perspectives in a production clip',()=>{
  expect(manifest.clips.drive.frames).toHaveLength(4);
  expect(manifest.pages.every((p:{image:string})=>!p.image.includes('recover-v2')&&!p.image.includes('walk-v1'))).toBe(true);
 });
 it('plans reachable lanes, diverse early objects and at least four chances per category across 200 seeds',()=>{
  for(let seed=0;seed<200;seed++){
   const p=bridgeSpawnPlan(config,seed);expect(p).toEqual(bridgeSpawnPlan(config,seed));
   expect(p.some(e=>e.arrivalAt<12000&&!CATEGORIES.includes(e.kind as typeof CATEGORIES[number]))).toBe(true);
   for(const category of CATEGORIES)expect(p.filter(e=>e.kind===category).length,`${seed}:${category}`).toBeGreaterThanOrEqual(4);
   const ordered=[...p].sort((a,b)=>a.arrivalAt-b.arrivalAt);
   ordered.forEach((e,i)=>{expect(e.spawnAt).toBeLessThan(e.arrivalAt);expect(e.arrivalAt).toBeLessThan(60000);if(i)expect(Math.abs(e.x-ordered[i-1]!.x)).toBeLessThanOrEqual(240);});
  }
 });
});
