import {describe,expect,it} from 'vitest';
import {VisualBudget,effectsProfile} from '../../src/arcade/JuiceModel';

describe('P01.08 perfiles de efectos',()=>{
 it('recupera preferencias antiguas o inválidas',()=>{
  for(const value of [undefined,null,42,'invalid','auto']) expect(effectsProfile(value)).toBe('auto');
  for(const value of ['standard','high']) expect(effectsProfile(value)).toBe(value);
 });
 it('mantiene los límites manuales aunque cambien los FPS',()=>{
  const b=new VisualBudget();
  b.setProfile('standard');
  for(let i=0;i<60;i++)b.update(60,100);
  expect([b.maxBursts,b.count(30)]).toEqual([3,7]);
  b.setProfile('high');
  for(let i=0;i<60;i++)b.update(25,100);
  expect([b.maxBursts,b.count(30)]).toEqual([6,16]);
 });
 it('espera una baja sostenida y se recupera sin parpadeos',()=>{
  const b=new VisualBudget();
  for(let i=0;i<13;i++){b.setProfile('auto');b.update(38,100);}
  expect(b.reduced).toBe(false);
  b.update(38,100);
  expect(b.reduced).toBe(true);
  for(let i=0;i<29;i++)b.update(60,100);
  expect(b.reduced).toBe(true);
  b.update(60,100);
  expect(b.reduced).toBe(false);
 });
 it('descarta muestras previas al cambiar de modo',()=>{
  const b=new VisualBudget();
  for(let i=0;i<13;i++)b.update(20,100);
  b.setProfile('standard');b.setProfile('auto');b.update(20,100);
  expect(b.reduced).toBe(false);
 });
});
