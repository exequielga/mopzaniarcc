import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateWaterCeremony} from '../../src/water45/CeremonyModel';
import {CinemaClock,validateCinemaManifest} from '../../src/bridge42b/CinemaClock';
const source=JSON.parse(readFileSync('public/assets/water45/ceremony.json','utf8'));
const copy=()=>structuredClone(source);
describe('agua: dibujos completos y secuencia verificable',()=>{
 it('construye en60 escenas completas únicas, ocho etapas y11.040ms, reutilizando el maestro final',()=>{
  const m=validateCinemaManifest(JSON.parse(readFileSync('public/assets/water45/manifest.json','utf8')));
  expect(m.sceneId).toBe('water');expect(m.frames).toHaveLength(60);expect(new Set(m.frames.map(f=>f.sha256)).size).toBe(60);expect(new Set(m.frames.map(f=>f.stage)).size).toBe(8);expect(m.frames.reduce((sum,f)=>sum+f.holdMs,0)).toBe(11040);expect(m.frames.at(-1)!.path).toBe('assets/water45/master.webp');
  for(const frame of m.frames)expect(createHash('sha256').update(readFileSync('public/'+frame.path)).digest('hex')).toBe(frame.sha256);
 });
 it('publica actores completos locales, únicos, con sus atlas nativos íntegros',()=>{
  const m=validateWaterCeremony(source);expect(m.actors.map(a=>[a.id,a.poses.length])).toEqual([['hero',84],['child',21],['community',12]]);
  for(const page of m.pages){expect(createHash('sha256').update(readFileSync('public/'+page.image)).digest('hex')).toBe(page.sha256);const atlas=JSON.parse(readFileSync('public/'+page.data,'utf8'));expect(atlas.meta.size).toEqual({w:page.width,h:page.height});for(const actor of m.actors)for(const pose of actor.poses.filter(p=>p.page===page.key)){const frame=atlas.frames[pose.frame];expect(frame.rotated).toBe(false);expect(frame.trimmed).toBe(false);expect(pose.bounds[2]).toBeLessThanOrEqual(frame.sourceSize.w);expect(pose.bounds[3]).toBeLessThanOrEqual(frame.sourceSize.h);}}
 });
 it('no cierra la llave ni termina la ceremonia antes de completar el beneficio',()=>{
  const m=validateWaterCeremony(source),hero=m.actors[0]!,child=m.actors[1]!,clock=new CinemaClock(hero.poses,hero.poses.at(-1)!.id);
  for(let i=0;i<24;i++){expect(clock.requestedIndex).toBe(i);clock.acknowledgeDraw(i);clock.update(hero.poses[i]!.holdMs,0);}
  for(let i=0;i<20;i++)clock.update(1000,0);
  expect(clock.requestedIndex).toBe(23);expect(clock.done).toBe(false);expect(clock.displayedFrames).toHaveLength(24);
  const benefit=new CinemaClock(child.poses,child.poses.at(-1)!.id);
  for(let i=0;i<child.poses.length;i++){benefit.acknowledgeDraw(i);benefit.update(child.poses[i]!.holdMs,7);}
  expect(benefit.done).toBe(true);clock.update(0,1);
  for(let i=24;i<hero.poses.length;i++){clock.acknowledgeDraw(i);clock.update(hero.poses[i]!.holdMs,1);}
  expect(clock.done).toBe(true);expect(clock.displayedFrames).toHaveLength(84);
 });
 it('exige el último dibujo de la medalla y su permanencia real',()=>{
  const hero=validateWaterCeremony(source).actors[0]!,clock=new CinemaClock(hero.poses,hero.poses.at(-1)!.id);
  for(let i=0;i<hero.poses.length-1;i++){clock.acknowledgeDraw(i);clock.update(hero.poses[i]!.holdMs,7);}
  clock.update(100000,7);expect(clock.done).toBe(false);
  const last=hero.poses.at(-1)!;clock.acknowledgeDraw(hero.poses.length-1);clock.update(last.holdMs-1,7);expect(clock.done).toBe(false);clock.update(1,7);expect(clock.done).toBe(true);
 });
 it.each(['remote','incomplete','pulse','order'])('rechaza manifiesto inválido: %s',kind=>{
  const bad=copy();
  if(kind==='remote')bad.pages[0].image='https://example.invalid/asset.webp';
  if(kind==='incomplete')bad.actors[0].poses.pop();
  if(kind==='pulse')bad.actors[0].poses[1].drawingScale+=.01;
  if(kind==='order')bad.actors[0].poses[0].phase='recognition';
  expect(()=>validateWaterCeremony(bad)).toThrow();
 });
});
