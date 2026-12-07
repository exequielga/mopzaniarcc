import type{RoundResult}from'../missions/MissionFlow';
import type{DifficultyId}from'../gameplay/DifficultySystem';
import{StorageAdapter}from'./StorageAdapter';
import type{LocalProgress}from'./StorageAdapter';
export class ProgressionSystem {
 readonly progress:LocalProgress;private readonly processed=new WeakSet<RoundResult>();
 constructor(private readonly storage:StorageAdapter){this.progress=storage.read();}
 record(result:RoundResult,difficulty:DifficultyId,constructionCompleted=true):{newRecord:boolean;unlocked:string[]}{
  if(this.processed.has(result))return{newRecord:false,unlocked:[]};this.processed.add(result);
  const key=`${result.missionId}.${difficulty}`,newRecord=result.score>(this.progress.records[key]??0),unlocked:string[]=[];
  this.progress.record=Math.max(this.progress.record,result.score);this.progress.records[key]=Math.max(this.progress.records[key]??0,result.score);this.progress.bestCombo=Math.max(this.progress.bestCombo,result.maxCombo);
  const unlock=(id:string):void=>{if(!this.progress.badges.includes(id)){this.progress.badges.push(id);unlocked.push(id);}};
  unlock('explorer');if(result.maxCombo>=15)unlock('combo');
  if(result.complete&&constructionCompleted){if(!this.progress.completed.includes(result.missionId))this.progress.completed.push(result.missionId);unlock(result.missionId.replace('MISSION_','').toLowerCase());unlock('expert');if(result.score>=6000)unlock('master');if(this.progress.completed.length===4)unlock('guardian');}
  this.storage.write(this.progress);return{newRecord,unlocked};
 }
 recordFor(missionId:string,difficulty?:DifficultyId):number{return difficulty?this.progress.records[`${missionId}.${difficulty}`]??0:Math.max(0,...Object.entries(this.progress.records).filter(([k])=>k.startsWith(missionId+'.')).map(([,v])=>v));}
}
let current:ProgressionSystem|undefined;
export function progression():ProgressionSystem{
 if(!current){let storage:Storage|undefined;try{storage=window.localStorage;}catch{/* optional */}current=new ProgressionSystem(new StorageAdapter(storage,new URLSearchParams(window.location.search).get('qa')==='1'||new URLSearchParams(window.location.search).has('dev')));}return current;
}
