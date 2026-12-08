# 05-H · Living Worlds — arquitectura y criterios de aceptación

Base revisada: `exequielga/mopzaniarcc`, `master`, commit `8f6664acc87afe086a7454464fc309654df0ae87`. El archivo `src/bridge42b/CinemaBridgeWorld.ts` es compartido por las cuatro misiones ilustradas. El instalador aplica únicamente cambios localizados a ese archivo y agrega dos módulos, dos pruebas y este documento. No requiere Codex ni dependencias nuevas.

## Diseño ambiental

- **Puente**: dos planos de nubes (más una capa opcional), hasta cuatro reflejos de agua animados, mariposa y hoja de vegetación en bordes.
- **Aeropuerto**: planos de nubes y hojas pequeñas cerca de los bordes. No se agregan aves, mariposas ni elementos que atraviesen el avión.
- **Carretera**: nubes, mariposas y hojas en los márgenes verdes, lejos de los vehículos.
- **Agua potable rural**: nubes y vida en la vegetación. No aparecen gotas, chorros ni agua nueva antes de la inauguración.

La imagen de cada paisaje permanece fija, a resolución lógica 1920×1080. No es un fondo multicapa nativo: el efecto de profundidad se consigue con capas ambientales superpuestas, velocidades diferentes y desplazamiento relativo a la posición real de Hormigón. Se reutilizan los dibujos completos del atlas local `bridge42-environment` (nubes 08/09, río 04–07, mariposa 00–03, hoja 10); no se recortan ni deforman edificios, terreno, maquinaria o actores. Se alinean los dibujos por sus límites visibles para evitar saltos por relleno transparente.

Una lectura única del fondo (240×135 píxeles) permite buscar posiciones cercanas a las referencias de cada misión. El algoritmo valida el área de movimiento completa mediante muestras de color de cielo, agua o vegetación. Si no hay coincidencia suficiente, ese elemento se omite. No es una máscara semántica perfecta: los colores pueden coincidir con objetos pintados, por lo que es imprescindible la revisión visual de las cuatro misiones reales. No se garantiza que todos los elementos opcionales aparezcan en todas las imágenes.

## Rendimiento y seguridad de integración

- Máximo 9 imágenes ambientales por misión; máximo 5 en aeropuerto y 7 en carretera/agua.
- Cero atlas/archivos gráficos adicionales, cero cargas de red, cero objetos creados por fotograma, cero temporizadores, sin física ni audio nuevos.
- Calidad económica si el intervalo de fotogramas supera ~24 ms de forma sostenida (~1,8 s). Se recupera el presupuesto completo tras ~5 s estables por debajo de ~19,2 ms. No son mediciones certificadas de FPS, sino umbrales del reloj local de presentación.
- El movimiento reducido congela nubes/reflejos y oculta hojas/mariposas; la pausa congela todo. No se acumula deuda de tiempo al volver de una pestaña oculta.
- La preparación de la construcción, el primer fotograma de la película, las transiciones posteriores a la ronda y los resultados desactivan las capas. El cierre de escena elimina sus objetos y escucha de eventos. La construcción, tráfico, ceremonia, despegue, progreso y recompensas no se modifican.
- Las capas quedan debajo de la maquinaria, trabajadores, Hormigón, objetos capturables y HUD. La geometría y la cámara no cambian.
- No se cambian `GameScene.ts`, el parche de despegue 05-E.2-b, Game Feel 05-G ni el mezclador.

## Aceptación

1. Ejecutar `npm run typecheck`, `npm run test:unit`, `npm run build`. No deben fallar.
2. Ejecutar `npm run test:e2e -- tests/living05h.spec.ts` (Chrome y dependencias del proyecto). Comprueba cuatro partidas reales, pausa, movimiento reducido, score, apagado de las capas y regreso al menú.
3. Revisar capturas de cada misión a 1280×720 y 844×390. Verificar manualmente cielo, vegetación y reflejos del río. No deben parecer objetos coleccionables, cubrir edificios ni competir con los requisitos; ajustar anclas en `SITE_LAYERS` solo si hace falta.
4. Comparar contra la versión anterior usando las mismas semillas, ajustes y entradas. Revisar que no haya caídas significativas, que no aumenten las texturas, y que las victorias y sonidos sigan siendo correctos. Repetir varias partidas para comprobar que el recuento de objetos no crece entre reinicios.
5. Probar reducción de movimiento, pausa/reanudar, modo táctil y cambio de misión. El bloque se acepta solo tras revisar la ejecución real.

Diagnóstico QA existente: `__MOPZANIA_QA__().world.worksite.polish.livingWorld`, exclusivamente lectura. Devuelve estado, número de capas asignadas, visibles, posiciones, fotogramas y presupuesto.
