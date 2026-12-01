# Fase 4.2-B.1 — versión revisable parcial

30 de noviembre de 2026. **La fase completa no está terminada ni aprobada.** Se entregan A–C implementados y comprobados; D sigue pendiente por continuidad artística. Por el orden solicitado, E y la nueva dirección musical F no se dan por terminados. Se aplica el apartado 46 del encargo, conservando una versión jugable y haciendo explícito lo que falta.

## Abrir el juego

URL local: **http://127.0.0.1:5173/**. Doble clic en `INICIAR_JUEGO.bat` desde la raíz del proyecto. Requiere Node.js 22.12 o superior. El iniciador comprueba versiones, instala dependencias si faltan, espera al servidor y abre el navegador; debe conservarse abierta su consola. La distribución está en `dist/`; se sirve por HTTP, no mediante `file://`.

El menú inicia el juego real. En el primer acceso ofrece un tutorial opcional de tres pasos, con práctica de captura y evitación usando los controles de la partida. Las siguientes partidas entran directamente. Hay selección de cuatro obras existentes; no se añadieron misiones.

## Funcionalidades y alcance comprobado

| Área | Implementado | Comprobación y límite |
| --- | --- | --- |
| Menú A.1 | Conservado | Recursos y composición protegidos por 47 hashes; botones, foco, audio, resize y regreso probados en Chrome. |
| Catálogo | 13 definiciones únicas; ocho imágenes nuevas de requisitos/distractores | Tutorial, HUD, objetos, vuelo al contador y resultados usan las mismas rutas. Capturas de los cuatro significados en dos rondas reales. |
| Tutorial | Tres pasos, práctica real, omisión y acceso manual | Práctica completada con ratón; teclado/tacto y regreso cubiertos por regresión. La comprensión infantil requiere piloto humano. |
| Hormigón | 122 poses completas existentes, escala constante 1,25 | Geometría de todos los fotogramas, canasto, sombra, límites y captura comprobados; altura visible de reposo aproximadamente 28 % del escenario. No se declara aprobación de identidad institucional. |
| Partida | Movimiento, caída, captura, puntos, combos, reloj y poderes existentes | Dos nuevas grabaciones con 60 000 ms activos, requisitos 3/3 por categoría, 6450 y 6800 puntos, sin errores de página/carga; 80 fotogramas corporales diferentes observados en la grabación 07. Entradas reales de ratón; QA solo lee estado. |
| HUD | Iconos canónicos, nombres infantiles, contadores y categorías completas | Menos del 10 % superior; resize y separación de controles probados. |
| Pausa | Panel ilustrado azul/dorado, cinco botones y audio independiente | Mundo, personaje, caídas, poderes, reloj y audio inmóviles durante una espera real de 5,2 s; cuenta regresiva, fullscreen y reanudación también probados. Sin pergamino ni créditos. |
| Trabajadores | Tres identidades distintas; C tiene 34 poses completas | Hojas revisadas con casco, chaleco y botas; recorrido y contacto con el suelo probados. A/B conservan sus animaciones existentes. Las 24 poses nuevas de caminata A/B preparadas para D no están integradas. |
| Maquinaria | Excavadora completa sobre explanada, camión de faena estacionado | Animaciones de cuerpo completo y contacto con suelo revisados; no hay circulación anticipada por el puente. |
| Flujo educativo | Requisitos, revisión, inscripción simulada y contrato independiente | No se afirma que el Registro construya o garantice un contrato real. La recompensa posterior de construcción sigue pendiente. |
| Resultados del puente | Puntos, combo, iconos/cantidades, faltantes, reinicio e inicio | Con requisitos completos se informa que la construcción sigue en preparación. No se muestra puente terminado ni se entra a victoria de obra terminada. El rediseño final E sigue pendiente. |
| Otras obras | Camino, agua rural y aeropuerto previos conservados | Su disponibilidad y regresión se comprueban; no reciben una reconstrucción artística B.1 ni una aprobación comercial por conservar su código. |
| Audio | Música y efectos locales existentes, con atribución central en el menú | Cinco vídeos contienen audio real del navegador. La nueva diferenciación musical tutorial/urgencia/construcción/victoria solicitada en F sigue pendiente. |

## Construcción y circulación: pendientes

Se retiró el renderizado del puente por 27 componentes, también de sus vistas internas. No hay montaje de pilares, vigas o tableros como sustituto de la película. El terreno se mantiene sin construir y el camión de faena no circula. `CONSTRUCTION_UNAVAILABLE` conduce a resultados sin iniciar una construcción ni conceder `VICTORY`.

Se produjeron 48 PNG de trabajo en la raíz de `art-source/bridge42b1/cinema`, con 46 hashes únicos, además de recortes técnicos de revisión. **No son 48 fotogramas aprobados ni una película integrada.** Incluyen másteres, variantes rechazadas, pares de escenas y pruebas de edición individual. Se detectaron cambios de apoyos, contacto de orugas, cordillera y diseño de la grúa. Se regeneró con referencias, se redujo complejidad y se evaluaron herramientas disponibles; no se encontró un generador especializado de video. Detalle en [BLOQUE_D_LIMITACIONES.md](BLOQUE_D_LIMITACIONES.md).

`CinemaClock` impide saltar fotogramas o terminar sin dibujar el final; sus pruebas pasan. `WholeSceneCinema` prepara verificación SHA-256 y decodificación con memoria acotada, pero **no se instancia en esta versión** y no tiene validación real como reproductor de una película terminada. Es infraestructura pendiente de integración. No habilita tráfico. El control de circulación final y su trayectoria específica E tampoco están implementados.

## Capturas y grabaciones reales

Evidencias actuales en [evidence/final/](evidence/final/). Capturadas con Chrome local, pantalla completa de 1920×1080; vídeo codificado a 1280×720. No se usaron imágenes conceptuales para representar ejecución.

| Vídeo | Duración | Contenido |
| --- | ---: | --- |
| [01 — tutorial](evidence/final/01-tutorial.webm) | 28,84 s | Menú, tres pasos, captura correcta, evitación y comienzo de partida. |
| [02 — objetos y significados](evidence/final/02-objetos-significados.webm) | 80,92 s | Ronda real de 60 segundos, cuatro significados, poderes y resultados con construcción pendiente. |
| [03 — trabajadores y maquinaria](evidence/final/03-trabajadores-maquinaria.webm) | 24,40 s | Animaciones completas del escenario durante una partida real. |
| [04 — pausa y reanudación](evidence/final/04-pausa-reanudacion.webm) | 25,48 s | Pausa real de 5,2 segundos y continuación. |
| [07 — menú a resultados](evidence/final/07-menu-resultados.webm) | 82,64 s | Selección de obra y ronda completa hasta los resultados actuales, sin cortes. |

Los vídeos 05 (construcción completa) y 06 (puente final con tráfico) **no pueden entregarse como evidencia**, porque esas funcionalidades siguen pendientes. No se sustituyen por un montaje de ilustraciones.

Se conservaron los flujos de vídeo original y audio WebAudio simultáneo. FFmpeg solo copia ambos flujos, con un desfase temporal basado en el reloj de la misma grabación; no corta ni acelera la partida. La sincronización es aproximada, no de precisión de muestras. Chrome decodificó VP8 y Opus de los cinco vídeos y produjo fotogramas reales; métricas en [VIDEO_VALIDATION.json](evidence/final/VIDEO_VALIDATION.json).

Capturas: [menú](evidence/final/menu.png), [selección](evidence/final/seleccion-obras.png), [práctica](evidence/final/practica-completa.png), [partida](evidence/final/partida.png), [potenciador](evidence/final/potenciador.png), [pausa](evidence/final/pausa.png), [trabajadores](evidence/final/trabajadores-maquinaria.png) y [resultados](evidence/final/resultados-requisitos.png). Las capturas históricas de fases anteriores se conservan como historial; no prueban una construcción B.1 terminada.

Las cuatro rondas de la regresión actual también produjeron capturas de cada escenario habilitado: [puente](evidence/final/mission_bridge.png), [camino](evidence/final/mission_road.png), [agua rural](evidence/final/mission_water.png) y [aeropuerto](evidence/final/mission_airport.png). Son partidas reales; las tres últimas conservan su arte anterior.

## Verificación de dependencias

`npm install --offline --no-audit --fund=false`: correcto, dependencias actualizadas y disponibles sin descarga; `node scripts/start-game.mjs --check`: correcto con Node.js 22.17.0. En una extracción limpia del ZIP, `npm ci --offline --no-audit --fund=false` instaló 39 paquetes correctamente; `npm test` volvió a pasar 67/67 y `npm run build` compiló sin errores. Versiones fijadas: Phaser 3.90.0, TypeScript 5.9.3, Vite 7.3.8, Playwright 1.56.1 y Vitest 5.1.2. Se conserva el lockfile.

## TypeScript

`npm run typecheck`: correcto. Configuración estricta conservada.

## Pruebas unitarias

`npm test`: 67/67 en 12 archivos en la comprobación previa al paquete. Incluye geometría, catálogo, reglas, preservación, PPE, recorrido y prohibición de victoria por simple tiempo lógico. No representa aprobación artística.

## Compilación

`npm run build`: correcto con versión 0.4.2-b.1. Distribución de 103 196 411 bytes después de retirar las copias PNG de producción; fuentes originales conservadas en el proyecto. Única advertencia observada: chunk Phaser mayor a 500 kB. La distribución se regenera con Vite y conserva rutas relativas. El JavaScript/CSS ejecutable conserva los mismos hashes de la regresión completa; el último cambio agrega metadatos al inventario. `npx playwright test tests/assets-local.spec.ts`: 1/1 correcto sobre ese inventario final.

## Navegador

`npx playwright test`: **57/57 correctas en 20,8 minutos**. Resultado íntegro en [PLAYWRIGHT_FULL.json](evidence/final/PLAYWRIGHT_FULL.json). Incluye cuatro rondas reales de 60 segundos, reinicios repetidos, pausa, resize, carga local y recuperación de fallos. Las expectativas anteriores de 27 piezas/victoria del puente se reemplazaron por la prohibición de montaje y el estado pendiente explícito. No se declara satisfecha la aceptación artística D por pasar estas pruebas. Se mantienen los casos de construcción previos de las otras tres obras.

`node scripts/capture-bridge42b1.mjs --mode=01/02/03/04/07` y `node scripts/review-bridge42b1-videos.mjs`: cinco grabaciones correctas, errores vacíos y audio real medido. La primera captura se abortó porque el servidor de desarrollo estaba detenido; se reinició y se repitió correctamente.

## Preservación y archivos

[ARCHIVOS_Y_PRESERVACION.json](ARCHIVOS_Y_PRESERVACION.json) compara `src`, `public` y metadatos del paquete contra la línea base anterior a B.1. Los 47 archivos protegidos de menú y 35 originales coinciden con sus hashes; no se eliminaron archivos de la línea base. `ScoreSystem`, `CollisionSystem`, `WorldPauseSystem` y `ConstructionSystem` conservan sus contenidos protegidos.

Cambios principales: catálogo y `src/education/`; geometría/HUD/mundo de `src/bridge42b/`; integración en escenas, preferencias y presentación de resultados; `UnbuiltBridgeView` y manejo explícito de construcción pendiente. Se añadieron fuentes y atlas en `art-source/bridge42b1/` y `public/assets/bridge42b1/`, scripts reproducibles, pruebas e informes. `MenuInterface`/`MenuAudio` solo reciben los enlaces de tutorial, preferencias y créditos centralizados autorizados. La composición y recursos del menú A.1 se conservan.

## Paquete

Destino solicitado: `RCC.Mopzania_Fase_04_2B_1_Reconstruccion.zip`, acumulativo y **parcial**. Incluye fuentes, referencias, arte original y optimizado, candidatos cinematográficos identificados como pendientes, pruebas, evidencias, iniciador y `dist`. Excluye `node_modules`, `.git`, credenciales, cachés y temporales.

El candidato inicial contiene 2531 archivos y aproximadamente 1,92 GB. Pasó CRC y comparación de todos los bytes extraídos. Después de instalación limpia se recompiló: los **249 archivos de `dist` coinciden byte por byte** con los del ZIP, sin faltantes ni extras. Pruebas en [CANDIDATE_EXTRACTION.json](evidence/package/CANDIDATE_EXTRACTION.json) y [REBUILD.json](evidence/package/REBUILD.json). Solo documentación y evidencias finales se incorporarán al sellado posterior; se comprobará que el árbol ejecutable permanece idéntico. El SHA-256 final se publica fuera del ZIP para evitar una referencia circular.

`node scripts/smoke-bridge42b1-package.mjs --root=test-results/zip-check-b1-c02d3baf597e/dist`: correcto. Desde esa distribución extraída y recompilada, servida bajo `/revision-b1/`, Chrome recibió 384 respuestas sin errores. Menú normal e instrucciones, movimiento, pausa real de 5,1 segundos con delta de reloj 0, ronda de 60 000 ms y 6700 puntos, requisitos completos, resultados explícitamente pendientes, reinicio e inicio comprobados. Sin construcción ni tráfico habilitados. Evidencia íntegra en [CLEAN_BROWSER.json](evidence/package/CLEAN_BROWSER.json) y sus capturas reales.

## Revisión pendiente

Faltan una película coherente de construcción, el puente final validado en ejecución, tráfico sobre trayectoria medida, recompensa audiovisual final y nueva música diferenciada. El reconocimiento gráfico heredado de resultados y los acabados de las otras obras siguen sujetos a revisión artística. Todo recurso generado es provisional frente a los originales oficiales de Hormigón.

No se hicieron pruebas con niños ni una revisión institucional/adulta independiente. [COMPRENSION.md](COMPRENSION.md) contiene el protocolo sin datos personales. No se declara validada la diversión, comprensión infantil o calidad comercial mediante pruebas automatizadas. La aprobación personal del usuario sigue pendiente. Sin fase 5, commits, push ni despliegues.
