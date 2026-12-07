import{describe,it,expect,vi}from'vitest';
vi.mock('phaser',()=>({default:{Core:{Events:{POST_RENDER:'post-render'}},Renderer:{WebGL:{WebGLRenderer:class{}}}}}));
import{WholePoseActor,type WholePose}from'../../src/animation/WholePoseActor';
function setup(){
 const listeners=new Set<()=>void>();
 const sprite={texture:{key:'page'},frame:{name:'pose-0'},x:0,y:0,scaleX:1,scaleY:1,visible:false,calls:0,
  setOrigin(){return this;},setDepth(){return this;},setName(){return this;},setScale(s:number){this.scaleX=s;this.scaleY=s;return this;},setVisible(v:boolean){this.visible=v;return this;},setPosition(x:number,y:number){this.x=x;this.y=y;return this;},setTexture(key:string,name:string){this.calls++;this.texture={key};this.frame={name};return this;},destroy(){listeners.clear();}};
 const scene={textures:{exists:()=>true,get:()=>({has:()=>true})},add:{sprite:()=>sprite},sys:{isActive:()=>true,isVisible:()=>true},game:{renderer:{},events:{on:(_event:string,fn:()=>void)=>listeners.add(fn),off:(_event:string,fn:()=>void)=>listeners.delete(fn)}}};
 const poses:WholePose[]=Array.from({length:3},(_,i)=>({id:'p'+i,path:'assets/full.webp',sha256:i.toString(16).padStart(64,'0'),holdMs:100,stage:0,label:'Whole pose',complete:i===2,page:'page',frame:'pose-'+i,pivot:[0,0],bounds:[0,0,20,20]}));
 const draws:number[]=[],actor=new WholePoseActor(scene as never,poses,1,'whole',1,(p,t)=>[poses.indexOf(p)*100+t*100,500],(_p,i)=>draws.push(i));
 return{actor,sprite,draws,render:()=>{for(const callback of listeners)callback();},listeners};
}
describe('whole-pose presentation and continuous movement',()=>{
 it('updates the trajectory each engine tick without repeatedly setting its texture',()=>{
  const s=setup();s.actor.start();s.render();const positions:number[]=[];
  for(let i=0;i<5;i++){s.actor.update(10);positions.push(s.sprite.x);s.render();}
  expect(new Set(positions).size).toBe(5);expect(s.sprite.calls).toBe(0);expect(s.actor.drawnFrames).toEqual(['p0']);s.actor.update(50);s.render();expect(s.sprite.calls).toBe(1);expect(s.actor.drawnFrames).toEqual(['p0','p1']);
  expect(s.actor.diagnostics().positionUpdates).toBeGreaterThan(s.actor.diagnostics().textureChanges);s.actor.destroy();expect(s.listeners.size).toBe(0);
 });
 it('never acknowledges an invisible or unrendered pose, nor completes from updates alone',()=>{
  const s=setup();s.actor.start();s.actor.update(10000);expect(s.actor.displayedIndex).toBe(-1);s.sprite.visible=false;s.render();expect(s.actor.displayedIndex).toBe(-1);s.sprite.visible=true;s.render();expect(s.actor.displayedIndex).toBe(0);
  s.actor.update(100);expect(s.actor.drawnFrames).toEqual(['p0']);s.render();s.actor.update(100);s.render();expect(s.actor.done).toBe(false);s.actor.update(99);expect(s.actor.done).toBe(false);s.actor.update(1);expect(s.actor.done).toBe(true);expect(s.draws).toEqual([0,1,2]);s.actor.update(10000);s.render();expect(s.draws).toEqual([0,1,2]);s.actor.destroy();
 });
 it('preserves position and pending acknowledgement through pause',()=>{
  const s=setup();s.actor.start();s.actor.setPaused(true);s.render();s.actor.update(10000);expect(s.actor.displayedIndex).toBe(-1);expect(s.sprite.x).toBe(0);s.actor.setPaused(false);s.render();s.actor.update(30);expect(s.sprite.x).toBe(30);s.actor.destroy();
 });
});
