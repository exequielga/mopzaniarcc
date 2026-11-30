export interface StorageLike {getItem(key:string):string|null;setItem(key:string,value:string):void;}
export interface LocalProgress {version:2;record:number;records:Record<string,number>;completed:string[];bestCombo:number;badges:string[];}
export const emptyProgress=():LocalProgress=>({version:2,record:0,records:{},completed:[],bestCombo:0,badges:[]});
const validNumber=(v:unknown):v is number=>typeof v==='number'&&Number.isSafeInteger(v)&&v>=0&&v<=100000000;
const MISSIONS=['MISSION_BRIDGE','MISSION_ROAD','MISSION_WATER','MISSION_AIRPORT'];
export class StorageAdapter {
 readonly key:string;
 constructor(private readonly storage:StorageLike|undefined,readonly qa=false){this.key=qa?'mopzania.progress.qa.v2':'mopzania.progress.v2';}
 read():LocalProgress{
  const out=emptyProgress();
  try{
   const raw:unknown=JSON.parse(this.storage?.getItem(this.key)??'null');
   if(raw&&typeof raw==='object'){
    const r=raw as Record<string,unknown>;
    if(r.version===2){
     if(validNumber(r.record))out.record=r.record;if(validNumber(r.bestCombo))out.bestCombo=r.bestCombo;
     if(r.records&&typeof r.records==='object'&&!Array.isArray(r.records))for(const[k,v]of Object.entries(r.records)){if(/^MISSION_(BRIDGE|ROAD|WATER|AIRPORT)\.(explorador|constructor|experto)$/.test(k)&&validNumber(v))out.records[k]=v;}
     if(Array.isArray(r.completed))out.completed=[...new Set(r.completed.filter((s):s is string=>typeof s==='string'&&MISSIONS.includes(s)))];
     if(Array.isArray(r.badges))out.badges=[...new Set(r.badges.filter((s):s is string=>typeof s==='string'&&/^(explorer|bridge|road|water|airport|combo|expert|guardian|master)$/.test(s)))];
    }
   }
   if(!this.qa){const legacy=Number(this.storage?.getItem('mopzania.record.v1')??0);if(validNumber(legacy))out.record=Math.max(out.record,legacy);}
  }catch{/* Malformed or disabled storage cannot block playing. */}
  return out;
 }
 write(value:LocalProgress):void{try{this.storage?.setItem(this.key,JSON.stringify(value));}catch{/* Continue in memory. */}}
}
