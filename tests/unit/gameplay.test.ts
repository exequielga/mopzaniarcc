import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { gameplayConfig } from '../../src/gameplay/config';
import { ScoreSystem } from '../../src/gameplay/ScoreSystem';
import { SessionSystem } from '../../src/gameplay/SessionSystem';
import { MovementSystem } from '../../src/gameplay/MovementSystem';
import { createSpawnPlan } from '../../src/gameplay/SpawnSystem';
import { crossesBasket } from '../../src/gameplay/CollisionSystem';
import { AnimationStateMachine } from '../../src/animation/AnimationStateMachine';
import { animationManifest } from '../../src/animation/manifest';
const config=gameplayConfig(JSON.parse(readFileSync('public/data/gameplay.json','utf8')));

describe('puntuación, combos y requisitos',()=>{
  it('aplica los umbrales 3, 6, 10 y 15 sin sustituir categorías',()=>{
    const score=new ScoreSystem(config);
    for(let i=1;i<=15;i++){score.collect('profesionales');if([3,6,10,15].includes(i))expect(score.multiplier).toBe([3,6,10,15].indexOf(i)+2);}
    expect(score.requirements.profesionales).toBe(3);expect(score.requirements.documentos).toBe(0);expect(score.complete).toBe(false);
  });
  it('estrella suma 300, distractor resta 50, cero mínimo y ruptura del combo',()=>{
    const score=new ScoreSystem(config);expect(score.collect('banana')).toBe(0);
    score.collect('documentos');score.collect('documentos');score.collect('documentos');expect(score.multiplier).toBe(2);
    const before=score.score;score.collect('estrella');expect(score.score-before).toBe(300);expect(score.requirements.documentos).toBe(3);
    score.collect('lata');expect(score.streak).toBe(0);expect(score.multiplier).toBe(1);expect(score.score).toBe(before+250);
  });
  it('solo completa al reunir cada grupo; perder un requisito rompe combo',()=>{
    const score=new ScoreSystem(config);for(const kind of ['profesionales','experiencia','recursos','documentos'] as const){score.collect(kind);score.collect(kind);score.collect(kind);}
    expect(score.complete).toBe(true);score.miss('pez');expect(score.streak).toBe(12);score.miss('recursos');expect(score.streak).toBe(0);
  });
});
describe('reloj y movimiento',()=>{
  it('dura exactamente 60000 ms activos y excluye una pausa de 2 minutos',()=>{
    const clock=new SessionSystem(60000);clock.start(1000);clock.tick(11000);clock.pause(11000);clock.tick(131000);expect(clock.elapsed).toBe(10000);
    clock.resume(131000);clock.tick(180999);expect(clock.state).toBe('playing');clock.tick(181000);expect(clock.elapsed).toBe(60000);expect(clock.state).toBe('finished');
  });
  it('tolera timestamps repetidos y retroceso sin producir tiempo negativo',()=>{const c=new SessionSystem(60000);c.start(100);c.tick(90);expect(c.elapsed).toBe(0);c.tick(200);expect(c.elapsed).toBe(100);});
  it('acelera, frena, cambia de dirección y respeta los extremos',()=>{
    const m=new MovementSystem(config);m.update(16,1,undefined);expect(m.velocity).toBeGreaterThan(0);expect(m.velocity).toBeLessThan(config.playerSpeed);
    for(let i=0;i<300;i++)m.update(16,1,undefined);expect(m.x).toBe(m.maxX);
    for(let i=0;i<500;i++)m.update(16,-1,undefined);expect(m.x).toBe(m.minX);
    m.update(16,0,1400);expect(m.x).toBeLessThan(300);
    for(let i=0;i<200;i++)m.update(16,0,1400);expect(m.x).toBeCloseTo(1400,0);expect(Math.abs(m.velocity)).toBeLessThan(100);
  });
});
describe('generación justa y reproducible',()=>{
  it('misma semilla produce el mismo plan; otra semilla cambia el plan',()=>{expect(createSpawnPlan(config,42)).toEqual(createSpawnPlan(config,42));expect(createSpawnPlan(config,42)).not.toEqual(createSpawnPlan(config,43));});
  it('garantiza 4 oportunidades por categoría y llegadas físicamente alcanzables',()=>{
    for(let seed=1;seed<=100;seed++){
      const plan=createSpawnPlan(config,seed).sort((a,b)=>a.arrivalAt-b.arrivalAt);
      for(const key of ['profesionales','experiencia','recursos','documentos'])expect(plan.filter(event=>event.kind===key).length).toBeGreaterThanOrEqual(4);
      for(let i=1;i<plan.length;i++){const a=plan[i-1]!,b=plan[i]!;expect(b.arrivalAt-a.arrivalAt).toBeGreaterThan(600);expect(Math.abs(a.x-b.x)).toBeLessThan(config.playerSpeed*(b.arrivalAt-a.arrivalAt)/1000*.65);expect(b.spawnAt).toBeLessThan(b.arrivalAt-1700);}
    }
  });
});
describe('boca del canasto y estados de animación',()=>{
  const basket={x:960,y:910,width:90,height:12};
  it('captura cruzando la abertura incluso a gran velocidad, no por tocar la cabeza',()=>{
    expect(crossesBasket(700,1000,960,36,basket)).toBe(true);
    expect(crossesBasket(400,450,960,36,basket)).toBe(false);
    expect(crossesBasket(850,950,1100,36,basket)).toBe(false);
    expect(crossesBasket(980,990,960,36,basket)).toBe(false);
    expect(crossesBasket(830,900,960,36,{...basket,y:890},960,910)).toBe(true);
  });
  it('prioriza golpe y recuperación sin reiniciar el mismo estado cada frame',()=>{
    const machine=new AnimationStateMachine();expect(machine.request('run-start')).toBe(true);expect(machine.request('run-start')).toBe(false);expect(machine.request('hit')).toBe(true);expect(machine.request('run')).toBe(false);expect(machine.complete(true)).toBe('recover');expect(machine.complete(true)).toBe('run');
  });
  it('el manifiesto contiene 270 fotogramas distintos en 29 clips y encuadres válidos',()=>{
    const raw=JSON.parse(readFileSync('public/data/animations.json','utf8'));const manifest=animationManifest(raw);
    expect(Object.keys(manifest.clips)).toHaveLength(29);expect(new Set(raw.frames.map((f:{hash:string})=>f.hash)).size).toBe(270);
    expect(manifest.frames.every(frame=>frame.badge&&frame.badge.width>5&&frame.badge.width<70&&frame.badge.height>5&&frame.badge.y<frame.height-180)).toBe(true);
    expect(manifest.clips.run.frames).toHaveLength(12);for(const frame of manifest.frames){if(frame.basket){expect(frame.basket.y).toBeGreaterThan(200);expect(frame.basket.y).toBeLessThan(frame.ground);}else expect(frame.actionAnchor).toBeTruthy();}
    const historical=JSON.parse(readFileSync('docs/animation/PHASE3_FRAME_HASHES.json','utf8'));expect(Object.keys(historical)).toHaveLength(194);for(const [key,hash]of Object.entries(historical))expect(raw.frames.find((f:{key:string})=>f.key===key)?.normalization.sourceHash,key).toBe(hash);
  });
});
