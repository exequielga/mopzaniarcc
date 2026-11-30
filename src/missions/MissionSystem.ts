import type { Category } from '../gameplay/types';
import {ART}from'../art';
import{validateMission}from'./MissionValidator';
import{nextMission}from'./MissionSelector';

export interface MissionConfig {
  id:string; name:string; description:string; enabled:boolean; environment:'bridge'|'road'|'water'|'airport';
  assets:readonly string[]; layers:readonly string[]; palette:readonly string[];
  ambientAnimations:readonly string[]; machinery:readonly string[];
  constructionComponents:readonly string[];
  timeline:readonly {stage:number;at:number;label:string}[];
  sounds:readonly string[]; celebration:string; educationalMessage:string;
  targets:Readonly<Record<Category,number>>;
  artStatus:'integrated-candidate'|'in-production';constructionDuration:number;celebrationDuration:number;
  lighting:string;music:string;thumbnail:string;resultIllustration:string;recognitions:readonly string[];difficulty:'constructor';
}
export const BRIDGE_MISSION:MissionConfig={
  id:'MISSION_BRIDGE',name:'Un puente para Chile',description:'Reúne el equipo que conectará dos orillas.',enabled:true,environment:'bridge',
  assets:['sky','andes','woodland','forest','river','ground','bridge-parts','excavator-parts','machines','crane-parts','ambient','recognitions'],
  layers:['sky-light','andes','distant-nature','vegetation','river','worksite','bridge','machinery','terrain','foreground','effects'],
  palette:['#20B9FF','#A4B8CE','#79D849','#21865B','#27C4C5','#FFD440','#FF9B20','#12305A'],
  ambientAnimations:['river-current','foam','flags','birds','foliage','clouds'],
  machinery:['excavator','crane','dump-truck','roller','service-vehicles'],
  constructionComponents:['foundation','pier','girder','deck','pavement','rail','abutment','sign'],
  timeline:[{stage:0,at:0,label:'Preparamos el terreno'},{stage:1,at:650,label:'Cimentaciones firmes'},
    {stage:2,at:1700,label:'Levantamos los pilares'},{stage:3,at:3000,label:'Unimos las vigas'},
    {stage:4,at:4300,label:'Instalamos el tablero'},{stage:5,at:5400,label:'Pavimento y seguridad'},
    {stage:6,at:6700,label:'¡Dos orillas conectadas!'}],
  sounds:['water','dig','engine','hoist','install','stamp','inauguration'],celebration:'bridge-inauguration',
  educationalMessage:'El Registro revisa antecedentes para participar. La inscripción no adjudica contratos: la adjudicación es un proceso independiente. Esta misión simplifica los requisitos para aprender jugando.',
  targets:{profesionales:3,experiencia:3,recursos:3,documentos:3},
  artStatus:'integrated-candidate',constructionDuration:7500,celebrationDuration:2000,lighting:'upper-left',music:'bridge',thumbnail:'bridge-parts',resultIllustration:'bridge-parts',recognitions:['explorer','bridge','combo','expert','guardian'],difficulty:'constructor',
};
const common=['sky','andes','ground','props','machines','excavator-parts','crane-parts','ambient','secondary'];
export const ROAD_MISSION:MissionConfig={...BRIDGE_MISSION,id:'MISSION_ROAD',name:'Caminos que conectan',description:'Prepara un equipo para abrir nuevos caminos.',enabled:true,environment:'road',artStatus:'integrated-candidate',assets:[...common,'road-landscape','road-kit','road-machinery'],
 machinery:['excavator','grader','truck','paver','roller','vehicles'],constructionComponents:['subgrade','base','asphalt','markings','rail','sign'],
 timeline:[{stage:0,at:0,label:'Preparamos el terreno'},{stage:1,at:550,label:'Movemos la tierra'},{stage:2,at:1300,label:'Nivelamos el camino'},{stage:3,at:2200,label:'Instalamos la base'},{stage:4,at:3300,label:'Extendemos el pavimento'},{stage:5,at:4400,label:'Compactamos la superficie'},{stage:6,at:5400,label:'Demarcamos el camino'},{stage:7,at:6300,label:'Instalamos la seguridad'},{stage:8,at:7200,label:'¡Abrimos el camino!'}],
 constructionDuration:8000,celebrationDuration:1700,music:'road',thumbnail:'road-landscape',resultIllustration:'road-kit',celebration:'road-traffic',recognitions:['explorer','road','combo','expert','guardian'],educationalMessage:'Los caminos nos acercan a escuelas, hogares y trabajos. El Registro revisa antecedentes para participar; la adjudicación es independiente. Requisitos simplificados para aprender.',
};
export const WATER_MISSION:MissionConfig={...BRIDGE_MISSION,id:'MISSION_WATER',name:'Agua para todos',description:'Prepara un equipo para llevar agua a la comunidad.',enabled:true,environment:'water',artStatus:'integrated-candidate',assets:[...common,'water-landscape','water-kit'],
 machinery:['excavator','truck','crane'],constructionComponents:['pipe','elbow','tee','pump','foundation','leg','tank','platform','valve'],
 timeline:[{stage:0,at:0,label:'Preparamos la zona de trabajo'},{stage:1,at:600,label:'Excavamos con cuidado'},{stage:2,at:1700,label:'Instalamos las tuberías'},{stage:3,at:2600,label:'Preparamos las fundaciones'},{stage:4,at:3500,label:'Montamos los soportes'},{stage:5,at:4500,label:'Instalamos el estanque'},{stage:6,at:5700,label:'Conectamos el sistema'},{stage:7,at:6800,label:'¡Agua para la comunidad!'}],
 constructionDuration:7800,celebrationDuration:1900,music:'water',thumbnail:'water-landscape',resultIllustration:'water-kit',celebration:'community-water',recognitions:['explorer','water','combo','expert','guardian'],educationalMessage:'Las obras de agua potable mejoran la vida de las comunidades. Esta es una representación educativa simplificada. Inscripción y adjudicación son procesos distintos.',
};
export const AIRPORT_MISSION:MissionConfig={...BRIDGE_MISSION,id:'MISSION_AIRPORT',name:'Chile desde el aire',description:'Prepara un equipo para conectar nuevas regiones.',enabled:true,environment:'airport',artStatus:'integrated-candidate',assets:[...common,'airport-landscape','airport-kit','aircraft','road-machinery'],
 machinery:['grader','paver','roller','service-vehicles'],constructionComponents:['subgrade','base','runway','markings','light','terminal','tower'],
 timeline:[{stage:0,at:0,label:'Preparamos el terreno'},{stage:1,at:500,label:'Movemos la tierra'},{stage:2,at:1300,label:'Nivelamos la pista'},{stage:3,at:2300,label:'Instalamos la base'},{stage:4,at:3300,label:'Pavimentamos la pista'},{stage:5,at:4300,label:'Compactamos la superficie'},{stage:6,at:5300,label:'Demarcamos la pista'},{stage:7,at:6300,label:'Encendemos la iluminación'},{stage:8,at:7200,label:'¡Conectamos Chile desde el aire!'}],
 constructionDuration:8000,celebrationDuration:1700,music:'airport',thumbnail:'airport-landscape',resultIllustration:'airport-kit',celebration:'aircraft-departure',recognitions:['explorer','airport','combo','expert','guardian'],educationalMessage:'La infraestructura aeroportuaria conecta las regiones de Chile. El Registro revisa antecedentes para participar; la adjudicación es un proceso independiente.',
};
export const MISSIONS:readonly MissionConfig[]=[BRIDGE_MISSION,ROAD_MISSION,WATER_MISSION,AIRPORT_MISSION];
export class MissionSystem {
  static lastPlayed:string|undefined;
  static available():readonly MissionConfig[]{const keys=new Set(ART.map(a=>a.key));return MISSIONS.filter(m=>m.enabled&&validateMission(m,keys).length===0);}
  static get(id:string):MissionConfig{const mission=this.available().find(m=>m.id===id);if(!mission)throw new Error('Misión no disponible');return mission;}
  static preview(id:string):MissionConfig{const mission=MISSIONS.find(m=>m.id===id);if(!mission||validateMission(mission,new Set(ART.map(a=>a.key))).length)throw new Error('Misión de prueba incompleta');return mission;}
  static next(last?:string):MissionConfig{return nextMission(this.available(),last);}
}
