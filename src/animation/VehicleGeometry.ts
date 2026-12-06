export type VehiclePoint=readonly[number,number];
/** Distance-parametrised complete-vehicle motion; no sprite rotation or scale animation. */
export class VehiclePath {
 private readonly samples:{point:VehiclePoint;distance:number}[]=[];
 readonly length:number;
 constructor(points:readonly VehiclePoint[]){
  if(!points.length)throw new Error('Ruta vacía');let distance=0;let previous=points[0]!;
  this.samples.push({point:previous,distance});
  for(let segment=0;segment<points.length-1;segment++){
   const a=points[Math.max(0,segment-1)]!,b=points[segment]!,c=points[segment+1]!,d=points[Math.min(points.length-1,segment+2)]!;
   for(let step=1;step<=32;step++){
    const t=step/32,t2=t*t,t3=t2*t;
    const axis=(i:0|1):number=>.5*(2*b[i]+(-a[i]+c[i])*t+(2*a[i]-5*b[i]+4*c[i]-d[i])*t2+(-a[i]+3*b[i]-3*c[i]+d[i])*t3);
    const point:VehiclePoint=[axis(0),axis(1)];distance+=Math.hypot(point[0]-previous[0],point[1]-previous[1]);this.samples.push({point,distance});previous=point;
   }
  }
  this.length=distance;
 }
 at(progress:number):VehiclePoint{
  if(!this.length)return this.samples[0]!.point;
  const distance=Math.max(0,Math.min(1,progress))*this.length;let lo=0,hi=this.samples.length-1;
  while(lo<hi){const mid=Math.floor((lo+hi)/2);if(this.samples[mid]!.distance<distance)lo=mid+1;else hi=mid;}
  const a=this.samples[Math.max(0,lo-1)]!,b=this.samples[lo]!,t=b.distance>a.distance?(distance-a.distance)/(b.distance-a.distance):0;
  return[a.point[0]+(b.point[0]-a.point[0])*t,a.point[1]+(b.point[1]-a.point[1])*t];
 }
}
export function mappedVehiclePoint(anchor:VehiclePoint,pose:{readonly pivot:VehiclePoint},point:VehiclePoint,scale:number):VehiclePoint{return[anchor[0]+(point[0]-pose.pivot[0])*scale,anchor[1]+(point[1]-pose.pivot[1])*scale];}
export function withinSurface(point:VehiclePoint,polygons:readonly(readonly VehiclePoint[])[]):boolean{
 return polygons.some(polygon=>{
  let inside=false;
  for(let i=0,j=polygon.length-1;i<polygon.length;j=i++){
   const a=polygon[i]!,b=polygon[j]!;
   if((a[1]>point[1])!==(b[1]>point[1])&&point[0]<(b[0]-a[0])*(point[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
  }
  return inside;
 });
}
