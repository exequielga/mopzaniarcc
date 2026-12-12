import {describe,it,expect} from 'vitest';
import {matchesPreservedMenuContent} from '../helpers/preservation';
const historical='16db724d938a0ce64b6e1aaa820e681c92b1ca40bfc66e28774771b83a6f3dcf';
const passport='cf3bf85657396bed80c1174e85bc9e588195fb7d16cc42a92169f6b7ba11e6df';
describe('Pasaporte02: excepción de integridad acotada',()=>{
 it('acepta solo la variante exacta autorizada del menú y conserva el hash histórico',()=>{
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',historical,[passport])).toBe(true);
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',historical,[historical])).toBe(true);
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',historical)).toBe(true);
 });
 it('rechaza cambios no autorizados incluso en el menú y no extiende la excepción a otros archivos',()=>{
  const unknown='0'.repeat(64);
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',historical,[unknown])).toBe(false);
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',unknown,[passport])).toBe(false);
  expect(matchesPreservedMenuContent('public/assets/menu42a/background.webp',historical,[passport])).toBe(false);
  expect(matchesPreservedMenuContent('src/scenes/Menu.ts',null,[passport])).toBe(false);
  expect(matchesPreservedMenuContent('public/assets/menu42a/audio.json','4323c9a5e2e5874d5280648345dc31cdbfa4a408f3fa40c9b7366a9553a7e8ad',['0'.repeat(64)])).toBe(false);
 });
});
