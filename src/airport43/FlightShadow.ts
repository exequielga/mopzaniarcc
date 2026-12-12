import type {FlightPoint} from './FlightModel';
/** Interpolate/extrapolate the runway's surveyed slope, including beyond its
 * first and last samples. Points may be ordered left-to-right or reversed. */
export function runwayY(x:number,route:readonly FlightPoint[]):number{
 const points=[...route].sort((a,b)=>a[0]-b[0]);
 if(points.length<2)return points[0]?.[1]??0;
 let i=1;while(i<points.length-1&&x>points[i]![0])i++;
 const a=points[i-1]!,b=points[i]!;const dx=b[0]-a[0];
 return dx===0?a[1]:a[1]+(b[1]-a[1])*(x-a[0])/dx;
}
/** The shadow belongs to the runway, not to the aircraft's sprite. Fade and
 * spread only the shadow as separation increases. No aircraft transform. */
export function flightShadow(anchor:FlightPoint,bounds:readonly[number,number,number,number],runway:readonly FlightPoint[],onGround:'all'|'main'|'none'){
 const w=Math.max(1,bounds[2]-bounds[0]),center=(bounds[0]+bounds[2])/2;
 const altitude=onGround==='none'?Math.max(0,runwayY(anchor[0],runway)-anchor[1]):0;
 const t=Math.min(1,altitude/230);const x=center+altitude*.09;
 const y=onGround==='none'?runwayY(x,runway):anchor[1]+(center-anchor[0])*.055;
 return{x,y,width:Math.max(12,w*.55+altitude*.08),height:Math.max(4,Math.min(14,w*.025+altitude*.01)),alpha:.26*(1-t)*(1-t)};
}
