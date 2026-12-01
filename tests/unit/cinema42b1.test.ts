import {describe,it,expect} from 'vitest';
import {CinemaClock,validateCinemaManifest,type CinemaFrame} from '../../src/bridge42b/CinemaClock';
const frame=(n:number,complete=false):CinemaFrame=>({id:'frame-'+n,path:'assets/bridge42b1/cinema/frame-'+n+'.webp',sha256:n.toString(16).padStart(64,'0'),holdMs:160,stage:complete?7:0,label:'Obra',complete});
describe('full-scene construction requires actual ordered frame rendering',()=>{
 it('cannot finish from elapsed time or skip an undecoded/undrawn frame',()=>{
  const c=new CinemaClock([frame(0),frame(1),frame(2,true)],'frame-2');c.update(100000);expect(c.displayedIndex).toBe(-1);expect(c.done).toBe(false);c.acknowledgeDraw(0);c.update(100000);expect(c.requestedIndex).toBe(1);c.update(100000);expect(c.requestedIndex).toBe(1);expect(c.done).toBe(false);expect(()=>c.acknowledgeDraw(2)).toThrow();c.acknowledgeDraw(1);c.update(160);expect(c.done).toBe(false);c.acknowledgeDraw(2);c.update(159);expect(c.done).toBe(false);c.update(1);expect(c.done).toBe(true);expect(c.displayedFrames).toEqual(['frame-0','frame-1','frame-2']);
 });
 it('preserves the current hold when no world time advances',()=>{const c=new CinemaClock([frame(0),frame(1,true)],'frame-1');c.acknowledgeDraw(0);c.update(100);for(let i=0;i<200;i++)c.update(0);expect(c.requestedIndex).toBe(0);c.update(60);expect(c.requestedIndex).toBe(1);});
 it('rejects slideshows, external resources, duplicate art and unverified finals',()=>{
  const m={version:1,width:1672,height:941,frames:Array.from({length:56},(_,i)=>({...frame(i,i===55),stage:Math.min(7,Math.floor(i/7))})),finalFrameId:'frame-55',finalGeometryVerified:true};expect(validateCinemaManifest(m)).toBe(m);
  expect(()=>validateCinemaManifest({...m,frames:m.frames.slice(-8)})).toThrow();expect(()=>validateCinemaManifest({...m,finalGeometryVerified:false})).toThrow();expect(()=>validateCinemaManifest({...m,frames:m.frames.map((f,i)=>i===2?{...f,path:'https://example.test/frame.webp'}:f)})).toThrow();expect(()=>validateCinemaManifest({...m,frames:m.frames.map((f,i)=>i===2?{...f,sha256:m.frames[0]!.sha256}:f)})).toThrow();
 });
});
