import {describe,it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {HERO_GEOMETRY as g,heroSpriteY,heroBasket} from '../../src/bridge42b/HeroGeometry';
import {crossesBasket} from '../../src/gameplay/CollisionSystem';
const m=JSON.parse(readFileSync('public/assets/bridge42b/manifest.json','utf8'));
describe('joint full-pose scale, ground, basket and capture profile',()=>{
 it('keeps feet on the measured ground and every pose inside movement boundaries',()=>{
  const fs=m.frames.filter((f:any)=>f.key.startsWith('hero-'));expect(fs.length).toBeGreaterThan(100);
  for(const f of fs){const [left,top,right,bottom]=f.visibleBounds,feet=heroSpriteY()+(bottom-g.frameSize)*g.scale;expect(Math.abs(feet-g.groundY)).toBeLessThanOrEqual(2);expect(g.minX+(left-192)*g.scale).toBeGreaterThan(0);expect(g.maxX+(right-192)*g.scale).toBeLessThan(1920);const height=(bottom-top)*g.scale;expect(height/1080).toBeGreaterThan(.25);expect(height/1080).toBeLessThan(.312);}
 });
 it('scales mouth position and area with the same constant ratio and catches once crossing the opening',()=>{
  for(const f of m.frames.filter((f:any)=>f.key.startsWith('hero-'))){const b=heroBasket(960,f.basket);expect(b.width).toBe(f.basket.width*g.scale);expect(b.height).toBe(f.basket.height*g.scale);expect(b.y).toBe(heroSpriteY()+(f.basket.y-384)*g.scale);expect(crossesBasket(b.y-g.objectRadius-30,b.y-g.objectRadius+4,b.x,g.objectRadius,b)).toBe(true);expect(crossesBasket(b.y-200,b.y-150,b.x,g.objectRadius,b)).toBe(false);}
 });
});
