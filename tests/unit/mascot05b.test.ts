import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {mascotSequence,MascotPlayback,MASCOT_BASELINE,MASCOT_FRAME_SIZE,MASCOT_SCALE} from '../../src/artistic/MascotChoreography';
const menu=JSON.parse(readFileSync('public/assets/menu42a/manifest.json','utf8'));
describe('05-B.1 shared whole-pose celebration',()=>{
 it('plays 28 unique existing drawings, celebrate then wave, without generating intermediate geometry',()=>{
  const s=mascotSequence(false);expect(s.length).toBe(28);expect(new Set(s.map(p=>p.clip+':'+p.index)).size).toBe(28);
  for(const p of s){const c=menu.clips[p.clip],page=menu.pages.find((x:any)=>x.key===c.page);expect(c.frameSize).toEqual([512,512]);expect(existsSync('public/'+page.image)).toBe(true);const atlas=JSON.parse(readFileSync('public/'+page.data,'utf8'));expect(atlas.frames[c.frames[p.index]]).toBeTruthy();}
 });
 it('keeps a fixed registered size and common ground anchor',()=>{expect(MASCOT_BASELINE).toBe(490);expect(MASCOT_FRAME_SIZE).toBe(512);expect(MASCOT_SCALE).toBe(.64);});
 it('presents each pose in sequence even after a long engine delta',()=>{const p=new MascotPlayback(false),seen=[p.pose];for(let i=0;i<200&&!p.done;i++)if(p.update(10000))seen.push(p.pose);expect(seen).toEqual(mascotSequence(false));expect(p.done).toBe(true);expect(p.pose).toMatchObject({clip:'wave',index:15});});
 it('reduced motion shows a single complete pose',()=>{const p=new MascotPlayback(true);expect(p.poses).toHaveLength(1);expect(p.update(1000)).toBe(false);expect(p.pose).toMatchObject({clip:'celebrate',index:11});});
 it('ignores negative, non-finite and zero deltas',()=>{const p=new MascotPlayback(false);for(const d of [-100,NaN,Infinity,0])expect(p.update(d)).toBe(false);expect(p.pose.index).toBe(0);});
});
