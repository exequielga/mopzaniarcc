import {ARCADE_COMPETITION,ARCADE_RULES,ARCADE_STAGES} from './ArcadeConfig';
export type ArcadeEnd='lives'|'timeout'|'completed'|'inactivity'|'abandoned'|'load-error';
export type ArcadeState='loading'|'collecting'|'building'|'transition'|'won'|'lost'|'cancelled';
export interface ArcadeStageResult {missionId:string;score:number;maxCombo:number;activeMs:number;mistakes:number;}
export interface ArcadeLaunch {kind:'mopzania';runId:string;stage:number;}
export interface GameLaunch {missionId?:string;difficulty?:string;mode?:ArcadeLaunch;}
export class ArcadeSession {
 readonly configuration=ARCADE_COMPETITION;readonly seed=ARCADE_RULES.seed;
 registryAdvanced=false;
 readonly completed:ArcadeStageResult[]=[];
 stage=0;lives:number=ARCADE_RULES.lives;stageScore=0;stageCombo=0;stageActiveMs=0;mistakes=0;
 state:ArcadeState='loading';reason:ArcadeEnd|undefined;private readonly captures=new Set<number>();private grandPresented=false;
 constructor(readonly id:string){}
 get missionId():string{return ARCADE_STAGES[this.stage]!.missionId;}
 get total():number{return this.completed.reduce((n,s)=>n+s.score,0)+(this.completed.length>this.stage?0:this.stageScore);}
 get bestCombo():number{return Math.max(this.stageCombo,...this.completed.map(s=>s.maxCombo));}
 get activeMs():number{return this.completed.reduce((n,s)=>n+s.activeMs,0)+(this.completed.length>this.stage?0:this.stageActiveMs);}
 get terminal():boolean{return ['won','lost','cancelled'].includes(this.state);}
 get launch():ArcadeLaunch{return{kind:'mopzania',runId:this.id,stage:this.stage};}
 begin():boolean{if(this.state!=='loading')return false;this.state='collecting';return true;}
 observe(score:number,combo:number,elapsed:number):void{
  if(this.state!=='collecting')return;
  this.stageScore=Math.max(0,Math.round(score));this.stageCombo=Math.max(this.stageCombo,combo);this.stageActiveMs=Math.max(this.stageActiveMs,elapsed);
 }
 capture(id:number,category:'requirement'|'distractor'|'bonus'|'power'):boolean{
  if(this.state!=='collecting'||this.captures.has(id))return false;this.captures.add(id);
  if(category==='distractor'){this.mistakes++;this.lives=Math.max(0,ARCADE_RULES.lives-this.mistakes);if(this.lives===0)this.end('lives');}
  return true;
 }
 consolidateCollection(complete:boolean):boolean{
  if(this.state!=='collecting')return false;
  if(!complete){this.end('timeout');return false;}this.state='building';return true;
 }
 completeStage(missionId:string):boolean{
  if(this.state!=='building'||missionId!==this.missionId||this.completed.length!==this.stage)return false;
  this.completed.push({missionId,score:this.stageScore,maxCombo:this.stageCombo,activeMs:this.stageActiveMs,mistakes:this.mistakes});
  if(this.completed.length===ARCADE_STAGES.length){this.state='won';this.reason='completed';}else this.state='transition';return true;
 }
 advance():ArcadeLaunch|undefined{
  if(this.state!=='transition')return;this.stage++;this.state='loading';this.lives=ARCADE_RULES.lives;this.stageScore=0;this.stageCombo=0;this.stageActiveMs=0;this.mistakes=0;this.captures.clear();return this.launch;
 }
 end(reason:ArcadeEnd):void{if(this.terminal)return;this.reason=reason;this.state=reason==='lives'||reason==='timeout'?'lost':'cancelled';}
 claimGrandVictory():boolean{if(this.state!=='won'||this.grandPresented)return false;this.grandPresented=true;return true;}
 snapshot(){return{id:this.id,configuration:this.configuration,seed:this.seed,stage:this.stage,missionId:this.missionId,state:this.state,reason:this.reason??null,lives:this.lives,mistakes:this.mistakes,captured:this.captures.size,total:this.total,stageScore:this.stageScore,stageActiveMs:this.stageActiveMs,bestCombo:this.bestCombo,activeMs:this.activeMs,completed:this.completed.map(s=>({...s})),grandPresented:this.grandPresented};}
}

