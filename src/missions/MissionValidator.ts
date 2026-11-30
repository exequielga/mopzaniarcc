import type{MissionConfig}from'./MissionSystem';
export function validateMission(mission:MissionConfig,resources:ReadonlySet<string>):string[]{
 const errors:string[]=[];
 if(!/^MISSION_(BRIDGE|ROAD|WATER|AIRPORT)$/.test(mission.id))errors.push('Identificador de misión inválido');
 if(!mission.name||!mission.description||!mission.thumbnail||!mission.resultIllustration)errors.push('Presentación incompleta');
 if(mission.constructionDuration<6000||mission.constructionDuration>9000||mission.celebrationDuration<=0)errors.push('Duración inválida');
 if(!mission.assets.length||mission.assets.some(key=>!resources.has(key)))errors.push('Recursos obligatorios ausentes');
 if(!mission.timeline.length||mission.timeline[0]?.stage!==0||mission.timeline.some((step,i)=>step.at<0||step.at>=mission.constructionDuration||(i>0&&(step.at<=mission.timeline[i-1]!.at||step.stage<=mission.timeline[i-1]!.stage))))errors.push('Cronograma inválido');
 if(Object.values(mission.targets).some(n=>!Number.isInteger(n)||n<1||n>10))errors.push('Objetivos inválidos');
 if(!mission.artStatus||!mission.machinery.length||!mission.constructionComponents.length)errors.push('Producción incompleta');
 return errors;
}
