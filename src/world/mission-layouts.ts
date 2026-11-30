import type{ComponentSpec}from'./ModularView';
const part=(key:string,frame:string,id:string,stage:number,at:number,x:number,y:number,width:number,dependencies:readonly string[]=[]):ComponentSpec=>({key,frame,id,stage,at,x,y,width,dependencies});
export function roadLayout():ComponentSpec[]{
 const out:ComponentSpec[]=[];
 for(let i=0;i<5;i++){const x=370+i*305;out.push(part('road-kit','subgrade',`soil-${i}`,1,550+i*110,x,865,315));out.push(part('road-kit','base',`base-${i}`,3,2200+i*160,x,844,315,[`soil-${i}`]));out.push(part('road-kit','asphalt',`asphalt-${i}`,4,3300+i*170,x,825,315,[`base-${i}`]));out.push(part('road-kit','markings',`markings-${i}`,6,5400+i*140,x,805,315,[`asphalt-${i}`]));}
 out.push(part('road-kit','rail','rail-left',7,6300,560,775,350,['asphalt-0']),part('road-kit','rail','rail-right',7,6450,1450,775,350,['asphalt-4']),part('road-kit','sign','road-sign',7,6700,1780,813,70,['asphalt-4']));return out;
}
export function waterLayout():ComponentSpec[]{
 const out:ComponentSpec[]=[];
 for(let i=0;i<5;i++)out.push(part('water-kit','pipe',`pipe-${i}`,2,1700+i*130,470+i*245,835,250));
 out.push({...part('water-kit','pipe','vertical-pipe',6,5850,1180,710,200,['tank','pipe-3']),rotation:Math.PI/2,origin:{x:.5,y:.5}});
 out.push(part('water-kit','foundation','tank-foundation',3,2600,1125,843,300,['pipe-2']),part('water-kit','leg','leg-left',4,3500,1045,805,80,['tank-foundation']),part('water-kit','leg','leg-right',4,3750,1205,805,80,['tank-foundation']),part('water-kit','platform','platform',4,4050,1125,638,285,['leg-left','leg-right']),part('water-kit','tank','tank',5,4500,1125,618,280,['platform']),part('water-kit','pump','pump',6,5700,840,811,130,['pipe-1']),part('water-kit','tee','outlet',6,6000,1180,832,125,['tank','pipe-3']),part('water-kit','valve','valve',6,6250,1500,820,105,['pipe-4']));return out;
}
export function airportLayout():ComponentSpec[]{
 const out:ComponentSpec[]=[];
 for(let i=0;i<5;i++){const x=370+i*305;out.push(part('airport-kit','subgrade',`soil-${i}`,1,500+i*110,x,865,315));out.push(part('airport-kit','base',`base-${i}`,3,2300+i*160,x,844,315,[`soil-${i}`]));out.push(part('airport-kit','runway',`runway-${i}`,4,3300+i*170,x,825,315,[`base-${i}`]));out.push(part('airport-kit','markings',`markings-${i}`,6,5300+i*140,x,804,315,[`runway-${i}`]));out.push(part('airport-kit','light',`light-${i}`,7,6300+i*130,x,775,25,[`runway-${i}`]));}
 out.push(part('airport-kit','terminal','terminal',7,6500,1480,750,285,['runway-4']),part('airport-kit','tower','tower',7,6850,1745,750,90,['terminal']));return out;
}
