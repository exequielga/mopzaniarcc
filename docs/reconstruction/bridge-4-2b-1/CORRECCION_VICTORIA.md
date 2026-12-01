# Corrección: el puente no se construía al ganar

30 de noviembre de 2026. El escenario de la misión seguía instanciando la vista provisional `UnbuiltBridgeView`: al reunir los requisitos, el flujo pasaba por `CONSTRUCTION_UNAVAILABLE` y llegaba a resultados sin construir. Se conectó `MISSION_BRIDGE` con `CinemaBridgeWorld`, su cargador y el manifiesto de 45 escenas completas. Ganar vuelve a mostrar la construcción, el puente terminado, la celebración y los resultados.

## Cambio y alcance

`src/world/MissionWorldFactory.ts` selecciona el mundo cinematográfico. `src/bridge42b/assets.ts` carga las 45 imágenes locales y las caminatas corporales A/B. `CinemaAssets.ts`, `CinemaClock.ts`, `WholeSceneCinema.ts` y `CinemaBridgeWorld.ts` verifican el contenido, reproducen las escenas completas y liberan sus recursos al salir. Se mantienen en memoria las imágenes comprimidas y solo los bitmaps actual/siguiente/final, con una única textura de lienzo.

La secuencia nominal dura 8940 ms activos. Cada fotograma se verifica mediante SHA-256, se decodifica, se dibuja y se confirma en `POST_RENDER`. Un temporizador lógico no puede saltar escenas ni conceder victoria. El último dibujo debe permanecer 700 ms antes de habilitar la celebración. Un archivo ausente o corrupto lleva a la pantalla de error y permite reintentar.

`GameScene.ts` conserva las reglas de la ronda e integra la espera del final físico, los sonidos de etapas, la caminata real de Hormigón y el despeje del área de la grúa. `CrewStaging.ts` utiliza cuerpos completos para los trabajadores. `bridge.css` despeja la interfaz durante la obra y conserva la pausa accesible. No se incorporan mecánicas ni misiones.

Arte: 45 PNG seleccionados en `art-source/bridge42b1/cinema/`, sus prompts `GEN_*.json` y los WebP locales en `public/assets/bridge42b1/cinema/`. Se usó ImageGen integrado. `D_MANIFEST_REVIEW.json` vincula cada fuente, imagen optimizada y hash. La conversión es sin pérdida, con extensión técnica del borde derecho de 1–2 columnas en 12 fuentes; se conservan las coordenadas y píxeles originales. Los intentos rechazados se conservan como autoría y no se cargan en el juego. No hay sprites de pilares/vigas/tablero, fundidos ni interpolación deformante.

## Evidencia efectivamente observada

- [Grabación continua de 98,2 segundos con audio](evidence/victory-fix/07-menu-resultados.webm): menú, selección, ronda completa de 60 segundos activos, revisión, construcción, pausa real de 5,1 segundos, celebración y resultados. Ratón y botones reales; QA solo lee. Resultado: 6450 puntos, cuatro categorías completas, 45/45 escenas dibujadas en orden y cero errores de página/carga.
- [Puente terminado en ejecución](evidence/victory-fix/puente-construido.png), [construcción intermedia](evidence/victory-fix/construccion-intermedia.png), [pausa de obra](evidence/victory-fix/construccion-pausa.png) y [resultados](evidence/victory-fix/resultados-requisitos.png).
- [Registro completo de la ronda](evidence/victory-fix/07-menu-resultados.json) y [decodificación real del vídeo/audio](evidence/victory-fix/VIDEO_VALIDATION.json). FFmpeg solo copia los dos streams con ajuste de inicio por reloj; no recorta, acelera, genera imágenes ni añade música. Sincronización aproximada, no precisión de estudio.

## Comandos y resultados

- `npm run typecheck`: correcto, TypeScript estricto.
- `npm test`: 67/67 pruebas, 12 archivos.
- `npm run build`: correcto; distribución de 204907208 bytes. Advertencia conocida por el tamaño del chunk de Phaser; sin errores de compilación.
- `node scripts/capture-bridge42b1.mjs --mode=07 --out=docs/reconstruction/bridge-4-2b-1/evidence/victory-fix`: correcto; ronda y construcción reales descritas arriba.
- `node scripts/review-bridge42b1-videos.mjs --out=docs/reconstruction/bridge-4-2b-1/evidence/victory-fix --only=07-menu-resultados`: correcto; Chrome decodifica imagen y audio.
- `node scripts/finalize-bridge42b1-inventory.mjs`: 47 archivos protegidos de menú y 35 originales coinciden, cero fallos de preservación.

`npx playwright test tests/cinema42b1.spec.ts tests/phase3.spec.ts tests/stabilization.spec.ts --grep 'cinematográfica|veinte rondas|salir durante|partida completa REAL'`: **5/5 correctas, 3,8 minutos**, sobre `dist` montado en `/mopzania/`. Comprueba dos fallos de recursos con recuperación, 20 rondas incompletas sin construcción, salida durante una obra y limpieza de la secuencia anterior, y otra ronda real completa con pausas de cinco segundos tanto durante un potenciador como durante la construcción. También comprueba reinicio sin puntuación/tiempo heredados. [Informe íntegro](evidence/victory-fix/PLAYWRIGHT_CORRECCION.json). Se usó reloj virtual únicamente para las rondas repetidas y la salida; la prueba de victoria y las pausas usan tiempo real.

La verificación del paquete se registra en su informe JSON externo. No se atribuyen a esta versión las 57 pruebas completas de la entrega anterior: la suite íntegra no se volvió a ejecutar en esta corrección.

## Límites y revisión

Esta corrección resuelve la ausencia de construcción al ganar. No declara cerrada ni aprobada la fase completa 4.2-B.1: quedan la circulación final y otros acabados E, la nueva dirección musical F y la aprobación artística personal. La secuencia usa 45 dibujos completos de avance y cambios discretos de pose; su fluidez y fidelidad institucional siguen sujetas a revisión humana. La maquinaria grande queda estacionada al final. La música/efectos existentes funcionan y están grabados, pero no se declara terminada la nueva dirección sonora.

Las rondas incompletas deben conservar el terreno sin construir. Las otras tres misiones y la portada permanecen en su alcance previo; no se declaran nuevamente aprobadas sin pruebas específicas. No se hicieron pruebas con niños ni una revisión institucional independiente. Recursos generados provisionales frente a los originales oficiales. Sin fase 5, commits, push ni despliegues.
