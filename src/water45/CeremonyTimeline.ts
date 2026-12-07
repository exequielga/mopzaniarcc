import type {WaterActor,WaterPhase} from './CeremonyModel';

/** Semantic timeline for the canonical ceremony. Stable pose IDs are independent
 * of atlas packing. When authoring new drawings, update this reviewed mapping
 * rather than relying on page names, cell coordinates or frame numbers. */
export type WaterCue='opening'|'first-drops'|'benefit'|'care'|'celebration'|'recognition';
export type WaterEvent=WaterCue|'flow-stopped';
export interface WaterMarker {readonly event:WaterEvent;readonly poseId:string;readonly phase:WaterPhase}
export const WATER_TIMELINE:readonly WaterMarker[]=[
 {event:'opening',poseId:'hero-006',phase:'opening'},
 {event:'first-drops',poseId:'hero-013',phase:'first-drops'},
 {event:'benefit',poseId:'hero-018',phase:'benefit'},
 {event:'care',poseId:'hero-024',phase:'care'},
 {event:'flow-stopped',poseId:'hero-028',phase:'care'},
 {event:'celebration',poseId:'hero-030',phase:'jump'},
 {event:'recognition',poseId:'hero-066',phase:'recognition'},
];
export function resolveWaterTimeline(hero:WaterActor):ReadonlyMap<string,WaterEvent>{
 if(hero.id!=='hero')throw new Error('La línea de tiempo requiere a Hormigón');
 const events=new Map<string,WaterEvent>();let previous=-1;
 for(const marker of WATER_TIMELINE){
  const index=hero.poses.findIndex(p=>p.id===marker.poseId);
  if(index<=previous||index<0||hero.poses[index]!.phase!==marker.phase)throw new Error('Hito de Agua no verificado: '+marker.event);
  events.set(marker.poseId,marker.event);previous=index;
 }
 return events;
}

/** Explicit reviewed idle range, not a blind slice of whichever drawings happen
 * to be last after future authoring changes. All are existing complete drawings. */
export const WATER_HERO_IDLE=['hero-078','hero-079','hero-080','hero-081','hero-082','hero-083'] as const;
export function waterLoopPoses(config:WaterActor){
 if(config.id==='child')throw new Error('El beneficio del niño no se repite');
 if(config.id==='community')return config.poses;
 const poses=WATER_HERO_IDLE.map(id=>{const p=config.poses.find(p=>p.id===id);if(!p||p.phase!=='recognition')throw new Error('Pose de reposo de Hormigón no verificada: '+id);return p;});
 if(poses.at(-1)!.id!==config.poses.at(-1)!.id)throw new Error('El reposo debe comenzar en la pose final presentada');
 return poses;
}
