import{describe,it,expect}from'vitest';
import{InputState}from'../../src/input/InputState';
import{resolveControlMode,type Capabilities}from'../../src/input/DeviceCapabilities';
import{readFileSync,existsSync}from'node:fs';
import{createHash}from'node:crypto';
it('preserves baseline media bytes and verifies the recorded child corrections and06-B aircraft retirement',()=>{
 const baseline=JSON.parse(readFileSync('docs/controls51/ART_BASELINE.json','utf8')),correction=JSON.parse(readFileSync('docs/water52a2/CORRECTIONS.json','utf8'));
 const replacements=new Map<string,{beforeSHA256:string;afterSHA256:string}>(correction.records.map((r:any)=>[r.path,r]));
 const names=['child-00','child-fill-low','child-fill-mid','child-fill-high'];
 expect([...replacements.keys()].sort()).toEqual(names.flatMap(n=>['art-source/water45/'+n+'.png','public/assets/water45/'+n+'.webp']).sort());
 expect(baseline.files.length).toBeGreaterThan(1000);
 const retirement=JSON.parse(readFileSync('docs/phases/06b-retired-aircraft.json','utf8')),retired=new Map<string,{sha256:string}>(retirement.files.map((f:any)=>[f.path,f]));
 expect(retirement.replacement).toBe('art-source/aircraft06b/a320-production.blend');expect(existsSync(retirement.replacement)).toBe(true);
 for(const f of baseline.files){const removal=retired.get(f.path);if(removal){expect(f.path).toMatch(/^(public\/assets|art-source)\/airport43\/(aircraft-|cinematic-aircraft-|master\.webp$)/);expect(removal.sha256,f.path).toBe(f.sha256);expect(existsSync(f.path),f.path).toBe(false);continue;}const replacement=replacements.get(f.path);if(replacement)expect(replacement.beforeSHA256,f.path).toBe(f.sha256);expect(createHash('sha256').update(readFileSync(f.path)).digest('hex'),f.path).toBe(replacement?.afterSHA256??f.sha256);}
},30000);
describe('shared direction state',()=>{
 it('keeps the surviving finger and neutralizes opposite contacts',()=>{const s=new InputState('TOUCH');s.enable(true);s.pointer(17,-1);expect(s.direction).toBe(-1);s.pointer(89,1);expect(s.direction).toBe(0);s.release(89);expect(s.direction).toBe(-1);s.release(17);expect(s.direction).toBe(0);});
 it('releasing one of two left fingers preserves left',()=>{const s=new InputState('TOUCH');s.enable(true);s.pointer(1,-1);s.pointer(2,-1);s.release(1);expect(s.direction).toBe(-1);s.release(2);expect(s.direction).toBe(0);});
 it('opposing keyboard keys are neutral and release retains the other',()=>{const s=new InputState('KEYBOARD');s.enable(true);s.key('KeyA',true);s.key('ArrowRight',true);expect(s.direction).toBe(0);s.key('ArrowRight',false);expect(s.direction).toBe(-1);s.key('KeyA',false);expect(s.direction).toBe(0);});
 it('clears every contact on suspension and requires fresh input after resume',()=>{const s=new InputState('TOUCH');s.enable(true);s.pointer(9,1);s.enable(false);s.pointer(3,-1);s.enable(true);expect(s.direction).toBe(0);expect(s.pointers.size).toBe(0);s.pointer(4,-1);expect(s.direction).toBe(-1);});
 it('clears old modality state and excludes foreign inputs',()=>{const s=new InputState('KEYBOARD');s.enable(true);s.pointer(8,-1);s.key('ShiftLeft',true);expect(s.direction).toBe(0);s.key('KeyD',true);s.select('TOUCH');expect(s.direction).toBe(0);s.key('ArrowLeft',true);expect(s.direction).toBe(0);s.pointer(10,-1);expect(s.direction).toBe(-1);s.select('KEYBOARD');expect(s.direction).toBe(0);});
});
describe('capabilities, no width or user-agent heuristics',()=>{
 const pc:Capabilities={coarse:false,hoverNone:false,touchPoints:0,finePointer:true,lastPointer:'mouse'};
 it('traditional computers start on keyboard',()=>expect(resolveControlMode('auto',pc)).toBe('KEYBOARD'));
 it('a touch notebook with a fine primary pointer remains keyboard',()=>expect(resolveControlMode('auto',{...pc,touchPoints:10,lastPointer:'touch'})).toBe('KEYBOARD'));
 it('touch-primary tablets start on touch even with an external fine pointer',()=>expect(resolveControlMode('auto',{coarse:true,hoverNone:true,touchPoints:5,finePointer:true,lastPointer:'mouse'})).toBe('TOUCH'));
 it('manual selections override hybrid detection',()=>{expect(resolveControlMode('keyboard',{...pc,coarse:true,hoverNone:true,touchPoints:5})).toBe('KEYBOARD');expect(resolveControlMode('touch',pc)).toBe('TOUCH');});
});
