import type{MissionConfig}from'./MissionSystem';
export function nextMission(available:readonly MissionConfig[],last?:string):MissionConfig{
 if(!available.length)throw new Error('No hay misiones disponibles');return available[(available.findIndex(m=>m.id===last)+1)%available.length]!;
}
