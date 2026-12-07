/** Presentation only: use existing complete drawings, never alter collection physics. */
export interface ResultArtPlan {readonly state:'record-celebration'|'trophy'|'encourage';readonly clip:'celebrate'|'idle';readonly settle:boolean;readonly frame:'first'|'last'|null}
export function resultArtPlan(won:boolean,record:boolean,reducedMotion:boolean):ResultArtPlan{
 return {state:won?(record?'record-celebration':'trophy'):'encourage',clip:won?'celebrate':'idle',settle:won,frame:reducedMotion?(won?'last':'first'):null};
}
/** Positions already used by the road/water results composition. Stationary actors must not retain walking poses. */
export const RESULT_CREW=Object.freeze({a:[150,780] as const,b:[320,787] as const,c:[80,816] as const});
export function resultIdleFrame(elapsed:number,fps:number,frameCount:number,reducedMotion:boolean):number{
 if(!Number.isFinite(elapsed)||!Number.isFinite(fps)||fps<=0||!Number.isInteger(frameCount)||frameCount<1)throw new Error('Invalid complete-pose idle clip');
 return reducedMotion?0:Math.floor(Math.max(0,elapsed)*fps/1000)%frameCount;
}
