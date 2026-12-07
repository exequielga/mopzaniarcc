/** The last 12 water recognition drawings contain the hero and faucet in one
 * registered cell. The faucet pivot is NOT the hero's foot baseline. Keep the
 * original full illustration fixed; only project the existing shadow to feet.
 * Scope intentionally limited to the inspected standing poses (hero-072..083).
 */
export interface GroundingPose {readonly id:string;readonly phase:string;readonly page:string;readonly frame:string;readonly pivot:readonly[number,number];readonly bounds:readonly[number,number,number,number];readonly groundContactX:number;readonly drawingScale:number}
export function reviewedStandingRecognition(p:GroundingPose):boolean{
 const match=/^hero-(07[2-9]|08[0-3])$/.exec(p.id);
 if(!match||p.phase!=='recognition')return false;
 const index=Number(match[1])-72;
 return p.page===`water45-hero-${index<6?'13':'14'}`&&p.frame===`pose-${index%6}`&&p.bounds[3]===488&&p.pivot[1]>=452&&p.pivot[1]<=456;
}
export function ceremonyShadowPoint(role:string,p:GroundingPose,position:readonly[number,number],actorScale:number):readonly[number,number]{
 const scale=actorScale*p.drawingScale;
 const x=position[0]+(p.groundContactX-p.pivot[0])*scale;
 // Do not treat airborne poses, faucet bases or another actor's bounds as feet.
 const dy=role==='hero'&&reviewedStandingRecognition(p)?(p.bounds[3]-p.pivot[1])*scale:0;
 return [x,position[1]+dy];
}
