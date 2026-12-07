import type{RoundResult}from'../missions/MissionFlow';
export interface Recognition {id:string;name:string;description:string;texture:string;index:number;columns:number;image?:string;}
export const RECOGNITIONS:readonly Recognition[]=[
 {id:'explorer',name:'Explorador de Obras',description:'Tu primera aventura construyendo oportunidades.',texture:'recognitions',index:0,columns:2},
 {id:'bridge',name:'Constructor de Puentes',description:'Conectaste dos orillas en la misión.',texture:'recognitions4',index:0,columns:3},
 {id:'road',name:'Constructor de caminos',description:'¡Conectaste a las familias con una nueva carretera!',texture:'recognitions4',index:1,columns:3,image:'assets/road44/medal.webp'},
 {id:'water',name:'Guardián del Agua',description:'¡Llevaste agua potable a una comunidad!',texture:'recognitions4',index:2,columns:3,image:'assets/water45/medal.webp'},
 {id:'airport',name:'Constructor de Aeropuertos',description:'¡Conectaste Chile con tu nuevo aeropuerto!',texture:'recognitions4',index:3,columns:3,image:'assets/airport43/medal.webp'},
 {id:'combo',name:'Maestro de los Combos',description:'Conseguiste una racha de al menos quince requisitos.',texture:'recognitions4',index:4,columns:3},
 {id:'expert',name:'Experto en Requisitos',description:'Reuniste todas las categorías en una misión.',texture:'recognitions',index:1,columns:2},
 {id:'master',name:'Maestro de la Recolección',description:'Completaste una obra con al menos seis mil puntos.',texture:'recognitions',index:2,columns:2},
 {id:'guardian',name:'Guardián de las Obras de Chile',description:'Completaste las cuatro obras del juego.',texture:'recognitions',index:3,columns:2},
];
export function bestRecognition(result:RoundResult,completed:readonly string[]):Recognition{
 const id=completed.length===4?'guardian':result.complete?result.missionId.replace('MISSION_','').toLowerCase():result.maxCombo>=15?'combo':'explorer';return RECOGNITIONS.find(b=>b.id===id)??RECOGNITIONS[0]!;
}

/** A mission medal is never displaced by the collection-wide recognition. */
export function resultRecognitions(result:RoundResult,constructionCompleted:boolean,unlocked:readonly string[]):{primary:Recognition;guardian?:Recognition}{
 const won=result.complete&&constructionCompleted;
 const primary=bestRecognition({...result,complete:won},[]);
 const guardian=won&&unlocked.includes('guardian')?RECOGNITIONS.find(r=>r.id==='guardian'):undefined;
 return guardian?{primary,guardian}:{primary};
}
