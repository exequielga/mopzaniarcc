import{describe,it,expect}from'vitest';
import{readFileSync}from'node:fs';
import{createHash}from'node:crypto';
import{animationManifest}from'../../src/animation/manifest';
import{AnimationStateMachine}from'../../src/animation/AnimationStateMachine';
const raw=JSON.parse(readFileSync('public/data/animations.json','utf8'));
describe('estabilización de fotogramas y transiciones',()=>{
 it('mantiene cada fuente original de producción sin cambios',()=>{const hashes=JSON.parse(readFileSync('docs/reconstruction/evidence/before/SOURCE_SHEET_HASHES.json','utf8'));for(const[path,hash]of Object.entries(hashes))expect(createHash('sha256').update(readFileSync(path)).digest('hex'),path).toBe(hash);});
 it('usa un solo lienzo lógico, pivote y línea base; trim conserva posición',()=>{const m=animationManifest(raw);expect(m.frameSize).toEqual({width:640,height:640});expect(m.baseline).toBe(620);for(const f of raw.frames){expect(f.width).toBe(640);expect(f.height).toBe(640);expect(f.pivot).toEqual({x:.5,y:1});expect(f.ground).toBe(620);expect(f.trim.x).toBeGreaterThanOrEqual(0);expect(f.trim.y).toBeGreaterThanOrEqual(0);expect(f.trim.x+f.trim.width).toBeLessThanOrEqual(640);expect(f.trim.y+f.trim.height).toBeLessThanOrEqual(640);expect(f.normalization.scale).toBeGreaterThan(0);expect(f.normalization.sourceHash).toMatch(/^[a-f0-9]{64}$/);}});
 it('rechaza pivotes o dimensiones inconsistentes antes de iniciar Phaser',()=>{for(const mutation of [{pivot:{x:0,y:0}},{width:639},{ground:610}]){const invalid=structuredClone(raw);Object.assign(invalid.frames[0],mutation);expect(()=>animationManifest(invalid)).toThrow('Encuadre');}});
 it('no reinicia un estado aunque se solicite en cada update; conserva prioridades',()=>{const a=new AnimationStateMachine();expect(a.request('run-start')).toBe(true);for(let i=0;i<600;i++)expect(a.request('run-start',true)).toBe(false);expect(a.complete(true)).toBe('run');expect(a.request('turn')).toBe(true);expect(a.request('run-stop')).toBe(false);expect(a.request('catch')).toBe(true);expect(a.request('hit')).toBe(true);expect(a.request('catch')).toBe(false);expect(a.complete(false)).toBe('recover');expect(a.complete(false)).toBe('idle');});
});
