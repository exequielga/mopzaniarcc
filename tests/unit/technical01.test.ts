import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {resolveWaterTimeline,waterLoopPoses} from '../../src/water45/CeremonyTimeline';
import {validateWaterCeremony} from '../../src/water45/CeremonyModel';
import {VictoryPoseLoop} from '../../src/animation/VictoryPoseLoop';
import {resultRecognitions} from '../../src/progression/RecognitionSystem';
import {ProgressionSystem} from '../../src/progression/ProgressionSystem';
import {StorageAdapter} from '../../src/progression/StorageAdapter';
import type {RoundResult} from '../../src/missions/MissionFlow';
const manifest=()=>validateWaterCeremony(JSON.parse(readFileSync('public/assets/water45/ceremony.json','utf8')));
const round=(missionId:string,complete=true):RoundResult=>({missionId,complete,score:6500,maxCombo:18,catches:12,mistakes:0,requirements:{profesionales:3,experiencia:3,recursos:3,documentos:3},targets:{profesionales:3,experiencia:3,recursos:3,documentos:3},durationMs:60000,seed:42,powerUpsUsed:[],protectedHits:0,events:[]});
describe('01: hitos, ciclos y reconocimientos',()=>{
 it('preserva los siete hitos de los dibujos verificados, incluso al reorganizar el atlas',()=>{
  const hero=manifest().actors.find(a=>a.id==='hero')!;
  const before=resolveWaterTimeline(hero);
  expect([...before]).toEqual([['hero-006','opening'],['hero-013','first-drops'],['hero-018','benefit'],['hero-024','care'],['hero-028','flow-stopped'],['hero-030','celebration'],['hero-066','recognition']]);
  expect([...resolveWaterTimeline({...hero,poses:hero.poses.map(p=>({...p,page:'repacked',frame:'new-'+p.id}))})]).toEqual([...before]);
  expect(()=>resolveWaterTimeline({...hero,poses:hero.poses.filter(p=>p.id!=='hero-013')})).toThrow();
 });
 it('el reposo comienza en el dibujo final y utiliza sólo dibujos completos existentes',()=>{
  const hero=manifest().actors.find(a=>a.id==='hero')!,poses=waterLoopPoses(hero),loop=new VictoryPoseLoop(poses,8);
  expect(loop.current).toBe(hero.poses.at(-1));
  expect(Array.from({length:10},()=>loop.tick(125)?.id)).toEqual(['hero-082','hero-081','hero-080','hero-079','hero-078','hero-079','hero-080','hero-081','hero-082','hero-083']);
  expect(loop.tick(10000)).toBeUndefined();expect(loop.current.id).toBe('hero-083');
 });
 it('no concede obra ni guardián si sólo se reunieron requisitos',()=>{
  const p=new ProgressionSystem(new StorageAdapter(undefined));const r=round('MISSION_BRIDGE');
  const update=p.record(r,'constructor',false);
  expect(p.progress.completed).toEqual([]);expect(p.progress.badges).not.toContain('bridge');expect(update.unlocked).not.toContain('guardian');
  expect(resultRecognitions(r,false,update.unlocked).primary.id).not.toBe('bridge');
 });
 it.each(['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'])('conserva la medalla de %s al completar la colección',last=>{
  const p=new ProgressionSystem(new StorageAdapter(undefined));
  const order=['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'].filter(id=>id!==last).concat(last);
  for(const [i,id] of order.entries()){
   const r=round(id),update=p.record(r,'constructor',true),awards=resultRecognitions(r,true,update.unlocked);
   expect(awards.primary.id).toBe(id.replace('MISSION_','').toLowerCase());expect(awards.guardian?.id).toBe(i===3?'guardian':undefined);
  }
  const r=round(last),again=p.record(r,'constructor',true);expect(resultRecognitions(r,true,again.unlocked).guardian).toBeUndefined();
  expect(p.progress.badges.filter(id=>id==='guardian')).toHaveLength(1);
  expect(resultRecognitions(round(last,false),false,['guardian']).guardian).toBeUndefined();
 });
});
