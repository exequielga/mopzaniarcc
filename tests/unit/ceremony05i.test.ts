import {describe,it,expect,vi} from 'vitest';
import {readFileSync} from 'node:fs';
vi.mock('phaser',()=>({default:{Core:{Events:{POST_RENDER:'post-render'}},Renderer:{WebGL:{WebGLRenderer:class{}}}}}));
vi.mock('../../src/settings',()=>({preferences:{reducedMotion:false}}));
import {MissionCeremonyDirector} from '../../src/ceremony/MissionCeremonyDirector';
import {CeremonyEvents,CEREMONY_ORDER} from '../../src/ceremony/MissionCeremonyModel';
import {heroCeremonyPoses} from '../../src/ceremony/MissionCeremonyManifest';
import {BridgeTruckCrossing} from '../../src/bridge42b/BridgeTruckCrossing';
function setup(){
 const listeners=new Set<()=>void>(),emitted:unknown[]=[],sprites:any[]=[];
 const sprite=(key:string,frame:string)=>{const s:any={texture:{key},frame:{name:frame},x:0,y:0,scaleX:1,scaleY:1,rotation:0,visible:false,
  setOrigin(){return this;},setDepth(){return this;},setName(){return this;},setDisplaySize(){return this;},setAlpha(){return this;},setScale(s:number){this.scaleX=s;this.scaleY=s;return this;},setVisible(v:boolean){this.visible=v;return this;},setPosition(x:number,y:number){this.x=x;this.y=y;return this;},setTexture(key:string,name:string){this.texture={key};this.frame={name};return this;},destroy(){this.destroyed=true;}};sprites.push(s);return s;};
 const scene:any={cache:{json:{get:()=>JSON.parse(readFileSync('public/data/animations.json','utf8'))}},textures:{exists:()=>true,get:()=>({has:()=>true})},events:{emit:(_event:string,data:unknown)=>emitted.push(data)},add:{sprite:(_x:number,_y:number,key:string,frame:string)=>sprite(key,frame),image:()=>sprite('shadow','shadow')},sys:{isActive:()=>true,isVisible:()=>true},game:{renderer:{},events:{on:(_event:string,fn:()=>void)=>listeners.add(fn),off:(_event:string,fn:()=>void)=>listeners.delete(fn)}}};
 let started=0,finished=false;
 const operation={get active(){return started>0;},get presented(){return started>0;},get complete(){return finished;},label:'first journey',start(){started++;},update(){},setPaused(){},diagnostics(){return{};},destroy(){}};
 const director=new MissionCeremonyDirector(scene,'road',operation),original=sprite('original','idle');original.visible=true;
 const tick=(draw=true)=>{director.update(1000/60);if(draw)for(const fn of listeners)fn();};
 return{director,original,tick,listeners,sprites,emitted,scene,get started(){return started;},finish:()=>{finished=true;}};
}
describe('05-I · ceremonias compartidas',()=>{
 it('draws the whole dump-truck crossing before completing its exit on the opposite bank',()=>{
  const s=setup(),crossing=new BridgeTruckCrossing(s.scene);crossing.start();for(let i=0;i<1400;i++){crossing.update(1000/60);s.tick();}
  const d:any=crossing.diagnostics();expect(d.complete).toBe(true);expect(d.drawnFrames).toHaveLength(64);expect(d.expectedFrames).toBe(64);expect(d.vehicle).toBe('dump-truck');expect(d.frame).toMatch(/^truck-/);expect(d.anchor).toEqual([-250,551]);expect(d.visible).toBe(false);expect(d.rotation).toBe(0);expect(d.scale).toBe(.53);crossing.destroy();s.director.destroy();expect(s.listeners.size).toBe(0);
 });
 it('rejects out-of-order/empty evidence and records each event once',()=>{
  const e=new CeremonyEvents();expect(()=>e.record('opening','draw')).toThrow();expect(()=>e.record('completed-work','')).toThrow();
  for(const phase of CEREMONY_ORDER){expect(e.record(phase,'verified')).toBe(true);expect(e.record(phase,'duplicate')).toBe(false);}expect(e.snapshot()).toHaveLength(8);
 });
 it('contains only complete canonical prop-free hero frames with real hashes',()=>{
  const s=setup(),poses=heroCeremonyPoses(s.scene);expect(poses).toHaveLength(60);expect(new Set(poses.map(p=>p.id)).size).toBe(60);
  for(const p of poses){expect(p.sha256).toMatch(/^[a-f0-9]{64}$/);expect(p.path).not.toContain('water45');expect(p.frame).not.toMatch(/catch|trophy/);}s.director.destroy();
 });
 it('waits for an actually drawn opening, the completed operation and all actors',()=>{
  const s=setup();s.director.start(s.original);s.director.start(s.original);for(let i=0;i<1000;i++)s.tick(false);expect(s.started).toBe(0);expect(s.original.visible).toBe(false);
  for(let i=0;i<1000;i++)s.tick();expect(s.started).toBe(1);expect(s.director.complete).toBe(false);expect((s.director.diagnostics().cues as any[]).map(e=>e.event)).toEqual(CEREMONY_ORDER.slice(0,4));
  s.finish();for(let i=0;i<1000;i++)s.tick();expect(s.director.complete).toBe(true);s.director.presentResults();s.director.presentResults();
  const before:any=s.director.diagnostics();expect(before.actors.map((a:any)=>a.drawnFrames.length)).toEqual([60,12]);expect(before.cues.map((e:any)=>e.event)).toEqual(CEREMONY_ORDER);
  const frames=new Set();for(let i=0;i<180;i++){s.tick();frames.add((s.director.diagnostics().actors as any[])[0].frame);}expect(frames.size).toBe(4);
  expect(s.director.diagnostics().drawLog).toEqual(before.drawLog);expect(s.director.diagnostics().cues).toEqual(before.cues);expect(s.started).toBe(1);
  s.director.destroy();s.director.destroy();expect(s.listeners.size).toBe(0);expect(s.sprites.slice(0,-1).every(s=>s.destroyed)).toBe(true);
 });
 it('freezes pending render acknowledgements and resumes without skipping poses',()=>{
  const s=setup();s.director.start(s.original);s.director.setPaused(true);const before=s.director.diagnostics();for(let i=0;i<60;i++)s.tick();expect(s.director.diagnostics()).toEqual(before);s.director.setPaused(false);s.tick();expect((s.director.diagnostics().drawLog as any[]).length).toBe(1);expect(s.started).toBe(0);s.director.destroy();
 });
});
