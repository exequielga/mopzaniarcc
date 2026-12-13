import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {ArcadeFeedbackModel,type CaptureFeedback} from '../../src/arcade/ArcadeFeedbackModel';
import {comboPresentation} from '../../src/arcade/ArcadeEventPresentation';
import type {RoundEvent} from '../../src/gameplay/RoundEventSystem';
import {ScoreSystem} from '../../src/gameplay/ScoreSystem';
import {CATEGORIES,type GameplayConfig} from '../../src/gameplay/types';
const capture=(changes:Partial<CaptureFeedback>={}):CaptureFeedback=>({points:100,streak:1,multiplier:1,requirement:true,categoryCompleted:false,allComplete:false,protectedHit:false,bad:false,bonus:false,combo:false,...changes});
const event=(id:RoundEvent['id']):RoundEvent=>({id,label:id==='final-rush'?'¡RECTA FINAL!':'¡VAMOS, HORMIGÓN!',started:100,duration:4500,missing:['profesionales']});
describe('06-B · one presentation for actual game events',()=>{
 it('uses the existing four combo thresholds and preserves the supplied multiplier',()=>{
  expect([2,3,5,6,9,10,14,15].map(n=>comboPresentation(n,2).tier)).toEqual([0,1,1,2,2,3,3,4]);
  expect(comboPresentation(15,4).multiplier).toBe(4);
 });
 it('presents all four thresholds using actual ScoreSystem captures, points and multipliers',()=>{
  const config=JSON.parse(readFileSync('public/data/gameplay.json','utf8')) as GameplayConfig,score=new ScoreSystem(config),model=new ArcadeFeedbackModel(0),observed=[];
  for(let i=1;i<=15;i++){const kind=CATEGORIES[(i-1)%4]!,before=score.requirements[kind],points=score.collect(kind),combo=config.comboThresholds.includes(score.streak);model.capture(i*1000,capture({points,streak:score.streak,multiplier:score.multiplier,combo,categoryCompleted:before<3&&score.requirements[kind]===3,allComplete:score.complete}));if(combo){const notice=model.notice(i*1000)!;expect(notice.id).toBe('combo');expect(notice.multiplier).toBe(score.multiplier);expect(points).toBe(config.points*score.multiplier);observed.push([notice.tier,notice.multiplier]);}}
  expect(observed).toEqual([[1,2],[2,3],[3,4],[4,5]]);
 });
 it('announces a special event once with the actual missing category names',()=>{
  const m=new ArcadeFeedbackModel(0);expect(m.event(100,event('requirement-rush'),['Experiencia','Documentos'])).toBe(true);
  expect(m.notice(100)?.detail).toBe('FALTAN: Experiencia · Documentos');const serial=m.notice(100)?.serial;
  expect(m.event(200,event('requirement-rush'),['Documentos'])).toBe(false);expect(m.notice(200)?.serial).toBe(serial);
 });
 it('deduplicates final-rush and the ten-second warning in either order',()=>{
  for(const first of ['event','clock']){const m=new ArcadeFeedbackModel(0);if(first==='event')m.event(100,event('final-rush'),[]);else m.update(100,10000,0);
   const serial=m.notice(100)?.serial;m.update(200,9900,0);m.event(200,event('final-rush'),[]);expect(m.notice(200)?.serial).toBe(serial);m.update(2500,7600,0);expect(m.notice(2500)).toBeUndefined();}
 });
 it('keeps last-life above combos, completion above last-life, and Game Over above all',()=>{
  const m=new ArcadeFeedbackModel(0);m.life(100,1);m.capture(110,capture({combo:true,streak:15,multiplier:4}));expect(m.notice(110)?.id).toBe('last-life');
  m.capture(120,capture({allComplete:true}));expect(m.notice(120)?.id).toBe('team-complete');m.end(130,'lives');m.capture(140,capture({combo:true,streak:15,multiplier:4}));expect(m.notice(140)?.id).toBe('game-over');
 });
 it('does not replay a notice when updating the same paused active time',()=>{
  const m=new ArcadeFeedbackModel(0);m.capture(100,capture({allComplete:true}));const before=m.notice(100);for(let i=0;i<100;i++)m.update(100,20000,0);expect(m.notice(100)).toEqual(before);
 });
 it('retains all104 original pose holds and the editable illustrated source provenance',()=>{
  const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));const flight=read('public/assets/airport43/flight.json'),timing=read('art-source/aircraft06b/TIMING.json'),cal=read('art-source/aircraft06b/CALIBRATION.json');
  expect(flight.poses).toHaveLength(104);expect(flight.poses.map((p:any)=>p.holdMs)).toEqual(timing.poses.map((p:any)=>p.holdMs));expect(flight.poses.reduce((n:number,p:any)=>n+p.holdMs,0)).toBe(9916);
  expect(new Set(flight.poses.map((p:any)=>p.pixelSHA256)).size).toBe(104);expect(cal.style).toMatch(/illustrated/);cal.authoredDimensionsMetres.forEach((n:number,i:number)=>expect(n).toBeCloseTo([37.57,35.8,11.76][i]!,3));
  expect(readFileSync('public/assets/airport43/CREDITS-aircraft06b.txt','utf8')).toContain('GNU GENERAL PUBLIC LICENSE');
 });
});
