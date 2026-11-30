import{describe,it,expect}from'vitest';
import{readFileSync}from'node:fs';
import{PowerUpSystem,POWER_NAMES}from'../../src/gameplay/PowerUpSystem';
import{RoundEventSystem}from'../../src/gameplay/RoundEventSystem';
import{difficultyConfig,DIFFICULTIES}from'../../src/gameplay/DifficultySystem';
import{SpawnSystem}from'../../src/gameplay/SpawnSystem';
import{ScoreSystem}from'../../src/gameplay/ScoreSystem';
import{gameplayConfig}from'../../src/gameplay/config';
import{CATEGORIES}from'../../src/gameplay/types';
import{StorageAdapter}from'../../src/progression/StorageAdapter';
import{ProgressionSystem}from'../../src/progression/ProgressionSystem';
import{BRIDGE_MISSION,MISSIONS}from'../../src/missions/MissionSystem';
import{nextMission}from'../../src/missions/MissionSelector';
import{validateMission}from'../../src/missions/MissionValidator';
import{MissionFlow,freezeResult}from'../../src/missions/MissionFlow';
import{ConstructionSystem}from'../../src/construction/ConstructionSystem';
import{ART}from'../../src/art';
const base=gameplayConfig(JSON.parse(readFileSync('public/data/gameplay.json','utf8')));
describe('potenciadores y reloj de caída',()=>{
 it('activa automáticamente una vez por colisión y nunca acumula duraciones',()=>{const p=new PowerUpSystem();expect(p.activate('power-magnet',1000,7)).toBe(true);expect(p.activate('power-magnet',2000,7)).toBe(false);expect(p.remaining).toBe(4000);p.activate('power-shield',3000,8);expect(p.active).toBe('power-shield');expect(p.remaining).toBe(10000);p.update(13000);expect(p.active).toBeUndefined();});
 it('ofrece política explícita de ignorar y mantiene un solo estado activo',()=>{const p=new PowerUpSystem('ignore');p.activate('power-slow',0,1);expect(p.activate('power-double',2000,2)).toBe(false);expect(p.active).toBe('power-slow');});
 it('pausar no consume duración y un timestamp atrasado no restaura tiempo',()=>{const p=new PowerUpSystem();p.activate('power-magnet',1000,1);p.update(3000);const remaining=p.remaining;p.update(3000);p.update(2000);expect(p.remaining).toBe(remaining);p.update(6000);expect(p.active).toBeUndefined();});
 it('integra exactamente .6 durante cinco segundos incluso al cruzar la expiración',()=>{const p=new PowerUpSystem();p.activate('power-slow',1000,1);expect(p.fallDelta(1000,2000)).toBe(600);expect(p.fallDelta(5000,7000)).toBe(1600);p.update(6000);expect(p.fallDelta(6000,7000)).toBe(1000);});
 it('predice llegadas y cierre sin cambiar el reloj principal',()=>{const p=new PowerUpSystem();p.activate('power-slow',0,1);expect(p.projectedFall(10000)).toBe(8000);expect(p.arrivalDelay(1200)).toBe(2000);expect(p.arrivalDelay(4000)).toBe(6000);});
 it('el imán se acerca suavemente, solo a requisitos y dentro de radio',()=>{const p=new PowerUpSystem(),basket={x:960,y:910,width:80,height:12};p.activate('power-magnet',0,1);const a=p.attraction(850,850,basket,16,true);expect(a.x).toBeGreaterThan(0);expect(a.x).toBeLessThanOrEqual(2.88);expect(a.y).toBeGreaterThan(0);expect(p.attraction(850,850,basket,16,false)).toEqual({x:0,y:0});expect(p.attraction(500,500,basket,16,true)).toEqual({x:0,y:0});});
 it('dobla puntos positivos, no requisitos ni penalizaciones',()=>{const s=new ScoreSystem(base);expect(s.collect('documentos',2)).toBe(200);expect(s.requirements.documentos).toBe(1);expect(s.collect('estrella',2)).toBe(600);expect(s.collect('lata',2)).toBe(-50);expect(s.collect('power-double')).toBe(0);});
 it('el escudo absorbe un impacto sin error, pérdida de puntos ni ruptura de combo',()=>{const p=new PowerUpSystem(),s=new ScoreSystem(base);for(let i=0;i<6;i++)s.collect('documentos');p.activate('power-shield',0,1);const score=s.score;expect(s.collect('lata',1,p.absorb())).toBe(0);expect(s.score).toBe(score);expect(s.streak).toBe(6);expect(s.mistakes).toBe(0);expect(p.protectedHits).toBe(1);expect(p.absorb()).toBe(false);expect(s.collect('lata')).toBe(-50);});
 it('se limpia todo efecto al finalizar sin borrar la estadística del resultado',()=>{const p=new PowerUpSystem();p.activate('power-double',0,1);p.clear();expect(p.multiplier).toBe(1);expect(p.remaining).toBe(0);expect(p.used).toEqual(['power-double']);});
});
describe('eventos y equilibrio',()=>{
 it('ofrece ayuda a faltantes sin completar categorías y solo un evento principal',()=>{const e=new RoundEventSystem(),s=new ScoreSystem(base);expect(e.update(29000,s.requirements,base.targets)).toBeUndefined();expect(e.update(30000,s.requirements,base.targets)?.id).toBe('requirement-rush');expect(Object.values(s.requirements)).toEqual([0,0,0,0]);expect(e.update(31000,s.requirements,base.targets)).toBeUndefined();expect(e.update(50000,s.requirements,base.targets)?.id).toBe('final-rush');expect(e.history).toEqual(['requirement-rush','final-rush']);});
 it('la lluvia de estrellas agrega oportunidades físicas sin eliminar requisitos',()=>{const p=new SpawnSystem(base,42,{powerUps:true}),before=CATEGORIES.map(k=>p.plan.filter(e=>e.kind===k).length);p.event({id:'star-rain',label:'',started:30000,duration:4500,missing:[]},30000);expect(p.plan.filter(e=>e.id>=10000&&e.kind==='estrella').length).toBeGreaterThan(0);expect(CATEGORIES.map(k=>p.plan.filter(e=>e.kind===k).length)).toEqual(before);expect(new Set(p.plan.map(e=>e.id)).size).toBe(p.plan.length);});
 for(const profile of DIFFICULTIES)it(`1000 semillas reproducibles y alcanzables: ${profile}`,()=>{
  const config=difficultyConfig(base,profile);
  for(let seed=0;seed<1000;seed++){
   const spawn=new SpawnSystem(config,seed,{powerUps:true}),plan=[...spawn.plan].sort((a,b)=>a.arrivalAt-b.arrivalAt);
   expect(CATEGORIES.every(k=>plan.filter(e=>e.kind===k).length>=4)).toBe(true);
   expect(plan.filter(e=>(POWER_NAMES as readonly string[]).includes(e.kind)).length).toBeGreaterThanOrEqual(2);
   for(let i=1;i<plan.length;i++){const a=plan[i-1]!,b=plan[i]!;expect(Math.abs(a.x-b.x)).toBeLessThanOrEqual(config.playerSpeed*(b.arrivalAt-a.arrivalAt)/1000*.82+1);}
  }
 });
});
describe('persistencia y misiones',()=>{
 const memory=()=>{const m=new Map<string,string>();return{getItem:(k:string)=>m.get(k)??null,setItem:(k:string,v:string)=>{m.set(k,v);},m};};
 it('migra el récord antiguo únicamente como récord general',()=>{const s=memory();s.setItem('mopzania.record.v1','1200');const p=new StorageAdapter(s).read();expect(p.record).toBe(1200);expect(p.records).toEqual({});});
 it('QA queda aislado del progreso de producción y de su migración',()=>{const s=memory();s.setItem('mopzania.record.v1','1200');const qa=new StorageAdapter(s,true);expect(qa.read().record).toBe(0);qa.write({...qa.read(),record:900});expect(new StorageAdapter(s).read().record).toBe(1200);});
 it('almacenamiento corrupto o denegado no impide jugar',()=>{const s=memory();s.setItem('mopzania.progress.v2','broken');expect(new StorageAdapter(s).read().record).toBe(0);const denied={getItem:()=>{throw Error('denied');},setItem:()=>{throw Error('denied');}};expect(()=>new StorageAdapter(denied).write(new StorageAdapter(denied).read())).not.toThrow();});
 it('ignora valores y claves inválidos al cargar',()=>{const s=memory();s.setItem('mopzania.progress.v2',JSON.stringify({version:2,record:-1,bestCombo:'x',records:{other:100,'MISSION_BRIDGE.constructor':99},completed:['bad','MISSION_ROAD'],badges:['official-certificate','road']}));const p=new StorageAdapter(s).read();expect(p.record).toBe(0);expect(p.records).toEqual({'MISSION_BRIDGE.constructor':99});expect(p.completed).toEqual(['MISSION_ROAD']);expect(p.badges).toEqual(['road']);});
 it('registra una sola vez por resultado y separa obra y dificultad',()=>{const p=new ProgressionSystem(new StorageAdapter(memory())),s=new ScoreSystem(base);for(const key of CATEGORIES)for(let i=0;i<3;i++)s.collect(key);const r=freezeResult(s,BRIDGE_MISSION,60000,42);expect(p.record(r,'constructor').newRecord).toBe(true);expect(p.record(r,'constructor').unlocked).toEqual([]);expect(p.recordFor('MISSION_BRIDGE','constructor')).toBe(r.score);expect(p.recordFor('MISSION_BRIDGE','experto')).toBe(0);expect(p.progress.badges).toContain('bridge');});
 it('selecciona sin repetición inmediata, incluso con una sola misión',()=>{let last:string|undefined;for(let i=0;i<20;i++){const next=nextMission(MISSIONS,last);if(last)expect(next.id).not.toBe(last);last=next.id;}expect(nextMission([BRIDGE_MISSION],BRIDGE_MISSION.id).id).toBe(BRIDGE_MISSION.id);});
 it('rechaza misiones sin recursos obligatorios o duración coherente',()=>{const keys=new Set(ART.map(a=>a.key));for(const m of MISSIONS)expect(validateMission(m,keys)).toEqual([]);expect(validateMission({...BRIDGE_MISSION,assets:['missing']},keys)).toContain('Recursos obligatorios ausentes');expect(validateMission({...BRIDGE_MISSION,constructionDuration:100},keys)).toContain('Duración inválida');});
 it('cada obra usa su duración y no acepta la aprobación de otra',()=>{for(const mission of MISSIONS){const score=new ScoreSystem(base);for(const k of CATEGORIES)for(let i=0;i<3;i++)score.collect(k);const flow=new MissionFlow();for(const state of ['MISSION_INTRO','COUNTDOWN','PLAYING']as const)flow.advance(state);flow.finish(freezeResult(score,mission,60000,42));for(const state of ['REQUIREMENT_VALIDATION','REGISTRATION_APPROVED','SIMULATED_AWARD','CONSTRUCTION']as const)flow.advance(state);const c=new ConstructionSystem(flow,mission,()=>{});c.update(mission.constructionDuration-1);expect(c.done).toBe(false);c.update(1);expect(c.done).toBe(true);if(mission.id!==BRIDGE_MISSION.id)expect(()=>new ConstructionSystem(flow,BRIDGE_MISSION,()=>{})).toThrow();}});
});
