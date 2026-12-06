import type {ConstructionStep} from '../construction/InteractiveConstruction';

export const roadConstruction:readonly ConstructionStep[]=[
 {title:'¡Preparemos el camino!',message:'Movemos la tierra y preparamos una base firme.',action:'¡A trabajar!',beforeStage:1,limit:2},
 {title:'¡Pavimentemos la carretera!',message:'El pavimento, las señales y las bermas nos ayudan a viajar seguros.',action:'¡Pavimentar!',beforeStage:3,limit:5},
 {title:'¡Abramos nuevos caminos!',message:'La carretera está lista. ¡Conectemos a las familias!',action:'¡Inaugurar!',beforeStage:6,limit:7},
];
export const roadCopy={
 objective:'Ayuda a Hormigón a reunir todo lo que necesita su equipo.',
 review:['¡Excelente! ¡Tu equipo está preparado!','El Registro revisará que tengas todo listo.'],
 registered:['¡Tu empresa ya está inscrita!','¡Tu equipo está preparado para nuevos desafíos!'],
 selected:['¡Tu equipo ganó el desafío!','¡Vamos a construir la carretera!'],
 construction:'¡Mira cómo avanza tu carretera!',
 victory:['¡Nuestra carretera está lista!','¡Ahora las familias estarán más cerca!'],
 resultTitle:'¡MISIÓN COMPLETADA!',resultMessage:'¡Construiste una carretera que conecta a Chile!',
 benefit:'¡Los caminos nos acercan a las escuelas y a nuestras familias!',
} as const;
