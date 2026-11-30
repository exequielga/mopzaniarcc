import {CATEGORIES} from '../gameplay/types';
import type {GameplayConfig,ItemKind,SpawnEvent} from '../gameplay/types';
import {LANES} from '../gameplay/SpawnSystem';

/** Bridge presentation pacing. Scoring, targets and collision remain unchanged.
 * Alternates useful opportunities with distractors/bonuses from the outset.
 * Every category has recoveries; no time gate prevents collecting a requirement.
 */
export function bridgeSpawnPlan(config:GameplayConfig,seed:number):SpawnEvent[]{
 let state=seed>>>0;const rng=():number=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const out:SpawnEvent[]=[];let time=5100,lane=3,correct=0;
 while(time<config.duration*1000-450){
  const i=out.length,progress=time/(config.duration*1000),interval=980-260*progress;
  lane=Math.max(0,Math.min(6,lane+Math.floor(rng()*3)-1));
  // A useful object every fourth slot, plus rare extra opportunities. Early
  // extras can bring completion forward; late recoveries are never locked.
  const useful=i%4===0||rng()<.04;
  let kind:ItemKind;
  if(useful)kind=CATEGORIES[correct++%4]!;
  else if(i%5===2)kind='estrella';
  else kind=(['banana','calcetin','lata','pez'] as const)[Math.floor(rng()*4)]!;
  const speed=config.fallSpeedStart+(config.fallSpeedEnd-config.fallSpeedStart)*progress;
  out.push({id:i,kind,lane,x:LANES[lane]!,arrivalAt:time,spawnAt:Math.max(0,time-810/speed*1000)});
  time+=interval;
 }
 return out.sort((a,b)=>a.spawnAt-b.spawnAt);
}
