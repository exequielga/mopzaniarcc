import {describe,expect,it} from 'vitest';
import {viewportGeometry,illustratedFallY,MAX_SKY_CROP,WORLD_WIDTH,WORLD_HEIGHT} from '../../src/platform/ViewportGeometry';

describe('05-D.2: geometría panorámica',()=>{
 for(const [w,h] of [[667,375],[844,390],[932,430],[1311,519],[1200,400]]){
  it(`conserva el suelo y la anchura del mundo en ${w}×${h}`,()=>{
   const g=viewportGeometry(w!,h!,true);
   expect(g.width/g.height).toBeCloseTo(WORLD_WIDTH/WORLD_HEIGHT,8);
   expect(g.width).toBeLessThanOrEqual(w!+.001);
   expect(g.top+g.height).toBeLessThanOrEqual(h!+.001);
   expect(g.cropTop).toBeLessThanOrEqual(MAX_SKY_CROP+.001);
   expect(g.spawnY*g.scale+g.top-48*g.scale).toBeGreaterThanOrEqual(66-.001);
   expect(illustratedFallY(0,g.spawnY)).toBe(g.spawnY);
   expect(illustratedFallY(1,g.spawnY)).toBeCloseTo(940);
   expect(g.visibleWidth/w!).toBeGreaterThanOrEqual(.85);
  });
 }
 it('no recorta cinematográficas, escritorio ni menús',()=>{for(const [w,h] of [[844,390],[1311,519],[390,844],[1920,1080]]){const g=viewportGeometry(w!,h!,false);expect(g.cropTop).toBe(0);expect(g.top).toBeGreaterThanOrEqual(0);expect(g.height).toBeLessThanOrEqual(h!+.001);expect(g.spawnY).toBe(130);}});
 it('la captura y los tiempos originales no cambian',()=>{expect(illustratedFallY(0,130)).toBe(130);expect(illustratedFallY(.5,130)).toBe(535);expect(illustratedFallY(1,130)).toBe(940);expect(illustratedFallY(1,450)).toBe(940);});
});
