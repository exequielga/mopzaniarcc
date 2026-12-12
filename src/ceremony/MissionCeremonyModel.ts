import type {WholePose} from '../animation/WholePoseActor';

export type CeremonyPhase='completed-work'|'expectation'|'opening'|'functioning'|'benefit'|'celebration'|'recognition'|'results';
export const CEREMONY_ORDER:readonly CeremonyPhase[]=['completed-work','expectation','opening','functioning','benefit','celebration','recognition','results'];
export interface CeremonyPose extends WholePose {readonly phase:CeremonyPhase}
/** One ordered, idempotent event ledger. Animation loops have no write access. */
export class CeremonyEvents {
 private readonly entries:{event:CeremonyPhase;evidence:string}[]=[];
 get phase():CeremonyPhase|undefined{return this.entries.at(-1)?.event;}
 has(event:CeremonyPhase):boolean{return this.entries.some(e=>e.event===event);}
 record(event:CeremonyPhase,evidence:string):boolean{
  if(this.has(event))return false;
  if(!evidence||CEREMONY_ORDER[this.entries.length]!==event)throw new Error('Hito de ceremonia fuera de orden: '+event);
  this.entries.push({event,evidence});return true;
 }
 snapshot(){return this.entries.map(e=>({...e}));}
}
export interface CeremonyOperation {
 readonly active:boolean;readonly complete:boolean;readonly label:string;
 readonly presented:boolean;
 start():void;update(delta:number):void;setPaused(value:boolean):void;
 diagnostics():Record<string,unknown>;destroy():void;
 presentOverview?(layout:{scale:number;offset:readonly[number,number]}):void;
}
