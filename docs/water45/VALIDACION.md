# Agua Potable Rural · entrega y validación de fase4.5

Fecha:5 de diciembre de2026, America/Santiago. Versión0.4.5. **Implementación integrada y pruebas técnicas completadas; pendiente de revisión personal de calidad artística y experiencia infantil.** Repositorio activo, HEAD inicial `eb520ae`; se conservaron los cambios locales previos de4.4. No se hicieron commits, push, despliegues, ZIP ni copias del proyecto. No se avanzó a fase5.

## Abrir y jugar

- Desarrollo activo: <http://127.0.0.1:5173/>.
- Compilación comprobada en preview: <http://127.0.0.1:5174/>.
- Inicio posterior en Windows: [INICIAR_JUEGO.bat](../../INICIAR_JUEGO.bat). Se comprobaron Node/dependencias con `node scripts/start-game.mjs --check` y el servidor con `--no-browser`; no se atribuye una prueba manual de doble clic.
- Menú → ELEGIR OBRA → Agua Potable Rural. Mismos controles y dificultades. Reunir3 profesionales,3 experiencias,3 recursos y3 documentos durante60segundos activos. Después de revisión, inscripción simulada y adjudicación separadas, pulsar **¡A trabajar!**, **¡Construir!** y **¡Abrir la llave!**. La tercera acción espera a que la infraestructura termine. Las cuatro obras siguen habilitadas.

## Implementado y efectivamente probado

| Área | Implementación y comprobación |
|---|---|
| Menú/selector/tutorial | Diseño conservado; cambia solo el contenido específico de Agua. Cuatro miniaturas y navegación, instrucciones, foco, dificultad y sonido comprobados. |
| Partida | Terreno inicial sin sistema terminado;122poses jugables compartidas de Hormigón,13objetos, mismo HUD, requisitos, distractores, combos, potenciadores, puntuación, temporizador y colisiones. Rondas reales, entradas ordinarias de ratón/teclado y diagnóstico de solo lectura. |
| Construcción |60pinturas de escenas completas, ocho etapas0–7: terreno, preparación, captación, red, tratamiento/almacenamiento, conexiones, revisión y sistema terminado. Sin tuberías geométricas, piezas flotantes ni máquinas ensambladas por código. Tres botones reales, autoavance12s y pausa. |
| Inauguración |84dibujos completos de Hormigón: acercarse, abrir, primeras gotas, observar el beneficio, cerrar, anticipar/saltar/aterrizar, celebrar y presentar medalla. **Casco frontal, insignia centrada, ojos negros y dos antenas asimétricas.**21dibujos del niño con vaso vacío, tres niveles crecientes y cierre;12dibujos conjuntos de pareja celebrando. |
| Orden real | El agua espera la infraestructura y tercera acción. El cierre de Hormigón espera al beneficio del niño. Victoria/progreso exige60escenas y117dibujos presentados enPOST_RENDER, permanencias finales, seis eventos únicos y cierre de agua. |
| Resultados | Medalla Guardián del Agua, récord y botones comunes, vista general de comunidad y ciclos de dibujos completos de Hormigón/pareja. No se repiten eventos o medallas al mantener esos ciclos. |
| Misión incompleta | Terreno sin construir, sin aprobación ni medalla de Agua; veinte reinicios alternando cuatro obras, sin acumulación de objetos/texturas o listeners. |
| Regresión | Ocho victorias Puente→Aeropuerto→Carretera→Agua repetidas dos veces, todas con tres botones. En ambas visitas se mantuvieron exactamente98/100/102/122texturas y61/61/66/68objetos respectivamente. Además pasaron nuevas victorias grabadas de las cuatro obras. |
| Errores locales | Fotograma ausente/corrupto de Aeropuerto, Carretera y Agua produce pantalla de error sin medalla; atlas final de Hormigón ausente impide comenzar Agua. Fallos provocados deliberadamente en pruebas. |
| Controles/accesibilidad |1920×1080,1366×768,1280×720 y844×390; teclado, ratón, arrastre/táctil emulado, pantalla completa, pausa, silencio, categorías de audio y movimiento reducido. Doble clic real al inaugurar no duplica ceremonia ni medalla. |
| Audio | Música profesional compartida y efectos existentes con sus créditos. Ambiente de agua desde primeras gotas hasta cierre; pausa/reanudación y controles independientes. No se añadieron tonos básicos para suplir muestras profesionales especializadas. |

La partida final grabada obtuvo **5550puntos**,60.000ms activos, tres acciones,60escenas,117dibujos y0errores. Otras rondas tuvieron resultados distintos; se conservan los puntajes realmente obtenidos. No se inyectaron score, tiempo o estados para ganar.

## Dibujos, tiempos y fluidez

| Secuencia | Cantidad real | Tiempo/configuración y observación |
|---|---:|---|
| Construcción |60escenas completas |11.040ms nominales, intermedios180ms≈5,56FPS. Revisión técnica normal12.011ms y lenta23.089ms, ambas con una pausa real500ms. Cronograma lógico7800ms conservado; por sí solo no concede victoria. |
| Hormigón inaugural |84dibujos |18FPS solicitados durante acción, permanencias narrativas y espera del beneficio. Presentación final completa≈9,195s activos; cadencia observada de fases móviles≈15,00–15,22dibujos/s por cuantización y confirmación de dibujo. |
| Niño |21dibujos |12FPS solicitados y tres niveles de vaso con220ms de permanencia; secuencia≈2,612s activos, media entre dibujos8,78/s. |
| Pareja |12dibujos conjuntos |12FPS solicitados; primera secuencia≈1,134s, media observada10,64/s; continúa el ciclo de celebración. |
| Resultados |Ciclos completos |Configuración8FPS de Hormigón y12de pareja; se verificó que cambian los dibujos y que no repiten los eventos. |

Son177dibujos nuevos de animación:60escenas+117poses. Los tiempos de los actores se solapan y no deben sumarse. Los FPS artísticos no son los FPS del motor. La revisión aislada normal/lenta de117dibujos pasó con pausas anteriores y posteriores al inicio, eventos únicos y tiempos no negativos; no se presenta como una victoria. Detalle medido en `docs/evidencias/water45/final/DRAW_RATES.json`.

## Comandos y resultados

| Comando | Resultado real |
|---|---|
| `npm ci` |39paquetes instalados,40auditados,0vulnerabilidades. Primer intento encontró esbuild ocupado; se detuvo únicamente el proceso verificado del proyecto, se repitió correctamente y se reinició el servidor. |
| `npm run typecheck` |Pasó. |
| `npm test` |86pruebas,15archivos; todas pasaron. |
| `npm run build` |Pasó; `dist/` regenerado. Aviso de Vite por chunks>500kB, sin error de compilación. |
| `npm run test:e2e` |Ejecución completa de71casos bajo `/mopzania/`:61pasaron y10no pudieron crear la página por FFmpeg1011ausente. Ese primer intento no se declara aprobado. |
| `npx playwright install ffmpeg` |Instaló la revisión1011 fijada por Playwright. `PLAYWRIGHT_SKIP_BROWSER_GC=1` conservó las demás revisiones instaladas. Es herramienta de pruebas, no dependencia del videojuego. |
| `npm run test:e2e -- --last-failed` |Los10casos bloqueados pasaron, incluidas cuatro victorias reales grabadas y estabilidad. Así quedaron cubiertos los71casos originales, sin retirar aserciones. |
| Filtro final de4casos |4pasaron sobre la compilación corregida: pausa previa a inaugurar, movimiento reducido/doble clic/medalla única, atlas ausente y decodificación de las grabaciones nuevas. |
| `node scripts/check-water45.mjs --out=docs/evidencias/water45/dev` |Pasó una ronda real completa de desarrollo:8.250puntos,60escenas,117dibujos, tres botones y0errores. |
| `node scripts/check-water45.mjs --base=http://127.0.0.1:5174/ --out=docs/evidencias/water45/final --record` |Pasó la demostración final de preview, con juego completo, pausas, tres botones, niveles del vaso, medalla, controles y resultados en cuatro resoluciones. |
| `node scripts/review-water45-art.mjs` |60escenas y117dibujos reproducidos enPhaser a1x/0,5x; pausa, ciclos y eventos comprobados. Evidencia aislada de autoría, no partida. |
| `node scripts/review-water45-video.mjs --airborne-time=114.577634` |Chrome decodificó cuatro muestras reales: partida, beneficio, salto aéreo seleccionado visualmente y resultados al final. Audio decodificado;128,6s completos. |
| `python scripts/verify-water45.py` |Píxeles exactos de60escenas y22páginas nativas,117dibujos únicos,0duplicadosPNG y388huellas previas intactas. |
| `python scripts/verify-originals.py` |31originales preservados; binarios exactos, textos admiten soloLF/CRLF. |
| `python scripts/verify-cleanup.py` |642medios conservados intactos;45escenas del puente idénticas en píxeles y8.940ms originales;0fallos. |
| `node scripts/start-game.mjs --check` |Node y dependencias comprobados. |
| `git diff --check` |Pasó; solo avisos de normalizaciónLF/CRLF. |

Filtro final ejecutado:

```powershell
npm run test:e2e -- tests/airport43.spec.ts tests/video-review.spec.ts tests/zz-stabilization-video-review.spec.ts --grep "agua:|Chrome decodifica|decodifica los cuatro"
```

Resultados compactos: `suite-initial.json`, `suite-recordings.json`, `suite-final-checks.json` y `alternating-wins.json` en `docs/evidencias/water45/tests/`. Los reinicios incompletos con reloj virtual acreditan ciclo de vida, no rendimiento ni victorias reales. No se acredita como nueva una grabación antigua.

## Mediciones locales

Captura final enChrome headless/Windows, salida1280×720 y juego lógico1920×1080. La grabación añade coste de captura/codificación. Son estimaciones locales dePhaser/Chrome, no garantía en otro equipo ni prueba del dispositivo físico del evento.

| Medición final | Resultado |
|---|---:|
| Motor,424muestras |Media59,59FPS; mediana59,97; p10=58,23; mínimo53,44 |
| Partida |Media59,44FPS; p10=57,55 |
| Construcción |Media60,23FPS; p10=59,97 |
| Inauguración/cierre |Media59,75FPS; p10=59,51 |
| Menú listo localmente |6.538ms con captura activa |
| Escena tras selección / película lista |4.390 /5.216ms |
| Preparación propia SHA/decodificación |459,5ms |
| Seis teclas hasta movimiento observado>2px |31–45ms, incluye automatización/IPC/sondeo; no latencia de hardware |
| JSheap antes / durante ronda |206.328.841 /209.935.344bytes |
| JSheap durante ceremonia / resultados |211.300.639 /209.845.081bytes |
| Estimación máxima RGBA de texturas |565.922.560bytes |

La estimaciónRGBA no es memoria total del proceso ni deGPU y no mide exactamente todos los bitmaps/buffers. Los atlas de diagnóstico heredados siguen siendo un coste común; se conservan por consumidores activos y no se recorta calidad para reducirlo. Las ocho victorias repetidas y veinte reinicios verificaron cantidades estables de objetos/texturas; no sustituyen un perfil exhaustivo de memoria.

## Evidencia real y correcciones de captura

- [Partida completa con audio real,2:08,6](../evidencias/water45/final/partida-completa.webm): selección, introducción, recolección, pausa, tres interacciones, construcción, apertura, vaso, cierre, salto, comunidad, medalla y resultados.17.563.538bytes.
- [Comparación de las cuatro misiones](../evidencias/water45/comparacion-cuatro-misiones.jpg): cuatro resultados de partidas nuevas de producción, escalados como capturas completas; no arte conceptual insertado.
- [Selección](../evidencias/water45/final/seleccion.png), [partida](../evidencias/water45/final/partida.png), [construcción](../evidencias/water45/final/construccion-4.png), [beneficio](../evidencias/water45/final/agua-benefit.png), [salto extraído del vídeo](../evidencias/water45/final/decoded/frame-2.png), [victoria](../evidencias/water45/final/victoria.png).
- En la misma carpeta: ocho etapas de construcción, tres interacciones, ocho fases de Hormigón, tres niveles del vaso, potenciadores, pausas y resultados adaptados. Créditos de la grabación en `CREDITOS.txt`.

Se corrigió un acumulador de diagnóstico que descontaba pausas anteriores a la inauguración: las marcas ahora son no negativas y ordenadas. La primera captura dePlaywright redondeaba por intervalo y estiraba la duración; se sustituyó para esta demostración por capturas realesCDP con una única rejilla temporal acumulada25FPS.128.607,43ms de captura corresponden a128.600ms codificados, diferencia menor de un fotograma. El audio real se alinea con el reloj de inicio del capturador y se multiplexa sin cortes, cambios de velocidad ni sonidos añadidos. Las marcas de diagnóstico/captura tienen latencia de ejecución; la muestra aérea se eligió inspeccionando fotogramas realmente decodificados. Permanece la cuantización de25FPS y la latencia del codificador de audio; no se afirma sincronía de hardware por muestra.

## Recursos, preservación y tamaño

83PNG canónicos:60pinturas,22páginas de actores y medalla. Publicación:83WebP y24JSON. Fuentes de escena1670–1672×941–942, adaptación fija1920×1080 declarada; no se afirma detalle nativo adicional. Los atlas conservan píxelesRGBA originales, sin reducir, girar ni ensamblar extremidades. Un registro fijo por hoja mantiene el mismo grifo físico entre tamaños de autoría; no es una animación de escala. Las83fuentes tienen SHA actual en sus83registros de generación. El maestro final es también miniatura, sin copia duplicada.

Ocho bajas exclusivas comprobadas después de victoria real:6.813.651bytes, con hashes/motivos en `RETIRED.json`. Las388huellas del arte previo,31originales, licencias y atribuciones se conservan. Propuestas rechazadas: solo sus hashes/motivos, sinPNG descartados. Se conservaron recursos compartidos/diagnósticos con consumidores vigentes. Evidencias y distribución permanecen ignoradas.

Medición de cinco categorías por separado con `python scripts/measure_workspace.py water45`: **se completará al cerrar la limpieza**. Árbol de trabajo excluye`.git` e incluye dependencias/dist/evidencia; versionados presentes usan el índice existente, por lo que los nuevos sin indexar no se presentan como versionados. Las categorías se solapan. El historialGit no es descarga del navegador; la distribución completa tampoco es la descarga inicial del menú. No se redujeron resolución, fotogramas, tiempos o fluidez para ahorrar espacio.

## Archivos y pendientes de revisión

[Resumen de archivos nuevos, modificados y eliminados](CHANGES.md). Fuentes/procedencia/regeneración en `art-source/water45/README.md`, `PRODUCTION_PLAN.json`, `FRAME_SOURCES.json`, `ACTOR_SOURCES.json`, `FRAME_REVIEW.json` y `GEN_*.json`.

La inspección interna confirma composición rural, abastecimiento/tratamiento/almacenamiento/distribución, apoyo de maquinaria, casco frontal, progresión visible del vaso, celebración y coherencia de interfaz. No se detectaron errores funcionales pendientes en las rutas probadas. **Quedan pendientes tu aprobación personal de la calidad y diversión, revisión institucional del personaje/marca, piloto presencial con niños8–14 y evaluación del dispositivo físico del evento.** Las muestras profesionales especializadas de agua/maquinaria sanitaria siguen pendientes; se reutilizaron las disponibles. La representación sanitaria es simplificada y no certifica ingeniería. El detalle nativo de las pinturas y el coste de carga/memoria están declarados; las pruebas no equivalen a aprobación artística institucional.
