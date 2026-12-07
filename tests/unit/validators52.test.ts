import{describe,it,expect}from'vitest';
import{readFileSync}from'node:fs';
import{validateCinemaManifest,MIN_DRAW_HOLD_MS}from'../../src/bridge42b/CinemaClock';
import{validateWaterCeremony}from'../../src/water45/CeremonyModel';
import{validateAircraftManifest}from'../../src/airport43/FlightModel';
import{validateTrafficManifest}from'../../src/road44/TrafficModel';
const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
describe('24fps allowance without relaxing content integrity',()=>{
 it('admits an explicitly configured24fps scene but retains path, uniqueness, final and count checks',()=>{
  const film=read('src/bridge42b/cinema.generated.json');film.frames[1].holdMs=MIN_DRAW_HOLD_MS;film.frames[0].holdMs+=200;expect(validateCinemaManifest(film)).toBe(film);
  for(const mutate of [(m:any)=>m.frames[1].holdMs=40,(m:any)=>m.frames[1].dwell='unknown',(m:any)=>m.frames[1].sha256=m.frames[0].sha256,(m:any)=>m.frames[1].path='https://example.com/art.webp',(m:any)=>m.frames[1].complete=true]){const copy=structuredClone(film);mutate(copy);expect(()=>validateCinemaManifest(copy)).toThrow();}
  expect(()=>validateCinemaManifest({...film,frames:[...film.frames,...film.frames]})).toThrow();
 });
 it('admits24fps complete water poses while preserving actor identity, atlas budget and registration',()=>{
  const m=read('public/assets/water45/ceremony.json');m.actors[0].poses[1].holdMs=MIN_DRAW_HOLD_MS;expect(validateWaterCeremony(m)).toBe(m);
  for(const mutate of [(x:any)=>x.actors[0].poses[1].holdMs=40,(x:any)=>x.actors[0].poses[1].drawingScale+=.1,(x:any)=>x.actors[1].id='hero',(x:any)=>x.actors[0].poses[1].sha256=x.actors[0].poses[0].sha256,(x:any)=>x.pages.forEach((p:any)=>{p.width=2048;p.height=2048;})]){const copy=structuredClone(m);mutate(copy);expect(()=>validateWaterCeremony(copy)).toThrow();}
 });
 it('admits configured24fps vehicle poses without changing their count or trajectory contracts',()=>{
  const flight=read('public/assets/airport43/flight.json');flight.poses[1].holdMs=MIN_DRAW_HOLD_MS;expect(validateAircraftManifest(flight)).toBe(flight);flight.poses[1].holdMs=40;expect(()=>validateAircraftManifest(flight)).toThrow();
  const road=read('public/assets/road44/traffic.json');road.vehicles[0].poses[1].holdMs=MIN_DRAW_HOLD_MS;expect(validateTrafficManifest(road)).toBe(road);road.vehicles[0].poses[1].holdMs=40;expect(()=>validateTrafficManifest(road)).toThrow();
 });
});
