import {describe,expect,it} from 'vitest';
import {ambientPose,cleanSpanish,contactDepth,worksiteOverview,worksiteProgress,WORKSITE_STYLE} from '../../src/artistic/WorksitePolishModel';
describe('05-E · presentación de obras',()=>{
 it('diferencia las cuatro identidades sin alterar las etapas',()=>{
  expect(Object.keys(WORKSITE_STYLE)).toHaveLength(4);
  expect(new Set(Object.values(WORKSITE_STYLE).map(x=>x.accent)).size).toBe(4);
 });
 it('no confunde el último fotograma solicitado con obra completa',()=>{
  expect(worksiteProgress(7,false,false).finished).toBe(false);
  expect(worksiteProgress(7,true,false).awaitingInauguration).toBe(true);
  expect(worksiteProgress(7,true,true).finished).toBe(true);
  expect(worksiteProgress(0,false,false).group).toBe(0);
 });
 it('ordena apoyos según profundidad sin cruzar el plano del protagonista',()=>{
  expect(contactDepth(800)).toBeGreaterThan(contactDepth(730));
  expect(contactDepth(1080)).toBeLessThan(19);
 });
 it('mantiene coordenadas de vista general en el mundo lógico',()=>{
  const p=worksiteOverview(480,335,960,540);
  expect(p.scale).toBeCloseTo(920/1920);
  expect(p.offset[0]).toBe(20);
  expect(p.offset[1]+1080*p.scale/2).toBeCloseTo(335);
 });
 it('mantiene ondas ancladas y nubes acotadas',()=>{
  const o={x:1450,y:195};
  for(let t=0;t<60000;t+=500){
   const bridge=ambientPose('bridge',0,o,t);expect([bridge.x,bridge.y]).toEqual([o.x,o.y]);
   const sky=ambientPose('airport',0,o,t);expect(Math.abs(sky.x-o.x)).toBeLessThanOrEqual(24);expect(sky.y).toBe(o.y);
  }
 });
 it('repara etiquetas mojibake reversibles y conserva español válido',()=>{
  expect(cleanSpanish('Â¡La comunidad estÃ¡ conectada!')).toBe('¡La comunidad está conectada!');
  expect(cleanSpanish('¡Abramos la llave!')).toBe('¡Abramos la llave!');
 });
});
