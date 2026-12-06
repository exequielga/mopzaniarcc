import type {ConstructionStep} from '../construction/InteractiveConstruction';
export const waterConstruction:readonly ConstructionStep[]=[
 {title:'¡Preparemos el terreno!',message:'¡Necesitamos preparar el camino que seguirá el agua!',action:'¡A trabajar!',beforeStage:1,limit:2},
 {title:'¡Conectemos la comunidad!',message:'¡Construyamos el estanque y las tuberías que llevarán agua a las casas!',action:'¡Construir!',beforeStage:3,limit:7},
 {title:'¡Que llegue el agua!',message:'¡Todo está listo! ¡Abramos la llave y celebremos!',action:'¡Abrir la llave!',afterComplete:true,limit:7},
];
export const waterCopy={
 intro:'¡Hoy llevaremos agua potable a una comunidad!',objective:'¡Ayuda a Hormigón a preparar su equipo!',
 review:['¡Excelente! ¡Nuestro equipo está preparado!','¡Revisemos que esté todo listo!'],
 registered:['¡Tu empresa ya está inscrita!','¡Tu equipo está preparado para nuevos desafíos!'],
 selected:['¡Tu equipo ganó el desafío!','¡Vamos a llevar agua a las familias!'],
 construction:'¡El trabajo en equipo lleva agua a las familias!',victory:['¡LO CONSEGUIMOS!','¡El agua llegó a la comunidad!'],
 resultTitle:'¡MISIÓN COMPLETADA!',resultMessage:'¡Llevaste agua potable a una comunidad!',
 benefit:'¡El agua es un tesoro! ¡Cuidémosla entre todos!',
} as const;
