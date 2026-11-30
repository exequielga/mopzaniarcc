import {describe,it,expect} from 'vitest';
import {readFileSync,existsSync} from 'node:fs';
import {CATEGORIES} from '../../src/gameplay/types';
import {parseObjectCatalog,initializeObjectCatalog,allObjects,baseObjectPoints} from '../../src/education/ObjectCatalog';
import {gameplayConfig} from '../../src/gameplay/config';
const catalog=JSON.parse(readFileSync('public/data/object-catalog.json','utf8'));
const config=gameplayConfig(JSON.parse(readFileSync('public/data/gameplay.json','utf8')));
describe('one illustrated identity and child explanation per object',()=>{
 it('maps the four concepts to exactly one complete local illustration across all screens',()=>{
  const parsed=parseObjectCatalog(catalog);expect(parsed.size).toBe(13);expect(new Set([...parsed.values()].map(d=>d.image)).size).toBe(13);
  for(const id of CATEGORIES){const d=parsed.get(id)!;expect(d.requirement).toBe(id);expect(d.description.length).toBeGreaterThan(25);expect(d.style).toContain('check');}
  for(const d of parsed.values()){expect(existsSync('public/'+d.image),d.id).toBe(true);if(d.category==='distractor'){expect(d.positive).toBe(false);expect(d.requirement).toBeNull();expect(d.style).toContain('cross');}}
 });
 it('resolves points from existing gameplay rules without creating a second score authority',()=>{
  initializeObjectCatalog(catalog);expect(baseObjectPoints('profesionales',config)).toBe(config.points);expect(baseObjectPoints('banana',config)).toBe(-config.badPoints);expect(baseObjectPoints('estrella',config)).toBe(config.bonusPoints);expect(baseObjectPoints('power-shield',config)).toBe(0);expect(allObjects()).toHaveLength(13);
 });
 it('rejects duplicate, missing, external or incorrectly associated educational resources',()=>{
  const invalid=(edit:(data:any)=>void)=>{const data=structuredClone(catalog);edit(data);expect(()=>parseObjectCatalog(data)).toThrow();};
  invalid(d=>d.objects.pop());invalid(d=>d.objects[1].id=d.objects[0].id);invalid(d=>d.objects[0].image='https://example.test/helmet.webp');invalid(d=>d.objects[0].requirement='recursos');invalid(d=>d.objects[0].score.source='badPoints');invalid(d=>d.objects[4].positive=true);invalid(d=>d.objects[2].description='');
 });
});
