import type {GameplayConfig,SpawnEvent,ItemKind} from '../gameplay/types';
import {CATEGORIES} from '../gameplay/types';
import {allObjects} from '../education/ObjectCatalog';
import {LANES} from '../gameplay/SpawnSystem';
export const ARCADE_STAGES=[
 {missionId:'MISSION_BRIDGE',title:'Puente',speed:[235,310],interval:[1000,860],badProbability:.16},
 {missionId:'MISSION_ROAD',title:'Carretera',speed:[260,345],interval:[950,800],badProbability:.22},
 {missionId:'MISSION_WATER',title:'Agua Potable Rural',speed:[285,380],interval:[900,740],badProbability:.28},
 {missionId:'MISSION_AIRPORT',title:'Aeropuerto',speed:[310,415],interval:[850,680],badProbability:.34},
] as const;
export const ARCADE_RULES=Object.freeze({version:'06A.1',duration:45,lives:3,seed:27112026,shield:false,targets:3});
export const ARCADE_COMPETITION=JSON.stringify({rules:ARCADE_RULES,stages:ARCADE_STAGES});
export const ARCADE_POWERS=['power-magnet','power-slow','power-double'] as const;
export function arcadeConfig(base:GameplayConfig,index:number):GameplayConfig{
 const stage=ARCADE_STAGES[index];if(!stage)throw Error('Etapa arcade inválida');
 return{...base,duration:ARCADE_RULES.duration,targets:Object.fromEntries(CATEGORIES.map(k=>[k,ARCADE_RULES.targets])) as GameplayConfig['targets'],fallSpeedStart:stage.speed[0],fallSpeedEnd:stage.speed[1],spawnStartMs:stage.interval[0],spawnEndMs:stage.interval[1],badProbability:stage.badProbability};
}
/** Two guaranteed requirement opportunities per three arrivals. Native lane
 * spacing and movement bounds preserve a reachable route, including recoveries.
 * Distractors occupy another lane; no scoring/state shortcuts are involved. */
export function arcadeSpawnPlan(config:GameplayConfig,seed:number,index:number):SpawnEvent[]{
 let state=seed>>>0;const rng=()=>{state=(Math.imul(state,1664525)+1013904223)>>>0;return state/4294967296;};
 const bad=allObjects().filter(o=>o.category==='distractor').map(o=>o.id),out:SpawnEvent[]=[];
 let arrival=3400,lane=3,correct=0;
 while(arrival<config.duration*1000-650){
  const i=out.length,t=arrival/(config.duration*1000),interval=config.spawnStartMs+(config.spawnEndMs-config.spawnStartMs)*t;
  let kind:ItemKind,xLane=lane;
  if(i%3!==2){
   const maxStep=Math.min(index<2?1:2,Math.max(1,Math.floor(config.playerSpeed*interval*.6/240000)));lane=Math.max(0,Math.min(6,lane+Math.floor(rng()*(maxStep*2+1))-maxStep));xLane=lane;kind=CATEGORIES[correct++%4]!;
  }else{
   const distractor=rng()<config.badProbability*2.8;kind=distractor?bad[Math.floor(rng()*bad.length)]!:'estrella';
   xLane=(lane+2+Math.floor(rng()*3))%7;
  }
  const speed=config.fallSpeedStart+(config.fallSpeedEnd-config.fallSpeedStart)*t;
  out.push({id:i,kind,lane:xLane,x:LANES[xLane]!,arrivalAt:arrival,spawnAt:Math.max(0,arrival-810/speed*1000)});arrival+=interval;
 }
 return out.sort((a,b)=>a.spawnAt-b.spawnAt);
}
