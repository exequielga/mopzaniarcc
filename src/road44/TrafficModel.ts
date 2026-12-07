import {MIN_DRAW_HOLD_MS} from '../bridge42b/CinemaClock';
import type {VehiclePoint} from '../animation/VehicleGeometry';
export interface TrafficPose {
 readonly id:string;readonly frame:string;readonly page:string;readonly pixelSHA256:string;
 readonly bounds:readonly[number,number,number,number];readonly pivot:VehiclePoint;
 readonly wheels:readonly VehiclePoint[];readonly path:readonly VehiclePoint[];
 readonly holdMs:number;readonly label:string;
}
export interface RoadVehicle {readonly id:'bus'|'car';readonly scale:number;readonly lane:'outbound'|'inbound';readonly poses:readonly TrafficPose[]}
export interface TrafficManifest {
 readonly version:1;readonly frameSize:VehiclePoint;
 readonly pages:readonly{key:string;image:string;data:string;width:number;height:number}[];
 readonly vehicles:readonly RoadVehicle[];
 readonly pavedAreas:readonly(readonly VehiclePoint[])[];
 readonly foregroundOcclusions:readonly{readonly id:string;readonly polygon:readonly VehiclePoint[]}[];
}
const point=(p:unknown):p is VehiclePoint=>Array.isArray(p)&&p.length===2&&p.every(n=>typeof n==='number'&&Number.isFinite(n)&&n>=0&&n<=4096);
export function validateTrafficManifest(raw:unknown):TrafficManifest{
 const m=raw as TrafficManifest|null;
 if(!m||m.version!==1||!point(m.frameSize)||!Array.isArray(m.pages)||m.pages.length!==2||!Array.isArray(m.vehicles)||m.vehicles.length!==2||!Array.isArray(m.pavedAreas)||!m.pavedAreas.length)throw new Error('Primer recorrido incompleto');
 const pages=new Set<string>(),ids=new Set<string>(),hashes=new Set<string>();
 for(const p of m.pages){if(!/^road44-vehicle-[01]$/.test(p.key)||pages.has(p.key)||!/^assets\/road44\/vehicle-[01]\.webp$/.test(p.image)||!/^assets\/road44\/vehicle-[01]\.json$/.test(p.data)||!Number.isInteger(p.width)||!Number.isInteger(p.height)||p.width<1||p.height<1||p.width>4096||p.height>4096)throw new Error('Atlas vial invÃ¡lido');pages.add(p.key);}
 for(const [index,v] of m.vehicles.entries()){
  if(v.id!==['bus','car'][index]||v.lane!==['outbound','inbound'][index]||!Number.isFinite(v.scale)||v.scale<=0||v.scale>1||!Array.isArray(v.poses)||v.poses.length!==12)throw new Error('VehÃ­culo completo invÃ¡lido');
  let total=0,previous:VehiclePoint|undefined;
  for(const p of v.poses){
   if(!p||typeof p.id!=='string'||ids.has(p.id)||!pages.has(p.page)||typeof p.frame!=='string'||!/^[a-f0-9]{64}$/.test(p.pixelSHA256)||hashes.has(p.pixelSHA256)||!point(p.pivot)||!Array.isArray(p.bounds)||p.bounds.length!==4||!p.bounds.every(Number.isFinite)||p.bounds[0]<0||p.bounds[1]<0||p.bounds[2]<=p.bounds[0]||p.bounds[3]<=p.bounds[1]||p.bounds[2]>m.frameSize[0]||p.bounds[3]>m.frameSize[1]||!Array.isArray(p.wheels)||p.wheels.length<2||!p.wheels.every(point)||!Array.isArray(p.path)||p.path.length<2||!p.path.every(point)||!Number.isFinite(p.holdMs)||p.holdMs+.000001<MIN_DRAW_HOLD_MS||p.holdMs>2000||typeof p.label!=='string')throw new Error('Pose vial invÃ¡lida');
   if(previous&&(previous[0]!==p.path[0]![0]||previous[1]!==p.path[0]![1]))throw new Error('Recorrido vial discontinuo');
   previous=p.path.at(-1)!;ids.add(p.id);hashes.add(p.pixelSHA256);total+=p.holdMs;
  }
  const last:TrafficPose=v.poses.at(-1)!;if(last.path.some(p=>p[0]!==previous![0]||p[1]!==previous![1])||total<4000||total>12000)throw new Error('Falta llegada y detenciÃ³n');
 }
 for(const polygon of m.pavedAreas)if(!Array.isArray(polygon)||polygon.length<3||!polygon.every(point))throw new Error('Falta calibraciÃ³n del pavimento');
 if(!Array.isArray(m.foregroundOcclusions)||m.foregroundOcclusions.length!==2||m.foregroundOcclusions.some(p=>!['left-sign','right-sign'].includes(p.id)||!Array.isArray(p.polygon)||p.polygon.length<3||!p.polygon.every(point)))throw new Error('Falta calibraciÃ³n de oclusiones');
 return m;
}
