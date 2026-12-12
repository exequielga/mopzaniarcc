import {ARCADE_COMPETITION} from './ArcadeConfig';
import type {ArcadeSession} from './ArcadeSession';
export interface ArcadeEntry {id:string;alias:string;score:number;completed:number;activeMs:number;competition:string;seed:number;}
interface Store {getItem(key:string):string|null;setItem(key:string,value:string):void;}
const number=(n:unknown,max:number):n is number=>typeof n==='number'&&Number.isSafeInteger(n)&&n>=0&&n<=max;
export const arcadeAlias=(value:string)=>Array.from(value.normalize('NFKC').replace(/[^\p{L}\p{N} _-]/gu,'').trim()).slice(0,10).join('')||'VISITANTE';
export const compareEntries=(a:ArcadeEntry,b:ArcadeEntry)=>b.completed-a.completed||b.score-a.score||a.activeMs-b.activeMs||a.id.localeCompare(b.id);
export class ArcadeLeaderboard {
 private entries:ArcadeEntry[]=[];temporary=false;
 constructor(private readonly store:Store|undefined,readonly key='mopzania.arcade.v1',readonly competition=ARCADE_COMPETITION){
  if(!store)this.temporary=true;
  try{const raw:unknown=JSON.parse(store?.getItem(key)??'null');if(raw===null)return;
   if(!Array.isArray(raw)||raw.length>100)throw Error('Ranking inválido');
   const ids=new Set<string>();for(const item of raw){const e=item as ArcadeEntry;
    if(!e||typeof e.id!=='string'||!/^[a-zA-Z0-9-]{1,80}$/.test(e.id)||ids.has(e.id)||typeof e.alias!=='string'||arcadeAlias(e.alias)!==e.alias||!number(e.score,100000000)||!number(e.completed,4)||!number(e.activeMs,180000)||!number(e.seed,4294967295)||typeof e.competition!=='string')throw Error('Resultado inválido');
    ids.add(e.id);if(e.competition===competition)this.entries.push({...e});
   }this.entries.sort(compareEntries);this.entries=this.entries.slice(0,10);
  }catch{this.entries=[];this.temporary=true;}
 }
 list():readonly ArcadeEntry[]{return this.entries.map(e=>({...e}));}
 record(run:ArcadeSession):number|null{
  if(!['won','lost'].includes(run.state)||run.configuration!==this.competition)return null;
  if(!this.entries.some(e=>e.id===run.id)){
   this.entries.push({id:run.id,alias:'MOP-'+run.id.replace(/-/g,'').slice(-4).toUpperCase(),score:run.total,completed:run.completed.length,activeMs:Math.round(run.activeMs),competition:run.configuration,seed:run.seed});
   this.entries.sort(compareEntries);this.entries=this.entries.slice(0,10);this.save();
  }return this.position(run.id);
 }
 position(id:string):number|null{const i=this.entries.findIndex(e=>e.id===id);return i<0?null:i+1;}
 rename(id:string,name:string):void{const entry=this.entries.find(e=>e.id===id);if(entry){entry.alias=arcadeAlias(name);this.save();}}
 clear():void{this.entries=[];this.save();}
 private save():void{try{if(!this.store)throw Error('Sin almacenamiento');this.store.setItem(this.key,JSON.stringify(this.entries));}catch{this.temporary=true;}}
}
