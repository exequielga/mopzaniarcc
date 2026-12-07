import {MIN_DRAW_HOLD_MS} from '../bridge42b/CinemaClock';
import type {WholePose} from '../animation/WholePoseActor';
import type {VehiclePoint} from '../animation/VehicleGeometry';

export type WaterRole='hero'|'child'|'community';
export type WaterPhase='expectation'|'opening'|'first-drops'|'benefit'|'care'|'jump'|'celebration'|'recognition'|'child'|'community';
export interface WaterPose extends WholePose {readonly phase:WaterPhase;readonly drawingScale:number;readonly groundContactX:number}
export interface WaterActor {readonly id:WaterRole;readonly scale:number;readonly position:VehiclePoint;readonly fps:number;readonly poses:readonly WaterPose[]}
export interface WaterCeremony {readonly version:1;readonly pages:readonly {key:string;image:string;data:string;width:number;height:number;sha256:string}[];readonly actors:readonly WaterActor[]}
const point=(raw:unknown):raw is VehiclePoint=>Array.isArray(raw)&&raw.length===2&&raw.every(v=>typeof v==='number'&&Number.isFinite(v)&&v>=0&&v<=2048);
export const WATER_ATLAS_BUDGET_BYTES=256*1024*1024;
const phases=['expectation','opening','first-drops','benefit','care','jump','celebration','recognition','child','community'];
export function validateWaterCeremony(raw:unknown):WaterCeremony{
 const m=raw as WaterCeremony|null;
 if(!m||m.version!==1||!Array.isArray(m.pages)||m.pages.length<3||m.pages.length>32||!Array.isArray(m.actors)||m.actors.length!==3)throw new Error('La inauguración de agua está incompleta');
 const pages=new Map<string,WaterCeremony['pages'][number]>();
 for(const page of m.pages){if(!page||!/^water45-[a-z0-9-]+$/.test(page.key)||pages.has(page.key)||!/^assets\/water45\/[a-z0-9-]+\.webp$/.test(page.image)||!/^assets\/water45\/[a-z0-9-]+\.json$/.test(page.data)||!Number.isInteger(page.width)||!Number.isInteger(page.height)||page.width<512||page.height<512||page.width>2048||page.height>2048||!/^[a-f0-9]{64}$/.test(page.sha256))throw new Error('Atlas local de inauguración inválido');pages.set(page.key,page);}
 if(m.pages.reduce((bytes,p)=>bytes+p.width*p.height*4,0)>WATER_ATLAS_BUDGET_BYTES)throw new Error('La inauguración supera el presupuesto de atlas');
 const roles=new Set<string>(),ids=new Set<string>(),hashes=new Set<string>(),registered=new Map<string,number>();
 for(const actor of m.actors){
  if(!actor||!['hero','child','community'].includes(actor.id)||roles.has(actor.id)||!point(actor.position)||actor.position[0]>1920||actor.position[1]>1080||!Number.isFinite(actor.scale)||actor.scale<=0||actor.scale>2||!Number.isFinite(actor.fps)||actor.fps<8||actor.fps>24||!Array.isArray(actor.poses)||actor.poses.length<(actor.id==='hero'?60:actor.id==='child'?18:12)||actor.poses.length>120)throw new Error('Actor completo de agua inválido');roles.add(actor.id);
  let stage=-1,priorPhase=-1;const seenPhases=new Set<string>();
  for(const [index,p]of actor.poses.entries()){
   const page=p&&pages.get(p.page);
   if(!p||!page||typeof p.id!=='string'||ids.has(p.id)||!/^pose-\d+$/.test(p.frame)||p.path!==page.image||!/^[a-f0-9]{64}$/.test(p.sha256)||hashes.has(p.sha256)||!point(p.pivot)||!Array.isArray(p.bounds)||p.bounds.length!==4||p.bounds.some((v:number)=>!Number.isFinite(v)||v<0||v>2048)||p.bounds[2]<=p.bounds[0]||p.bounds[3]<=p.bounds[1]||!Number.isFinite(p.groundContactX)||p.groundContactX<0||p.groundContactX>2048||!Number.isFinite(p.drawingScale)||p.drawingScale<.15||p.drawingScale>2||!Number.isFinite(p.holdMs)||p.holdMs+.000001<MIN_DRAW_HOLD_MS||p.holdMs>2000||!Number.isInteger(p.stage)||p.stage<0||p.stage<stage||p.stage>1||(p.dwell!==undefined&&!['continuous','narrative'].includes(p.dwell))||!phases.includes(p.phase)||p.complete!==(index===actor.poses.length-1))throw new Error('Pose de inauguración inválida');
   const rank=phases.indexOf(p.phase);
   if(actor.id==='hero'){if(rank>7||rank<priorPhase||p.stage!==(rank<=3?0:1))throw new Error('La ceremonia del agua no sigue el orden de apertura y beneficio');seenPhases.add(p.phase);priorPhase=rank;}
   else if(p.phase!==actor.id)throw new Error('La acción no corresponde al actor completo');
   if(registered.has(p.page)&&registered.get(p.page)!==p.drawingScale)throw new Error('El registro de un dibujo no puede pulsar su escala');registered.set(p.page,p.drawingScale);ids.add(p.id);hashes.add(p.sha256);stage=p.stage;
  }
  if(actor.id==='hero'&&seenPhases.size!==8)throw new Error('Falta una acción narrativa completa');
 }
 return m;
}
