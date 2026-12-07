import {it,expect} from 'vitest';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
it('A2 hand correction changes only the four identified original whole drawings',()=>{
 const before=read('docs/water52a2/ORIGINAL_POSES.json').actors,current=read('public/assets/water45/ceremony.json'),correction=read('docs/water52a2/CORRECTIONS.json'),changed:string[]=[];
 let preserved=0;for(const actor of current.actors)for(const [id,hash]of Object.entries(before[actor.id])){const pose=actor.poses.find((p:any)=>p.id===id);expect(pose,id).toBeDefined();if(pose.sha256===hash)preserved++;else changed.push(id);}
 expect(changed).toEqual(['child-005','child-012','child-013','child-014']);expect(changed).toEqual(correction.replacedPoseIDs);expect(preserved).toBe(113);
});
it('A2 correction records bind each exact source and lossless publication to reviewed SHA values',()=>{
 const correction=read('docs/water52a2/CORRECTIONS.json');expect(correction.records).toHaveLength(8);
 for(const r of correction.records){expect(r.beforeSHA256).not.toBe(r.afterSHA256);expect(createHash('sha256').update(readFileSync(r.path)).digest('hex'),r.path).toBe(r.afterSHA256);}
});
