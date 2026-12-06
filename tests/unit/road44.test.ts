import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {validateTrafficManifest} from '../../src/road44/TrafficModel';
import {VehiclePath,mappedVehiclePoint,withinSurface} from '../../src/animation/VehicleGeometry';
import {CinemaClock,validateCinemaManifest} from '../../src/bridge42b/CinemaClock';
const read=()=>JSON.parse(readFileSync('public/assets/road44/traffic.json','utf8'));
describe('carretera: recorridos físicos completos',()=>{
 it('publica45 escenas únicas completas con su integridad local y ocho etapas',()=>{
  const film=validateCinemaManifest(JSON.parse(readFileSync('public/assets/road44/manifest.json','utf8')));
  expect(film.sceneId).toBe('road');expect(film.completionRole).toBe('ready-for-first-journey');expect(film.frames).toHaveLength(45);expect(new Set(film.frames.map(f=>f.stage)).size).toBe(8);
  expect(film.frames.reduce((total,f)=>total+f.holdMs,0)).toBe(9600);
  for(const f of film.frames)expect(createHash('sha256').update(readFileSync('public/'+f.path)).digest('hex')).toBe(f.sha256);
 });
 it('publica dos modelos de12poses enteras y detenciones sin teletransporte',()=>{
  const m=validateTrafficManifest(read());expect(m.vehicles.map(v=>v.id)).toEqual(['bus','car']);
  for(const v of m.vehicles){expect(v.poses).toHaveLength(12);for(let i=1;i<v.poses.length;i++)expect(v.poses[i]!.path[0]).toEqual(v.poses[i-1]!.path.at(-1));expect(v.poses.at(-1)!.path[0]).toEqual(v.poses.at(-1)!.path.at(-1));}
 });
 it('mantiene las ruedas medidas sobre el pavimento durante ambos recorridos',()=>{
  const m=validateTrafficManifest(read());
  for(const v of m.vehicles)for(const p of v.poses){const path=new VehiclePath(p.path);for(let i=0;i<=40;i++)for(const wheel of p.wheels){const point=mappedVehiclePoint(path.at(i/40),p,wheel,v.scale);expect(withinSurface(point,m.pavedAreas),p.id+' / '+i+' / '+JSON.stringify(point)).toBe(true);}}
 });
 it('exige todos los dibujos y el último tiempo de detención para llegar',()=>{
  const m=validateTrafficManifest(read());for(const v of m.vehicles){const frames=v.poses.map((p,i)=>({id:p.id,path:m.pages[0]!.image,sha256:p.pixelSHA256,holdMs:p.holdMs,stage:7,label:p.label,complete:i===11}));const c=new CinemaClock(frames,frames[11]!.id);c.update(999999);expect(c.done).toBe(false);for(let i=0;i<11;i++){c.acknowledgeDraw(i);c.update(999999);}expect(c.done).toBe(false);c.acknowledgeDraw(11);c.update(frames[11]!.holdMs-1);expect(c.done).toBe(false);c.update(1);expect(c.done).toBe(true);expect(c.displayedFrames).toHaveLength(12);}
 });
 it('rechaza poses repetidas, cortes de recorrido y medios externos',()=>{
  for(const mutate of [(m:any)=>m.vehicles[0].poses.pop(),(m:any)=>m.vehicles[1].poses[0].pixelSHA256=m.vehicles[0].poses[0].pixelSHA256,(m:any)=>m.vehicles[0].poses[1].path[0][0]+=50,(m:any)=>m.pages[0].image='https://example.com/car.webp',(m:any)=>m.vehicles[0].poses[11].path[1][1]+=5]){const copy=read();mutate(copy);expect(()=>validateTrafficManifest(copy)).toThrow();}
 });
});
