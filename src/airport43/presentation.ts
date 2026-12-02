import type {ConstructionStep} from '../construction/InteractiveConstruction';

export const airportConstruction:readonly ConstructionStep[]=[
 {title:'¡Preparemos el terreno!',message:'Necesitamos una base firme para construir nuestro aeropuerto.',action:'¡A trabajar!',beforeStage:1,limit:2},
 {title:'¡Construyamos el aeropuerto!',message:'¡Es hora de construir la pista y el terminal!',action:'¡Construir!',beforeStage:3,limit:6},
 {title:'¡Nuestro primer vuelo!',message:'¡El aeropuerto está listo para recibir a sus pasajeros!',action:'¡Despegar!',beforeStage:7,limit:7},
];

export const airportCopy={
 intro:'¡Hoy construiremos un aeropuerto para conectar a más personas!',
 objective:'Ayuda a Hormigón a reunir todo lo que necesita su equipo.',
 review:['¡Excelente! ¡Tu equipo está preparado!','El Registro revisará que tengas todo listo.'],
 registered:['¡Tu empresa ya está inscrita!','¡Tu equipo está preparado para nuevos desafíos!'],
 selected:['¡Tu equipo ganó el desafío!','¡Vamos a construir el aeropuerto!'],
 construction:'¡Mira cómo avanza tu aeropuerto!',
 victory:['¡Nuestro aeropuerto está listo!','¡Buen viaje! ¡Ahora estamos más conectados!'],
 resultTitle:'¡MISIÓN COMPLETADA!',
 resultMessage:'¡Construiste un aeropuerto que conecta a Chile!',
 benefit:'¡Ahora más personas podrán viajar, visitar a sus familias y conocer nuevos lugares!',
} as const;
