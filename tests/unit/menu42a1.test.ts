import{describe,it,expect}from'vitest';
import{readFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{matchesPreservedMenuContent}from'../helpers/preservation';
import{backgroundMap,roadEdges,roadLength,sampleRoad,truckAt,truckCycleMs,truckTravelMs,truckSpeed}from'../../src/menu/MenuRoad';
describe('Menu A.1 measured composition and physical road',()=>{
 it('preserves the accepted menu art, composition and road while B.1 corrects gameplay',()=>{
  // B.1 explicitly authorizes game changes; its frozen menu snapshot replaces
  // the historical A.1 freeze of gameplay. The archived A.1 proof is retained.
  const baseline=JSON.parse(readFileSync('docs/reconstruction/bridge-4-2b-1/MENU_PRESERVADO.json','utf8'));
  expect(Object.keys(baseline).length).toBeGreaterThan(40);
  for(const [path,hash]of Object.entries(baseline))expect(matchesPreservedMenuContent(path,hash),path).toBe(true);
 });
 it('uses native full poses above final size and keeps every visible pose within ground, screen and play-button clearance',()=>{
  const m=JSON.parse(readFileSync('public/assets/menu42a/manifest.json','utf8')),hero=m.frames.filter((f:any)=>f.key.startsWith('hormigon-'));
  expect(hero).toHaveLength(52);const scale=m.hormigonScale.targetLogicalVisibleHeight/Math.max(...hero.filter((f:any)=>f.key.startsWith('hormigon-idle')).map((f:any)=>f.visibleBounds[3]-f.visibleBounds[1]));
  for(const f of hero){const [left,top,right,bottom]=f.visibleBounds,height=(bottom-top)*scale;expect(height).toBeGreaterThan(378);expect(height).toBeLessThan(411);expect(f.sourceBounds[3]-f.sourceBounds[1]).toBeGreaterThan(height);expect(255+(left-256)*scale).toBeGreaterThan(0);expect(255+(right-256)*scale).toBeLessThan(425);expect(Math.abs(bottom-490)).toBeLessThanOrEqual(1);}
 });
 it('keeps constant distance speed through curves and stays inside surveyed road edges while visible',()=>{
  const edgeY=(edge:{x:number;y:number}[],x:number)=>{for(let i=1;i<edge.length;i++){const a=edge[i-1]!,b=edge[i]!;if(x<=a.x&&x>=b.x)return a.y+(b.y-a.y)*(a.x-x)/(a.x-b.x);}return NaN;};
  for(let d=0;d<roadLength-3;d+=2){const a=sampleRoad(d),b=sampleRoad(d+2);expect(Math.hypot(a.x-b.x,a.y-b.y)).toBeGreaterThan(1.99);expect(a.x).toBeGreaterThan(b.x);if(a.x>=155*backgroundMap.scale){expect(a.y).toBeGreaterThanOrEqual(edgeY(roadEdges[0]!,a.x)-.1);expect(a.y).toBeLessThanOrEqual(edgeY(roadEdges[1]!,a.x)+.1);}}
  expect(truckTravelMs).toBeCloseTo(roadLength/truckSpeed*1000,8);
 });
 it('resets only from a fully occluded endpoint to an off-screen entry, with four seconds of waiting',()=>{
  const end=truckAt(truckTravelMs+1),next=truckAt(truckCycleMs);expect(end.waiting).toBe(true);expect(end.point.x).toBeLessThan(40);expect(next.point.x-256*next.scale).toBeGreaterThan(1920);expect(truckCycleMs-truckTravelMs).toBe(4000);expect(next.cycle).toBe(1);
 });
});
