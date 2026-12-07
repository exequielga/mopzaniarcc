import {describe,it,expect} from 'vitest';
import {existsSync} from 'node:fs';
import {buildGrandVictory,shouldCelebrateGrandVictory,nextGrandChapter,HERO_ATLAS,HERO_ATLAS_DATA} from '../../src/grand-victory/GrandVictoryModel';
import {emptyProgress} from '../../src/progression/StorageAdapter';
const works=['MISSION_BRIDGE','MISSION_AIRPORT','MISSION_ROAD','MISSION_WATER'];
const complete=()=>({...emptyProgress(),completed:[...works],badges:['bridge','airport','road','water','guardian'],record:6500,bestCombo:18});
describe('Gran victoria 03',()=>{
 it('no se activa con progreso incompleto ni duplicado',()=>{
  for(let n=0;n<4;n++){const p={...emptyProgress(),completed:works.slice(0,n),badges:['guardian']};expect(buildGrandVictory(p)).toBeNull();expect(shouldCelebrateGrandVictory(p,true,['guardian'])).toBe(false);}
  expect(buildGrandVictory({...emptyProgress(),completed:Array(4).fill(works[0])})).toBeNull();
 });
 it('la presentación automática requiere una victoria efectiva y el nuevo desbloqueo',()=>{
  const p=complete();expect(shouldCelebrateGrandVictory(p,true,['guardian'])).toBe(true);expect(shouldCelebrateGrandVictory(p,false,['guardian'])).toBe(false);expect(shouldCelebrateGrandVictory(p,true,[])).toBe(false);expect(shouldCelebrateGrandVictory({...p,badges:[]},true,['guardian'])).toBe(false);
 });
 it('permite consultar la colección completada sin alterar progreso ni medallas',()=>{
  const p=complete(),before=JSON.stringify(p),view=buildGrandVictory(p)!;expect(view.works.map(w=>w.id)).toEqual(works);expect(view.guardian.id).toBe('guardian');expect(view.record).toBe(6500);expect(view.bestCombo).toBe(18);expect(JSON.stringify(p)).toBe(before);expect(buildGrandVictory({...p,badges:[]})).not.toBeNull();
 });
 it('reutiliza las cuatro obras terminadas y el atlas existente',()=>{
  const view=buildGrandVictory(complete())!;for(const work of view.works){expect(existsSync('public/'+work.scene),work.scene).toBe(true);expect(work.complete).toBe(true);}for(const path of [HERO_ATLAS,HERO_ATLAS_DATA])expect(existsSync('public/'+path),path).toBe(true);
 });
 it('el recorrido termina en el reconocimiento general sin desbordar los capítulos',()=>{expect([0,1,2,3,4].map(i=>nextGrandChapter(i,4))).toEqual([1,2,3,4,4]);});
});
