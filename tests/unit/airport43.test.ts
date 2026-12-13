import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateCinemaManifest,CinemaClock} from '../../src/bridge42b/CinemaClock';
import {validateAircraftManifest,FlightCurve,mappedAircraftPoint,routeProgress,withinPavedArea} from '../../src/airport43/FlightModel';
const read=(name:string)=>JSON.parse(readFileSync('public/assets/airport43/'+name,'utf8'));

describe('aeropuerto: película física y vuelo completo',()=>{
 it('publica45 escenas únicas locales y conserva sus bytes de referencia',()=>{
  const film=validateCinemaManifest(read('manifest.json'));
  expect(film.sceneId).toBe('airport');expect(film.frames).toHaveLength(45);
  expect(film.completionRole).toBe('ready-for-first-flight');
  for(const f of film.frames){expect(existsSync('public/'+f.path)).toBe(true);expect(createHash('sha256').update(readFileSync('public/'+f.path)).digest('hex')).toBe(f.sha256);}
 });
 it('no completa el vuelo por tiempo si falta el último dibujo',()=>{
  const m=validateAircraftManifest(read('flight.json'));
  const frames=m.poses.map((p,i)=>({id:p.id,path:m.pages[0]!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:7,label:p.label,complete:i===m.poses.length-1}));
  const clock=new CinemaClock(frames,frames.at(-1)!.id);
  clock.update(999999);expect(clock.done).toBe(false);
  for(let i=0;i<frames.length-1;i++){clock.acknowledgeDraw(i);clock.update(999999);}
  clock.update(999999);expect(clock.done).toBe(false);expect(clock.displayedFrames).toHaveLength(frames.length-1);
  clock.acknowledgeDraw(frames.length-1);clock.update(frames.at(-1)!.holdMs);expect(clock.done).toBe(true);
 });
 it('mantiene ambas ruedas sobre pavimento durante rodaje y carrera',()=>{
  const m=validateAircraftManifest(read('flight.json'));
  for(const p of m.poses.filter(p=>p.onGround!=='none')){
   const route=new FlightCurve(m.routes[p.route]);
   for(let i=0;i<=40;i++){
    const anchor=route.at(routeProgress(p,i/40));
    for(const gear of [p.mainGear,...(p.onGround==='all'?[p.noseGear]:[])]){
     expect(gear).not.toBeNull();const point=mappedAircraftPoint(anchor,p,gear!,m.scale);
     expect(withinPavedArea(point,m.pavedAreas),p.id+' / '+JSON.stringify(point)).toBe(true);
    }
   }
  }
 });
 it('la trayectoria y el cambio de pose no teletransportan el avión',()=>{
  const m=validateAircraftManifest(read('flight.json'));
  for(let i=1;i<m.poses.length;i++){
   const a=m.poses[i-1]!,b=m.poses[i]!;
   const end=new FlightCurve(m.routes[a.route]).at(routeProgress(a,1)),start=new FlightCurve(m.routes[b.route]).at(routeProgress(b,0));
   expect(Math.hypot(end[0]-start[0],end[1]-start[1])).toBeLessThan(.01);
  }
  const last=m.poses.at(-1)!,anchor=new FlightCurve(m.routes[last.route]).at(1);
  if(m.facing==='right')expect(anchor[0]+(last.bounds[0]-last.pivot[0])*m.scale).toBeGreaterThan(1920);
  else expect(anchor[0]+(last.bounds[2]-last.pivot[0])*m.scale).toBeLessThan(0);
 });
 it('muestra las 104 poses dentro del encuadre antes de permitir la salida final',()=>{
  const m=validateAircraftManifest(read('flight.json'));
  for(const p of m.poses){const anchor=new FlightCurve(m.routes[p.route]).at(routeProgress(p,0));
   expect(anchor[0]+(p.bounds[2]-p.pivot[0])*m.scale,p.id).toBeGreaterThan(0);
   expect(anchor[0]+(p.bounds[0]-p.pivot[0])*m.scale,p.id).toBeLessThan(1920);
   expect(anchor[1]+(p.bounds[3]-p.pivot[1])*m.scale,p.id).toBeGreaterThan(0);
   expect(anchor[1]+(p.bounds[1]-p.pivot[1])*m.scale,p.id).toBeLessThan(1080);
  }
 });
 it('rechaza atlas ausentes, poses duplicadas y ventanas de duración inválidas',()=>{
  const manifest=read('flight.json');expect(validateAircraftManifest(manifest).poses).toHaveLength(104);
  for(const mutate of [(m:any)=>m.poses.pop(),(m:any)=>m.poses[1].pixelSHA256=m.poses[0].pixelSHA256,(m:any)=>m.pages[0].image='https://example.com/plane.webp',(m:any)=>m.poses[0].mainGear=null,(m:any)=>m.poses[0]=null]){const copy=structuredClone(manifest);mutate(copy);expect(()=>validateAircraftManifest(copy)).toThrow();}
 });
});
