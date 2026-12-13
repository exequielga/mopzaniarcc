import {MIN_DRAW_HOLD_MS,type AircraftOperation} from '../bridge42b/CinemaClock';

export type FlightPoint=readonly[number,number];
export type FlightRoute='park'|'taxi'|'runway'|'air';
export type FlightPhase=Exclude<AircraftOperation,'departed'>;
export interface AircraftPose {
 readonly id:string;readonly page:string;readonly frame:string;readonly pixelSHA256:string;
 readonly bounds:readonly[number,number,number,number];readonly pivot:FlightPoint;
 readonly mainGear:FlightPoint|null;readonly noseGear:FlightPoint|null;
 readonly onGround:'all'|'main'|'none';readonly phase:FlightPhase;readonly label:string;
 readonly route:FlightRoute;readonly from:number;readonly to:number;readonly holdMs:number;
}
export interface AircraftManifest {
 readonly version:1;readonly scale:number;readonly frameSize:FlightPoint;
 readonly calibration?:'06-B';readonly facing?:'right';
 readonly pages:readonly{key:string;image:string;data:string;width:number;height:number}[];
 readonly poses:readonly AircraftPose[];
 readonly routes:Readonly<Record<FlightRoute,readonly FlightPoint[]>>;
 readonly pavedAreas:readonly(readonly FlightPoint[])[];
}
export const flightPhaseRank:Readonly<Record<FlightPhase,number>>={parked:0,taxi:1,aligned:2,accelerating:3,rotate:4,'lift-off':5,climb:6};
const finitePoint=(p:unknown):p is FlightPoint=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=-1000&&n<=4096);

export function validateAircraftManifest(raw:unknown):AircraftManifest{
 const m=raw as AircraftManifest|null;
 if(!m||m.version!==1||!Number.isFinite(m.scale)||m.scale<=0||m.scale>3||!finitePoint(m.frameSize)||!Array.isArray(m.pages)||!m.pages.length||!Array.isArray(m.poses)||m.poses.length!==104||!m.routes||!Array.isArray(m.pavedAreas)||!m.pavedAreas.length)throw new Error('Manifiesto de aeronave incompleto');
 const pages=new Set<string>(),ids=new Set<string>(),pixels=new Set<string>(),phases=new Set<string>();
 if(m.calibration!==undefined&&(m.calibration!=='06-B'||m.facing!=='right'))throw new Error('Calibración de aeronave desconocida');
 for(const p of m.pages){if(!/^airport43-aircraft-\d+$/.test(p.key)||pages.has(p.key)||!/^assets\/airport43\/[a-z0-9_-]+\.webp$/.test(p.image)||!/^assets\/airport43\/[a-z0-9_-]+\.json$/.test(p.data)||!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<1||p.height<1||p.width>4096||p.height>4096)throw new Error('Atlas de aeronave invÃ¡lido');pages.add(p.key);}
 let prior=-1,total=0;
 for(const p of m.poses){
  const rank=p?flightPhaseRank[p.phase as FlightPhase]:undefined;
  if(!p||typeof p.id!=='string'||ids.has(p.id)||!pages.has(p.page)||typeof p.frame!=='string'||!/^[a-f0-9]{64}$/.test(p.pixelSHA256)||pixels.has(p.pixelSHA256)||!finitePoint(p.pivot)||!Array.isArray(p.bounds)||p.bounds.length!==4||!p.bounds.every(Number.isFinite)||p.bounds[0]<0||p.bounds[1]<0||p.bounds[2]<=p.bounds[0]||p.bounds[3]<=p.bounds[1]||p.bounds[2]>m.frameSize[0]||p.bounds[3]>m.frameSize[1]||!Number.isInteger(rank)||(rank??-1)<prior||!['park','taxi','runway','air'].includes(p.route)||!['all','main','none'].includes(p.onGround)||!Number.isFinite(p.from)||!Number.isFinite(p.to)||p.from<0||p.to>1||p.from>p.to||!Number.isFinite(p.holdMs)||p.holdMs+.000001<MIN_DRAW_HOLD_MS||p.holdMs>2000||typeof p.label!=='string')throw new Error('Pose completa de aeronave invÃ¡lida');
  if((p.onGround!=='none'&&!finitePoint(p.mainGear))||(p.onGround==='all'&&!finitePoint(p.noseGear)))throw new Error('Falta calibraciÃ³n de ruedas');
  ids.add(p.id);pixels.add(p.pixelSHA256);phases.add(p.phase);prior=rank!;total+=p.holdMs;
 }
 for(const name of ['park','taxi','runway','air'] as const){const points=m.routes[name];if(!Array.isArray(points)||points.length<(name==='park'?1:2)||!points.every(finitePoint))throw new Error('Trayectoria de aeronave invÃ¡lida');}
 for(const polygon of m.pavedAreas)if(!Array.isArray(polygon)||polygon.length<3||!polygon.every(finitePoint))throw new Error('CalibraciÃ³n de pavimento invÃ¡lida');
 if(phases.size!==7||m.poses[0]!.phase!=='parked'||m.poses.at(-1)!.phase!=='climb'||total<4000||total>15000)throw new Error('El primer vuelo no tiene todas sus etapas');
 return m;
}

export function routeProgress(pose:AircraftPose,progress:number):number{
 const t=pose.from+(pose.to-pose.from)*Math.max(0,Math.min(1,progress));
 return pose.route==='runway'?t*t:pose.route==='taxi'?t*t*(3-2*t):t;
}
export {VehiclePath as FlightCurve,mappedVehiclePoint as mappedAircraftPoint,withinSurface as withinPavedArea} from '../animation/VehicleGeometry';
