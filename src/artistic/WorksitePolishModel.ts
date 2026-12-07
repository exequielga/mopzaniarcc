export type Worksite='bridge'|'road'|'water'|'airport';
export const WORKSITE_STYLE={
 bridge:{name:'Puente',tag:'CONECTAMOS ORILLAS',accent:'#65d9ed',steps:['Terreno','Pilares','Tablero','Conexión'],benefit:'Dos orillas, un nuevo camino.'},
 road:{name:'Carretera',tag:'ABRIMOS CAMINOS',accent:'#ffd271',steps:['Terreno','Base','Pavimento','Viajes'],benefit:'Las familias están más cerca.'},
 water:{name:'Agua Potable Rural',tag:'EL AGUA NOS UNE',accent:'#9deed4',steps:['Terreno','Captación','Red de agua','Comunidad'],benefit:'Agua potable para las familias.'},
 airport:{name:'Aeropuerto',tag:'CHILE POR AIRE',accent:'#b4d9ff',steps:['Terreno','Bases','Pista y terminal','Primer vuelo'],benefit:'Más destinos para todos.'},
} as const;
export function contactDepth(y:number):number{return 12+Math.max(0,Math.min(1080,y))/10000;}
export function worksiteOverview(x:number,y:number,width:number,height:number){
 const imageWidth=width-40,scale=imageWidth/1920;
 return {x,y,width,height,scale,offset:[x-imageWidth/2,y-1080*scale/2] as const};
}
/** Motion of previously illustrated environmental sprites. Never moves construction geometry. */
export function ambientPose(worksite:Worksite,index:number,origin:{x:number;y:number},elapsed:number){
 const t=Math.max(0,elapsed),phase=index*1.7;
 if(worksite==='bridge')return{x:origin.x,y:origin.y,alpha:.22+.055*Math.sin(t/1800+phase)};
 if(worksite==='airport')return{x:origin.x+Math.sin(t/18000+phase)*24,y:origin.y,alpha:index===0?.25:.18};
 if(worksite==='water')return{x:origin.x+Math.sin(t/1750+phase)*20,y:origin.y+Math.sin(t/1250+phase)*9,alpha:.82};
 return{x:origin.x+Math.sin(t/1500+phase)*26,y:origin.y+Math.sin(t/1100+phase)*8,alpha:.82};
}
/** Stage reflects the last acknowledged drawing, not the requested frame or a timer. */
export function worksiteProgress(stage:number,filmComplete:boolean,ready:boolean){
 const s=Math.max(0,Math.min(7,Math.trunc(Number.isFinite(stage)?stage:0)));
 return {stage:s,group:Math.min(3,Math.floor(s/2)),finished:filmComplete&&ready,awaitingInauguration:filmComplete&&!ready};
}
/** Correct reversible UTF-8-as-Latin-1 text without modifying any signed image data. */
export function cleanSpanish(value:string):string{
 if(!/[ÃÂ]/.test(value)||Array.from(value).some(c=>c.charCodeAt(0)>255))return value;
 try{return new TextDecoder('utf-8',{fatal:true}).decode(Uint8Array.from(value,c=>c.charCodeAt(0)));}catch{return value;}
}
