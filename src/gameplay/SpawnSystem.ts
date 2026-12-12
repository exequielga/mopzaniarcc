import { CATEGORIES } from './types';
import type { GameplayConfig, ItemKind, SpawnEvent } from './types';
import{isRequirement}from'./types';
import{POWER_NAMES}from'./PowerUpSystem';
import type{PowerKind}from'./PowerUpSystem';
import type{RoundEvent}from'./RoundEventSystem';

export const LANES = Array.from({ length: 7 }, (_, i) => 240 + i * 240);
function random(seed: number): () => number {
  let state = seed >>> 0;
  return () => { state += 0x6d2b79f5; let t = state; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; };
}

/** Plans arrival times first, so faster later items never overtake their predecessors. */
export function createSpawnPlan(config: GameplayConfig, seed = config.seed): SpawnEvent[] {
  const rng = random(seed);
  const plan: SpawnEvent[] = [];
  let arrivalAt = 4400;
  let lane = 3;
  let correct = 0;
  while (arrivalAt < config.duration * 1000 - 300) {
    const progress = arrivalAt / (config.duration * 1000);
    const interval = config.spawnStartMs + (config.spawnEndMs - config.spawnStartMs) * progress;
    const maxSteps = Math.max(0, Math.min(2, Math.floor(config.playerSpeed * interval / 1000 * .6 / 240)));
    if (plan.length) lane = Math.max(0, Math.min(6, lane + Math.floor(rng() * (maxSteps * 2 + 1)) - maxSteps));
    const roll = rng();
    let kind: ItemKind;
    // Complete four fair opportunities per requirement before allowing ordinary random weighting.
    if (correct < 16 || arrivalAt < 10000 || roll >= config.badProbability + config.bonusProbability) {
      kind = CATEGORIES[correct % 4]!;
      correct++;
    } else if (arrivalAt > 25000 && roll < config.bonusProbability) kind = 'estrella';
    else kind = (['banana', 'pez', 'calcetin', 'lata'] as const)[Math.floor(rng() * 4)]!;
    const speed = config.fallSpeedStart + (config.fallSpeedEnd - config.fallSpeedStart) * progress;
    const spawnAt = arrivalAt - 650 / speed * 1000;
    plan.push({ id: plan.length, kind, lane, x: LANES[lane]!, spawnAt: Math.max(0, spawnAt), arrivalAt });
    arrivalAt += interval;
  }
  return plan.sort((a, b) => a.spawnAt - b.spawnAt);
}

export class SpawnSystem {
  readonly plan: SpawnEvent[];
  private next = 0;
  private extraId=10000;
  constructor(config: GameplayConfig, seed=config.seed,options:{powerUps?:boolean;plan?:SpawnEvent[];allowedPowers?:readonly PowerKind[];powerWindows?:readonly number[]}={}) {
    this.plan=options.plan??createSpawnPlan(config,seed);
    if(options.powerUps){
      const rng=random(seed^0x4a831d),windows=options.powerWindows??((seed&1)?[22000,35000,47000]:[22000,35000]),allowed=options.allowedPowers??POWER_NAMES;
      for(const [i,time]of windows.entries()){
        const candidates=this.plan.filter(e=>e.arrivalAt>time-2400&&e.arrivalAt<Math.min(48000,time+2400)&&!isRequirement(e.kind)&&e.kind!=='estrella'&&!e.kind.startsWith('power-'));
        if(!allowed.length)continue;
        const chosen=candidates.sort((a,b)=>Math.abs(a.arrivalAt-time)-Math.abs(b.arrivalAt-time))[0],kind=allowed[(Math.floor(rng()*allowed.length)+i)%allowed.length]!;
        if(chosen)chosen.kind=kind;
        else{const anchor=[...this.plan].sort((a,b)=>Math.abs(a.arrivalAt-time)-Math.abs(b.arrivalAt-time))[0]!;this.plan.push({...anchor,id:this.extraId++,kind,arrivalAt:anchor.arrivalAt+120});}
      }
      this.plan.sort((a,b)=>a.spawnAt-b.spawnAt);
    }
  }
  event(event:RoundEvent,fallElapsed:number):void{
    const future=this.plan.slice(this.next).filter(e=>e.arrivalAt>=fallElapsed+2000&&e.arrivalAt<fallElapsed+event.duration&&!e.kind.startsWith('power-'));
    if(event.id==='star-rain')for(const anchor of future.slice(0,3))this.plan.push({...anchor,id:this.extraId++,kind:'estrella',arrivalAt:anchor.arrivalAt+120});
    else if(event.missing.length){let i=0;for(const item of future)if(!isRequirement(item.kind)&&item.kind!=='estrella')item.kind=event.missing[i++%event.missing.length]!;}
    const consumed=this.plan.slice(0,this.next),pending=this.plan.slice(this.next).sort((a,b)=>a.spawnAt-b.spawnAt);this.plan.splice(0,this.plan.length,...consumed,...pending);
  }
  due(elapsed: number): SpawnEvent[] {
    const events: SpawnEvent[] = [];
    while (this.next < this.plan.length && this.plan[this.next]!.spawnAt <= elapsed) events.push(this.plan[this.next++]!);
    return events;
  }
}
