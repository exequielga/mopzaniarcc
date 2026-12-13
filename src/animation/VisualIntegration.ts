import {VehiclePath,type VehiclePoint} from './VehicleGeometry';
import type {TrafficManifest,TrafficPose} from '../road44/TrafficModel';
import type {AircraftManifest,AircraftPose,FlightRoute} from '../airport43/FlightModel';
import {routeProgress} from '../airport43/FlightModel';
import type {WholePosePlacement} from './WholePoseActor';

/** 05-I.8 survey in the fixed 1920x1080 illustration space. Heights are roof
 * above wheel contact, not texture size. Native pose registration is separate
 * from camera distance: the twelve drawings have different authored sizes. */
export const ROAD_ROOF_HEIGHTS={
 bus:[80,94,122,148,158,158,140,111,100,90,82,78,78],
 car:[55,67,87,104,112,112,109,98,76,62,56,55,55],
} as const;
export const ROAD_FAMILY_DEPARTURE:VehiclePoint=[1510,489];
export const ROAD_BUS_ARRIVAL:VehiclePoint=[1625,489];
export function integratedTraffic(raw:TrafficManifest):TrafficManifest{
 return{...raw,vehicles:raw.vehicles.map(v=>({...v,poses:v.poses.map((p,i)=>{
  if(v.id==='car'&&i===0)return{...p,path:[ROAD_FAMILY_DEPARTURE,...p.path.slice(1)]};
  if(v.id==='bus'&&i===9)return{...p,path:[p.path[0]!,[1660,497]]};
  if(v.id==='bus'&&i===10)return{...p,path:[[1660,497],ROAD_BUS_ARRIVAL]};
  if(v.id==='bus'&&i===11)return{...p,path:[ROAD_BUS_ARRIVAL,ROAD_BUS_ARRIVAL]};
  return p;
 })}))};
}
const mix=(a:number,b:number,t:number)=>a+(b-a)*Math.max(0,Math.min(1,t));
export function roadPlacement(id:'bus'|'car',index:number,p:TrafficPose,t:number,path:VehiclePath):WholePosePlacement{
 const roof=ROAD_ROOF_HEIGHTS[id],height=mix(roof[index]!,roof[index+1]!,t),anchor=path.at(t);
 return{anchor,scale:height/(p.pivot[1]-p.bounds[1]),depth:4+anchor[1]/10000};
}
export function contactShadow(wheels:readonly VehiclePoint[],bodyWidth:number){
 const x=wheels.reduce((n,p)=>n+p[0],0)/wheels.length,y=wheels.reduce((n,p)=>n+p[1],0)/wheels.length;
 const width=Math.max(...wheels.map(p=>p[0]))-Math.min(...wheels.map(p=>p[0]))+bodyWidth*.10;
 return{x:x+2,y:y+1.5,width,height:Math.max(3,Math.min(7,width*.04)),alpha:.24};
}

/** Main-gear ground projection, towards the right-hand runway exit. All104
 * whole views are reflected together, including surveyed pivots and gear.
 * No rotation or invented view supplies the aircraft attitude. This avoids
 * the near tree rather than disguising a collision with a landscape patch. */
export const FLIGHT_ROUTES:Readonly<Record<FlightRoute,readonly VehiclePoint[]>>={
 park:[[1030,580]],
 taxi:[[1030,580],[1100,587],[1160,589],[1200,603],[1212,627],[1200,653]],
 runway:[[1200,653],[1280,648.5],[1360,644],[1450,639]],
 air:[[1450,639],[1550,617],[1660,582],[1770,537],[1870,486],[1990,423],[2120,345]],
};
export const FLIGHT_SCALE:Readonly<Record<FlightRoute,readonly[number,number]>>={park:[.95,.95],taxi:[.95,1.02],runway:[1.02,1.08],air:[1.08,1]};
export function integratedFlight(raw:AircraftManifest):AircraftManifest{if(raw.calibration==='06-B')return raw;return{...raw,scale:FLIGHT_SCALE.air[1],routes:FLIGHT_ROUTES,poses:raw.poses.map(p=>{const w=p.bounds[2],reflect=(q:VehiclePoint):VehiclePoint=>[w-q[0],q[1]];return{...p,pivot:reflect(p.pivot),mainGear:p.mainGear?reflect(p.mainGear):null,noseGear:p.noseGear?reflect(p.noseGear):null};})};}
export function aircraftPlacement(p:AircraftPose,t:number,curves:Readonly<Record<FlightRoute,VehiclePath>>,baseScale=1):WholePosePlacement{
 const progress=routeProgress(p,t),range=FLIGHT_SCALE[p.route];return{anchor:curves[p.route].at(progress),scale:baseScale*mix(range[0],range[1],progress),depth:4.1};
}
/** Surveyed crown clusters and trunk, retained for the clearance regression.
 * No foreground patch is needed: the corrected flight avoids this whole tree. */
export const AIRPORT_TREE:readonly(readonly VehiclePoint[])[]=[
 [[0,337],[33,328],[60,338],[79,324],[102,337],[132,333],[149,353],[180,353],[197,376],[184,400],[201,420],[185,447],[169,459],[147,480],[121,477],[112,501],[87,505],[63,497],[45,512],[16,500],[0,506]],
 [[95,460],[116,463],[107,514],[109,554],[98,587],[103,626],[82,625],[84,584],[81,545],[86,507]],
 [[0,470],[25,473],[49,488],[69,513],[79,545],[74,563],[61,530],[44,507],[15,493],[0,491]],
];
/** Thin painted metal only. The old 56px solid band is deliberately retired. */
export const BRIDGE_RAIL:readonly(readonly VehiclePoint[])[]=[[[266,515],[1398,515],[1398,563],[266,563]]];
export const BRIDGE_BOOM:readonly(readonly VehiclePoint[])[]=[
 [[838,267],[862,274],[1361,678],[1391,725],[1369,740],[1333,704],[827,302],[826,279]],
 [[838,297],[845,297],[845,515],[838,515]],
];
