import type { MissionConfig } from '../missions/MissionSystem';
import type { MissionFlow } from '../missions/MissionFlow';

/** Elapsed-time schedule, with no detached callbacks after shutdown. */
export class ConstructionSystem {
  elapsed=0; stage=0; done=false; private cancelled=false;
  constructor(flow:MissionFlow,private readonly mission:MissionConfig,private readonly install:(stage:number)=>void){
    if(flow.state!=='CONSTRUCTION'||!flow.result?.complete||flow.result.missionId!==mission.id)throw new Error('Construcción sin autorización de misión');
  }
  update(delta:number):void{
    if(this.cancelled||this.done)return;
    this.elapsed=Math.min(this.mission.constructionDuration,this.elapsed+Math.max(0,delta));
    for(const step of this.mission.timeline)if(step.at<=this.elapsed&&step.stage>this.stage){this.stage=step.stage;this.install(step.stage);}
    this.done=this.elapsed>=this.mission.constructionDuration;
  }
  cancel():void{this.cancelled=true;}
  get label():string{return this.mission.timeline.find(step=>step.stage===this.stage)?.label??'';}
}
