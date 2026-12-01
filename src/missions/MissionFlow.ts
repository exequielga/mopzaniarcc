import type { ScoreSystem } from '../gameplay/ScoreSystem';
import { CATEGORIES } from '../gameplay/types';
import type { Category } from '../gameplay/types';
import type { MissionConfig } from './MissionSystem';

export type MissionState='MENU'|'MISSION_INTRO'|'COUNTDOWN'|'PLAYING'|'PAUSED'|'ROUND_FINISHED'|'REQUIREMENT_VALIDATION'|'REGISTRATION_APPROVED'|'SIMULATED_AWARD'|'CONSTRUCTION_UNAVAILABLE'|'CONSTRUCTION'|'VICTORY'|'INCOMPLETE_RESULT'|'RESULTS';
export interface RoundResult {
  readonly missionId:string; readonly score:number; readonly maxCombo:number; readonly catches:number; readonly mistakes:number;
  readonly requirements:Readonly<Record<Category,number>>; readonly targets:Readonly<Record<Category,number>>;
  readonly complete:boolean; readonly durationMs:number; readonly seed:number;
  readonly powerUpsUsed:readonly string[];readonly protectedHits:number;readonly events:readonly string[];
}
export function freezeResult(score:ScoreSystem,mission:MissionConfig,durationMs:number,seed:number,stats:{powerUpsUsed?:readonly string[];protectedHits?:number;events?:readonly string[]}={}):RoundResult{
  const requirements=Object.freeze({...score.requirements}),targets=Object.freeze({...mission.targets});
  return Object.freeze({missionId:mission.id,score:score.score,maxCombo:score.maxCombo,catches:score.catches,mistakes:score.mistakes,requirements,targets,complete:CATEGORIES.every(k=>requirements[k]>=targets[k]),durationMs,seed,powerUpsUsed:Object.freeze([...(stats.powerUpsUsed??[])]),protectedHits:stats.protectedHits??0,events:Object.freeze([...(stats.events??[])])});
}
const NEXT:Record<MissionState,readonly MissionState[]>={
  MENU:['MISSION_INTRO'],MISSION_INTRO:['COUNTDOWN','PAUSED'],COUNTDOWN:['PLAYING','PAUSED'],PLAYING:['PAUSED','ROUND_FINISHED'],PAUSED:['MISSION_INTRO','COUNTDOWN','PLAYING'],
  ROUND_FINISHED:['REQUIREMENT_VALIDATION','INCOMPLETE_RESULT'],REQUIREMENT_VALIDATION:['REGISTRATION_APPROVED'],REGISTRATION_APPROVED:['SIMULATED_AWARD'],
  SIMULATED_AWARD:['CONSTRUCTION','CONSTRUCTION_UNAVAILABLE'],CONSTRUCTION_UNAVAILABLE:['RESULTS'],CONSTRUCTION:['VICTORY'],VICTORY:['RESULTS'],INCOMPLETE_RESULT:['RESULTS'],RESULTS:[],
};
/** This is the only authority allowed to advance the institutional/construction flow. */
export class MissionFlow {
  state:MissionState='MENU'; result:RoundResult|undefined; readonly history:MissionState[]=['MENU'];
  private cancelled=false; private builds=0;
  advance(next:MissionState):boolean{
    if(this.cancelled||!NEXT[this.state].includes(next))return false;
    if(['REQUIREMENT_VALIDATION','REGISTRATION_APPROVED','SIMULATED_AWARD','CONSTRUCTION_UNAVAILABLE','CONSTRUCTION','VICTORY'].includes(next)&&!this.result?.complete)return false;
    if(next==='INCOMPLETE_RESULT'&&this.result?.complete)return false;
    if(next==='CONSTRUCTION'&&this.builds++>0)return false;
    this.state=next;this.history.push(next);return true;
  }
  finish(result:RoundResult):boolean{
    if(this.result||this.state!=='PLAYING'||this.cancelled)return false;
    this.result=result;return this.advance('ROUND_FINISHED');
  }
  cancel():void{this.cancelled=true;}
  get constructionCount():number{return this.builds;}
}
