import type {Category, GameplayConfig, ItemKind} from '../gameplay/types';
import {CATEGORIES} from '../gameplay/types';
import type {EffectSound} from '../systems/AudioSystem';

export interface ObjectDefinition {
 readonly id: ItemKind;
 readonly category: 'requirement'|'distractor'|'bonus'|'power';
 readonly childName: string;
 readonly institutionalName: string;
 readonly description: string;
 readonly positive: boolean;
 readonly textureKey: string;
 /** Null explicitly means a complete, static illustration, never a body-part animation. */
 readonly animationKey: string|null;
 readonly requirement: Category|null;
 /** Resolves the existing difficulty configuration; does not duplicate scoring rules. */
 readonly score: {readonly source:'points'|'badPoints'|'bonusPoints'|null;readonly sign:-1|0|1};
 readonly sound: EffectSound;
 readonly collectMessage: string;
 readonly style: string;
 readonly image: string;
}
const IDS:readonly ItemKind[]=[...CATEGORIES,'banana','calcetin','lata','pez','estrella','power-magnet','power-slow','power-double','power-shield'];
let definitions: ReadonlyMap<ItemKind,ObjectDefinition>;
export function parseObjectCatalog(raw:unknown):ReadonlyMap<ItemKind,ObjectDefinition> {
 const data=raw as {version?:unknown;objects?:unknown[]}|null;
 if(data?.version!==1||!Array.isArray(data.objects)||data.objects.length!==IDS.length)throw new Error('Catálogo de objetos incompleto');
 const result=new Map<ItemKind,ObjectDefinition>();const textures=new Set<string>();
 for(const value of data.objects){
  const d=value as ObjectDefinition|null;
  if(!d||!IDS.includes(d.id)||result.has(d.id)||textures.has(d.textureKey))throw new Error('Identidad de objeto inválida o duplicada');
  if(!['childName','institutionalName','description','textureKey','sound','collectMessage','style'].every(k=>typeof d[k as keyof ObjectDefinition]==='string'&&String(d[k as keyof ObjectDefinition]).length>0))throw new Error('Falta la explicación de un objeto');
  if(!/^assets\/[a-zA-Z0-9/_-]+\.webp$/.test(d.image)||typeof d.positive!=='boolean'||d.animationKey!==null)throw new Error('Recurso de objeto inválido');
  const requirement=CATEGORIES.includes(d.id as Category);
  if(requirement?(d.requirement!==d.id||d.category!=='requirement'||!d.positive):(d.requirement!==null))throw new Error('Asociación de requisito inválida');
  if(!['requirement','distractor','bonus','power'].includes(d.category)||d.positive===(d.category==='distractor'))throw new Error('Clasificación inválida');
  const expected=d.category==='requirement'?'points':d.category==='distractor'?'badPoints':d.category==='bonus'?'bonusPoints':null;
  if(d.score?.source!==expected||d.score.sign!==(d.category==='distractor'?-1:d.category==='power'?0:1))throw new Error('Puntuación de objeto inválida');
  const frozen=Object.freeze({...d,score:Object.freeze({...d.score})});result.set(d.id,frozen);textures.add(d.textureKey);
 }
 return result;
}
export function initializeObjectCatalog(raw:unknown):void {definitions=parseObjectCatalog(raw);}
export function allObjects():readonly ObjectDefinition[] {if(!definitions)throw new Error('Catálogo no cargado');return [...definitions.values()];}
export function objectDefinition(id:ItemKind):ObjectDefinition {const d=definitions?.get(id);if(!d)throw new Error(`Objeto no definido: ${id}`);return d;}
export const objectUrl=(id:ItemKind):string=>import.meta.env.BASE_URL+objectDefinition(id).image;
export const baseObjectPoints=(id:ItemKind,config:GameplayConfig):number=>{const s=objectDefinition(id).score;return s.source?config[s.source]*s.sign:0;};
export const ICON_ORDER:readonly ItemKind[]=[...CATEGORIES,'banana','calcetin','lata','pez','estrella'];
