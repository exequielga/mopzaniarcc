/** Road surveyed on the unchanged 1672 x 941 background, then mapped once
 * into the scene's logical coordinates. Distances never use browser pixels. */
export interface RoadPoint { x:number; y:number }
export const backgroundMap={scale:1920/1672,offsetY:(1080-941*(1920/1672))/2};
export const roadPoint=(x:number,y:number):RoadPoint=>({x:x*backgroundMap.scale,y:y*backgroundMap.scale+backgroundMap.offsetY});
const nativeSegments=[
 [[1850,393],[1735,392],[1550,383],[1438,385]],
 [[1438,385],[1085,397],[733,409],[380,421]],
 [[380,421],[315,422],[245,426],[210,433]],
 [[210,433],[190,437],[169,438],[155,438]],
 [[155,438],[135,438],[105,438],[70,438]],
 [[70,438],[55,438],[40,438],[30,438]],
] as const;
export const roadControlPoints=nativeSegments.map(segment=>segment.map(([x,y])=>roadPoint(x,y)));
const bezier=(p:RoadPoint[],t:number):RoadPoint=>{const a=1-t;return{x:a*a*a*p[0]!.x+3*a*a*t*p[1]!.x+3*a*t*t*p[2]!.x+t*t*t*p[3]!.x,y:a*a*a*p[0]!.y+3*a*a*t*p[1]!.y+3*a*t*t*p[2]!.y+t*t*t*p[3]!.y};};
const table:{point:RoadPoint;distance:number}[]=[];
for(const segment of roadControlPoints)for(let i=0;i<=100;i++){
 const point=bezier(segment,i/100),previous=table.at(-1);
 const distance=(previous?.distance??0)+(previous?Math.hypot(point.x-previous.point.x,point.y-previous.point.y):0);
 if(!previous||distance>previous.distance)table.push({point,distance});
}
export const roadLength=table.at(-1)!.distance;
export const truckSpeed=75; // logical pixels per second, measured by arc length
export const truckTravelMs=roadLength/truckSpeed*1000;
export const truckWaitMs=4000;
export const truckCycleMs=truckTravelMs+truckWaitMs;
export function sampleRoad(distance:number):RoadPoint{
 const target=Math.max(0,Math.min(roadLength,distance));let low=0,high=table.length-1;
 while(low<high){const mid=(low+high)>>>1;if(table[mid]!.distance<target)low=mid+1;else high=mid;}
 const b=table[low]!,a=table[Math.max(0,low-1)]!,t=b.distance===a.distance?0:(target-a.distance)/(b.distance-a.distance);
 return{x:a.point.x+(b.point.x-a.point.x)*t,y:a.point.y+(b.point.y-a.point.y)*t};
}
export function truckAt(elapsed:number):{point:RoadPoint;scale:number;travel:number;cycle:number;waiting:boolean}{
 const cycle=Math.floor(elapsed/truckCycleMs),travel=elapsed-cycle*truckCycleMs,point=sampleRoad(Math.min(travel,truckTravelMs)/1000*truckSpeed);
 // A modest change in depth is separate from the wheel-contact anchor.
 const nativeX=point.x/backgroundMap.scale,scale=.30+.018*Math.max(0,Math.min(1,(1438-nativeX)/1283));
 return{point,scale,travel,cycle,waiting:travel>=truckTravelMs};
}
export const roadStages=[{name:'entrada derecha',point:roadPoint(1660,389)},{name:'aproximación',point:roadPoint(1500,385)},{name:'entrada puente',point:roadPoint(1438,385)},{name:'tablero',point:roadPoint(900,403.3)},{name:'salida puente',point:roadPoint(380,421)},{name:'curva izquierda',point:roadPoint(210,433)},{name:'ocultación por vegetación',point:roadPoint(110,437)},{name:'reinicio oculto',point:roadPoint(30,438)}];
export const leftForegroundContour=[[0,275],[126,275],[139,287],[152,303],[159,315],[172,327],[166,339],[163,350],[150,364],[155,377],[148,389],[157,400],[153,412],[143,423],[140,430],[143,437],[137,445],[146,453],[139,469],[0,469]].map(([x,y])=>roadPoint(x!,y!));
/** Surveyed outer edges of the painted surface; diagnostic, never game art. */
export const roadEdges=[[[1850,380],[1438,373],[380,412],[255,420],[184,429],[155,435]],[[1850,410],[1438,399],[380,433],[255,444],[184,447],[155,440]]].map(edge=>edge.map(([x,y])=>roadPoint(x!,y!)));
