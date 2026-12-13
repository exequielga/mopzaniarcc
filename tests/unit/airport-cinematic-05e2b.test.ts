import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {validateAircraftManifest,FlightCurve,routeProgress} from '../../src/airport43/FlightModel';
import {flightShadow,runwayY} from '../../src/airport43/FlightShadow';
const m=validateAircraftManifest(JSON.parse(readFileSync('public/assets/airport43/flight.json','utf8')));
describe('05-E.2-b: despegue cinematográfico',()=>{
 it('usa 104 vistas completas, ordenadas y locales, con una única identidad de aeronave',()=>{
  expect(m.poses).toHaveLength(104);expect(new Set(m.poses.map(p=>p.pixelSHA256)).size).toBe(104);
  expect([...new Set(m.poses.map(p=>p.phase))]).toEqual(['parked','taxi','aligned','accelerating','rotate','lift-off','climb']);
  expect(m.poses.filter(p=>p.phase==='accelerating')).toHaveLength(20);
  expect(m.poses.filter(p=>p.phase==='rotate').every(p=>p.onGround==='main')).toBe(true);
  expect(m.poses.filter(p=>p.route==='air').every(p=>p.onGround==='none')).toBe(true);
 });
 it('asciende sin inversión vertical y sale del encuadre únicamente tras la última vista',()=>{
  const air=new FlightCurve(m.routes.air);let y=Infinity;
  for(let i=0;i<=100;i++){const p=air.at(i/100);expect(p[1]).toBeLessThanOrEqual(y+.1);y=p[1];}
  const p=m.poses.at(-1)!,a=air.at(routeProgress(p,0)),b=air.at(routeProgress(p,1));
  expect(a[0]+(p.bounds[2]-p.pivot[0])*m.scale).toBeGreaterThan(0);
  if(m.facing==='right')expect(b[0]+(p.bounds[0]-p.pivot[0])*m.scale).toBeGreaterThan(1920);
  else expect(b[0]+(p.bounds[2]-p.pivot[0])*m.scale).toBeLessThan(0);
 });
 it('mantiene la sombra sobre la pista y la difumina al subir',()=>{
  const route=m.routes.runway;expect(runwayY(route[0]![0],route)).toBeCloseTo(route[0]![1]);
  expect(runwayY(-100,route)).toBeGreaterThan(route.at(-1)![1]);
  const a=flightShadow([500,700],[250,490,740,710],route,'main');
  const b=flightShadow([500,600],[250,390,740,610],route,'none');
  const c=flightShadow([500,300],[250,90,740,310],route,'none');
  expect(a.alpha).toBeGreaterThan(b.alpha);expect(b.alpha).toBeGreaterThan(c.alpha);expect(c.alpha).toBe(0);expect(b.width).toBeGreaterThan(a.width);
 });
});
