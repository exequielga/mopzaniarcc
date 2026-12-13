import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validateTrafficManifest} from '../../src/road44/TrafficModel';
import {validateAircraftManifest,type FlightRoute} from '../../src/airport43/FlightModel';
import {VehiclePath,mappedVehiclePoint,withinSurface} from '../../src/animation/VehicleGeometry';
import {integratedTraffic,integratedFlight,roadPlacement,aircraftPlacement,ROAD_ROOF_HEIGHTS,contactShadow,AIRPORT_TREE} from '../../src/animation/VisualIntegration';
const road=integratedTraffic(validateTrafficManifest(JSON.parse(readFileSync('public/assets/road44/traffic.json','utf8'))));
const air=integratedFlight(validateAircraftManifest(JSON.parse(readFileSync('public/assets/airport43/flight.json','utf8'))));
const curves=Object.fromEntries(Object.entries(air.routes).map(([key,points])=>[key,new VehiclePath(points)])) as Record<FlightRoute,VehiclePath>;
describe('05-I.8 · calibrated physical integration',()=>{
 it('keeps every road wheel on the surveyed pavement with the actual projected scale',()=>{
  for(const v of road.vehicles)for(const [index,p] of v.poses.entries())for(let i=0;i<=60;i++){
   const s=roadPlacement(v.id,index,p,i/60,new VehiclePath(p.path));expect(s.scale).toBeGreaterThan(0);expect(s.scale).toBeLessThan(1);
   for(const wheel of p.wheels){const q=mappedVehiclePoint(s.anchor,p,wheel,s.scale);expect(withinSurface(q,road.pavedAreas),`${p.id} t=${i/60} ${q}`).toBe(true);}
  }
 });
 it('registers roof heights continuously across differently sized complete drawings',()=>{
  for(const v of road.vehicles)for(let i=1;i<v.poses.length;i++){
   const a=v.poses[i-1]!,b=v.poses[i]!,end=roadPlacement(v.id,i-1,a,1,new VehiclePath(a.path)),start=roadPlacement(v.id,i,b,0,new VehiclePath(b.path));
   expect(Math.hypot(end.anchor[0]-start.anchor[0],end.anchor[1]-start.anchor[1])).toBeLessThan(1e-8);expect((a.pivot[1]-a.bounds[1])*end.scale).toBeCloseTo((b.pivot[1]-b.bounds[1])*start.scale,8);
  }
  expect(Math.max(...ROAD_ROOF_HEIGHTS.bus)/Math.max(...ROAD_ROOF_HEIGHTS.car)).toBeGreaterThan(1.35);
  expect(Math.max(...ROAD_ROOF_HEIGHTS.bus)/Math.max(...ROAD_ROOF_HEIGHTS.car)).toBeLessThan(1.7);
  const car=road.vehicles[1]!,p=car.poses[0]!,s=roadPlacement('car',0,p,0,new VehiclePath(p.path));expect(s.anchor[0]+(p.bounds[0]-p.pivot[0])*s.scale).toBeGreaterThan(1430);
  const bus=road.vehicles[0]!.poses.at(-1)!,stop=roadPlacement('bus',11,bus,1,new VehiclePath(bus.path));
  expect(stop.anchor[0]+(bus.bounds[0]-bus.pivot[0])*stop.scale).toBeGreaterThan(s.anchor[0]+(p.bounds[2]-p.pivot[0])*s.scale+10);
 });
 it('keeps both aircraft gear contacts on actual pavement through taxi and rotation',()=>{
  for(const p of air.poses.filter(p=>p.onGround!=='none'))for(let i=0;i<=60;i++){
   const s=aircraftPlacement(p,i/60,curves,air.calibration==='06-B'?air.scale:1);for(const gear of [p.mainGear,...(p.onGround==='all'?[p.noseGear]:[])]){
    const q=mappedVehiclePoint(s.anchor,p,gear!,s.scale);expect(withinSurface(q,air.pavedAreas),`${p.id} t=${i/60} ${q}`).toBe(true);
   }
  }
 });
 it('preserves continuous route and perspective across all 104 poses and draws before exit',()=>{
  for(let i=0;i<air.poses.length;i++){
   const p=air.poses[i]!,s=aircraftPlacement(p,0,curves,air.calibration==='06-B'?air.scale:1);expect(s.anchor[0]+(p.bounds[2]-p.pivot[0])*s.scale,p.id).toBeGreaterThan(0);expect(s.anchor[0]+(p.bounds[0]-p.pivot[0])*s.scale,p.id).toBeLessThan(1920);
   if(i){const a=aircraftPlacement(air.poses[i-1]!,1,curves,air.calibration==='06-B'?air.scale:1);expect(Math.hypot(a.anchor[0]-s.anchor[0],a.anchor[1]-s.anchor[1]),p.id).toBeLessThan(.01);expect(a.scale).toBeCloseTo(s.scale,8);}
  }
  const p=air.poses.at(-1)!,s=aircraftPlacement(p,1,curves,air.calibration==='06-B'?air.scale:1);expect(s.anchor[0]+(p.bounds[0]-p.pivot[0])*s.scale).toBeGreaterThan(1920);
 });
 it('places light, shallow ground shadows at the measured wheel contacts',()=>{
  const s=contactShadow([[100,500],[200,510]],250);expect(s.x).toBe(152);expect(s.y).toBe(506.5);expect(s.height).toBeLessThanOrEqual(7);expect(s.alpha).toBeLessThan(.3);
 });
 it('clears the complete foreground tree at every sample without raising the aircraft depth',()=>{
  const treeRight=Math.max(...AIRPORT_TREE.flat().map(p=>p[0]));
  for(const p of air.poses)for(let i=0;i<=30;i++){const s=aircraftPlacement(p,i/30,curves,air.calibration==='06-B'?air.scale:1);expect(s.anchor[0]+(p.bounds[0]-p.pivot[0])*s.scale).toBeGreaterThan(treeRight+200);expect(s.depth).toBe(4.1);}
  const raw=validateAircraftManifest(JSON.parse(readFileSync('public/assets/airport43/flight.json','utf8')));expect(air.poses.map(p=>p.pixelSHA256)).toEqual(raw.poses.map(p=>p.pixelSHA256));expect(air.poses.map(p=>p.id)).toEqual(raw.poses.map(p=>p.id));
 });
});
