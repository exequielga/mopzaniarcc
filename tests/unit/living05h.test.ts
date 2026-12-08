import {describe,it,expect} from 'vitest';
import {LivingClock,placeLayers,sampleLayer,surfaceAt,SITE_LAYERS,type SampleGrid,type Site} from '../../src/world/living/LivingWorldModel';
const sites=['bridge','airport','road','water'] as const;
function grid(painter:(x:number,y:number)=>readonly[number,number,number,number]):SampleGrid{
 const width=240,height=135,rgba=new Uint8ClampedArray(width*height*4);
 for(let y=0;y<height;y++)for(let x=0;x<width;x++)rgba.set(painter((x+.5)*1920/width,(y+.5)*1080/height),(y*width+x)*4);
 return {width,height,rgba};
}
const terrain=grid((x,y)=>y<330?[60,150,231,255]:y>710&&(x<370||x>1550)?[45,139,35,255]:y>480&&y<810&&x<1100?[43,166,184,255]:[170,120,67,255]);
const bare=grid(()=>[180,135,90,255]);
const allBlue=grid(()=>[55,145,230,255]);
describe('05-H Living Worlds',()=>{
 it('recognizes surface types, transparent and out-of-bounds pixels',()=>{
  expect(surfaceAt(terrain,600,150,'sky')).toBe(true);expect(surfaceAt(terrain,430,680,'water')).toBe(true);expect(surfaceAt(terrain,155,900,'green')).toBe(true);
  expect(surfaceAt(bare,960,150,'sky')).toBe(false);expect(surfaceAt(terrain,-1,100,'sky')).toBe(false);expect(surfaceAt(grid(()=>[55,145,230,0]),100,100,'sky')).toBe(false);
 });
 for(const site of sites)it(`places only valid layers in ${site}`,()=>{
  const p=placeLayers(site,terrain);expect(p.length).toBeGreaterThanOrEqual(2);expect(p.length).toBeLessThanOrEqual(SITE_LAYERS[site].length);expect(p.some(a=>a.spec.kind==='cloud')).toBe(true);
  expect(p.every(a=>surfaceAt(terrain,a.center.x,a.center.y,a.spec.surface))).toBe(true);
  expect(placeLayers(site,bare)).toEqual([]);expect(placeLayers(site,terrain)).toEqual(p);
  if(site!=='bridge')expect(p.some(a=>a.spec.kind==='ripple')).toBe(false);
  if(site==='airport')expect(p.some(a=>a.spec.kind==='butterfly')).toBe(false);
  for(const a of p)for(let time=0;time<60000;time+=257)for(const offset of [-1,0,1]){
   const v=sampleLayer(a,time,offset,false);expect(Math.abs(v.x-a.center.x)<=a.spec.travelX+a.spec.parallax+.001&&Math.abs(v.y-a.center.y)<=a.spec.travelY+.001&&v.alpha>=0&&v.alpha<=1).toBe(true);
  }
 });
 it('does not invent a river where one does not exist',()=>{
  // Distinguish blue sky from turquoise water, including within the river-height band.
  expect(surfaceAt(allBlue,430,680,'water')).toBe(false);
  expect(placeLayers('road',allBlue).every(p=>p.spec.kind==='cloud')).toBe(true);
  expect(placeLayers('water',bare)).toHaveLength(0);
 });
 it('reduced motion freezes the ambient pose and hides small moving elements',()=>{
  for(const p of placeLayers('bridge',terrain)){const a=sampleLayer(p,1,-1,true),b=sampleLayer(p,50000,1,true);expect(a).toEqual(b);expect(a.x).toBe(p.center.x);expect(a.y).toBe(p.center.y);expect(a.visible).toBe(['cloud','ripple'].includes(p.spec.kind));}
 });
 it('adaptive budget uses hysteresis, rejects long deltas and preserves movement bounds',()=>{
  const c=new LivingClock();for(let i=0;i<70;i++)c.step(33,1710,false);expect(c.quality).toBe('economy');const t=c.time;c.step(9000,210,false);expect(c.time).toBe(t);
  for(let i=0;i<200;i++)c.step(16,210,false);expect(c.quality).toBe('economy');for(let i=0;i<125;i++)c.step(16,210,false);expect(c.quality).toBe('full');expect(c.offset).toBeGreaterThanOrEqual(-1);expect(c.offset).toBeLessThanOrEqual(1);
  const frozen=c.time;c.step(16,1710,true);expect(c.time).toBe(frozen);expect(c.offset).toBe(0);
 });
 it('all scenarios have independent bounded budgets and safe environmental depth',()=>{
  for(const site of sites as readonly Site[]){expect(SITE_LAYERS[site].length).toBeLessThanOrEqual(9);expect(SITE_LAYERS[site].every(s=>s.depth>=2&&s.depth<4)).toBe(true);}
 });
});
