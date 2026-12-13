# 06-B — Arcade Experience, Living Worlds & Aircraft Remaster

Estado: implementación y validación técnica completadas, 13 de diciembre de 2026. Base de la fase `e98b80c`, árbol limpio al comenzar. Al retomar se encontró el commit externo `78f8646`, que ya contenía la implementación. Esta ejecución no hizo commits, push ni despliegues; conserva ese historial y las modificaciones presentes.

## Auditoría y referencia

Se confirmó en ejecución y en `GameScene.showResults` que la rama arcade recibía `presentResults` antes de separarse del modo tradicional. La composición tradicional cambiaba viewport, escena, personajes y sombras; restaurar únicamente la cámara no resolvería el origen.

La referencia local `docs/evidencias/06b/before/` recorrió cuatro obras, accionó doce botones y llegó a `won`. El observador de Grand Victory perdió la primera pose entre sondeos y la aserción de captura quedó fallida; no se cuenta como aceptación verde. Se conservan los píxeles y el diagnóstico reales. Se sustituyó el sondeo de esa pose por observación de las escrituras efectivas del canvas, manteniendo la exigencia de doce poses. El conductor prioriza categorías pendientes mediante controles ordinarios; no modifica la partida.

## Transición arcade

`ArcadeStagePresentation` observa la etapa ya consolidada, sin autoridad sobre puntuación o avance. La rama arcade llama a `presentArcadeTransition` y conserva el encuadre y los actores finales. La tradicional conserva `presentResults`. Se retiró el panel azul anterior.

La presentación incorpora medalla canónica, contador de puntos, recorrido de cuatro obras, tres vidas siguientes, ilustración de la próxima misión y salida. La cuarta etapa conduce a Grand Victory. El reloj de presentación se actualiza con tiempo activo de escena; no usa temporizadores independientes.

## Feedback compartido

`ArcadeEventPresentation` centraliza prioridad, intensidad, duración, zona y cue. `ArcadeFeedback` conserva una sola notificación, reinicia su animación únicamente al aceptar un evento nuevo y mantiene sus límites de instancias. Los eventos especiales dejaron de duplicarse en PowerUpHUD. El récord arcade compara el total real acumulado. El cierre permite ver Equipo completo sin admitir nuevas capturas.

Se conservan umbrales, valores, multiplicadores, generación y reglas. Los efectos flotantes usan los cambios exactos del marcador. El tic final varía únicamente la velocidad del efecto, manteniendo música y ganancias de los canales.

## Ambientes

`LivingWorld` asume el ciclo de vida de `LivingWorldH2`, también en Showcase y exhibición. Se retiraron nubes duplicadas, ondas de puntos y hojas dibujadas redundantes. Los perfiles distinguen colección, validación, construcción, ceremonia, celebración, resultados y transición arcade.

`LivingArtwork` es un auxiliar de render del mismo sistema, sin reloj, RNG ni autoridad de juego propios. Trabaja sobre regiones recortadas del dibujo activo: corriente del río y movimiento interno de follaje. Las máscaras combinan límites de autoría, materiales y un corredor del río. Reemplaza el color original dentro de la región y mantiene la silueta pintada. Las superficies de arquitectura y tránsito quedan fuera de la deformación. El movimiento reducido desactiva esa deformación y conserva información funcional. La máscara de tejido azul exige saturación y luminosidad compatibles con la bandera; excluye el cielo cuando esa infraestructura todavía no existe.

## Investigación de aeronaves

| Candidato | Evidencia consultada | Licencia y acceso | Evaluación inicial |
| --- | --- | --- | --- |
| [Airbus A320 Airliner, Yes](https://sketchfab.com/3d-models/airbus-a320-airliner-757aa190f27a407291187328d7125903) | API pública: 13.220 caras, 7.048 vértices, sin animaciones | CC BY 4.0; descarga marcada disponible, endpoint exige autenticación | No se obtuvo la malla; calidad fina no certificada |
| [A320, manilov.ap](https://sketchfab.com/3d-models/a320-ec28bdee6c944688a19bef31ea33437f) | API pública: 21.265 caras, 11.535 vértices, sin animaciones | CC BY 4.0; endpoint de descarga responde autenticación requerida | No se obtuvo la malla; calidad fina no certificada |
| [IDG-A32X](https://github.com/FGDATA/IDG-A32X) | Geometría AC3D exterior, jerarquía, offsets y render inspeccionados | GPL versión 2; licencia original y avisos conservados; acceso directo | Seleccionado como fuente de autoría reproducible |

Metadatos primarios de los dos primeros: `https://api.sketchfab.com/v3/models/<id>`. Fuente seleccionada fijada al commit `3764d88a8863f2833706fe3abdc89a8b8307581d`; archivos y SHA-256 en `art-source/aircraft06b/SOURCE.json`. Se conserva únicamente el subconjunto exterior requerido, junto con sus documentos originales.

[Dimensiones oficiales del A320ceo](https://www.aircraft.airbus.com/en/aircraft/a320-family/a320ceo): 37,57 m de longitud, 35,80 m de envergadura con Sharklets y 11,76 m de altura. La autoría ajusta puntas y posición del tren bajo carga en geometría 3D y deriva los contactos de los vértices de ruedas. No reutiliza pivotes del avión anterior.

## Autoría y dirección artística

Blender 4.5.3 LTS portátil, checksum oficial verificado: `6b657c8bdd3a7b65b07b9e1ae17eb4be7dd4aa23121da7f3d3354fc2551330a7`. Herramienta de autoría local, sin motor 3D nuevo en el navegador. Scripts: `fetch-aircraft06b.py` y `render-aircraft06b.py`.

La indicación adicional del usuario exige que el avión se vea animado e ilustrado como MOPzania. Se descartó el acabado PBR gris/metálico. La versión integrada usa pintura blanca/azul, sombras pintadas y contornos de tinta, sin reflejos metálicos. Se revisó dentro del aeropuerto y en el vídeo real de la cuarta etapa: rodaje, alineación, carrera, rotación, despegue, ascenso, retracción y salida por la derecha. La revisión visual no equivale a aprobación personal del usuario.

Las 104 poses mantienen el contrato temporal original, almacenado como receta en `art-source/aircraft06b/TIMING.json`. Proceden de un solo modelo, con rodaje, giro, rotación, ascenso, motores y retracción geométrica del tren. Después de verificar las 104 reconstrucciones desde los atlas servidos se retiraron los renders intermedios, sus logs y Blender portátil: 972.688.535 bytes regenerables. Se conservan el `.blend`, las 42 fuentes originales necesarias, calibración, tiempos, licencias y scripts. Inventario de limpieza en la evidencia ignorada `generated-cleanup.json`.

El empaquetado conserva los píxeles visibles y antialias de las 104 poses. Normaliza únicamente RGB invisible bajo alpha cero y recorta padding transparente con registro1024×640. Ocho páginas de hasta2048px, 9.196.002 bytes WebP y 114.565.120 bytes RGBA estimados; no se confunde esta estimación con VRAM medida. El coste es superior al avión anterior porque se conserva la resolución y el nuevo dibujo completo. No se añadió una dependencia de ejecución ni un motor3D.

Las ruedas se proyectan desde la malla y se verifican en pavimento con la escala real del renderer; todas las poses comienzan dentro del encuadre y la última termina fuera. Se corrigió el destino de salida derivándolo del borde y pivote de esa última pose: un extremo arbitrario anterior sacaba cuatro vistas demasiado pronto. No se retiraron sus aserciones.

## Verificación ejecutada

- `npm ci`: instalación reproducible,39 paquetes,0 vulnerabilidades. Se liberó antes el proceso de preview que bloqueaba `esbuild.exe`.
- `npm test` y `npm run test:unit`:247 pruebas en45 archivos, aprobadas. Incluyen umbrales reales, prioridad y deduplicación, exactitud de los104 tiempos, dimensiones, integridad, contacto y continuidad.
- `npm run typecheck` y `npm run build`: aprobados; cuatro catálogos de audio verificados. Persiste el aviso conocido de Vite por tamaño de chunk. La grabación ambiental genérica `wind` sigue siendo opcional; no se reemplazó por audio sintético.
- La suite completa de producción ejecutó163 casos:157 aprobados y6 fallidos en56,3 minutos. Se conserva ese resultado en `e2e-main.json`. Cinco fallos procedían del conductor de aceptación, que retrasaba teclas y contactos táctiles mientras capturaba evidencia; el sexto muestreaba una pose cíclica una sola vez. El conductor ahora observa en un bucle independiente y envía los mismos controles ordinarios, con tolerancia limitada por el canasto real. La aserción de pose espera un dibujo distinto dentro de2 segundos. Se mantienen los requisitos, tiempos y aserciones de victoria, fotogramas, medallas y doce botones.
- Cierre E2E: repetición táctil1/1 y repetición final18/18 en29,5 minutos. Esta última incluye los cinco fallos restantes, las comprobaciones de presentación y recursos, y el nuevo caso de salida durante transición. Cobertura acumulada:164 casos distintos con último resultado aprobado, cero pendientes, cero omitidos. Son tres ejecuciones conservadas por separado; la suite completa inicial mantiene sus seis fallos históricos.
- La repetición táctil aprobó las cuatro etapas,104 poses del avión y12 poses de Grand Victory. Cada transición pasó pausa, pérdida de foco, orientación y encuadre en1920×1080,1280×720,844×390 y667×280. Se verificó cámara1920×1080, composición tradicional no ejecutada y HUD de recolección ausente. El botón de salida compacto conserva un objetivo de al menos44px y nombre accesible completo.
- La partida final de producción, con controles táctiles ordinarios y12 clics de construcción, llegó a `won`, mostró las104 poses del avión y las12 de Grand Victory, conservó progreso tradicional y sumó las cuatro etapas exactamente. Incluye el cierre completo de Equipo completo y las comprobaciones de transición. Resultado en `docs/evidencias/06b/after/validation.json`; película continua con audio real de341,76s, SHA-256 `19fac7d929c0711a4574d71c3374b8c8dfb1371340eb5e1da1b2464e9bd43bad`. La referencia anterior dura332,36s y utiliza teclado; la captura final añade pausas y cambios de viewport. Las duraciones no miden una mejora de rendimiento.
- La repetición tradicional aprobó ocho victorias en una sesión: cuatro con teclado y cuatro táctiles,24 botones reales, medallas correctas,45/45/60/45 escenas por vuelta y caché estable. El aeropuerto conservó las104 poses, todos sus estados de operación y salida completa; Agua Rural conservó sus117 dibujos de actores y seis cues, sin duplicación de medallas.
- Cuatro vídeos ambientales finales de75,6–75,8 segundos, ejecutados uno por vez:32s de fondo inicial, pausa por botón y construcción/inauguración completa.45/45/60/45 escenas y cero errores. Medianas del motor101,37/110,35/122,94/128,45FPS, con grabación activa. Parejas de capturas separadas750ms muestran cambio dentro de río, follaje, cultivos, pastizales y banderas, tanto al inicio como en celebración. `docs/evidencias/06b/living/MEASUREMENTS.json` conserva regiones, cantidades de píxeles, FPS y SHA-256 de cada película. El río cambia20.053 píxeles de material al inicio y18.394 al final. La bandera de la torre cambia76 píxeles cuando existe; su región inicial permanece quieta y no deforma el cielo. El antiguo campo de Carretera deja de animarse donde la obra lo sustituyó por pavimento. Son observaciones de este equipo, sin certificación de dispositivo físico.
- Se retiraron28 archivos reemplazados,11.092.216 bytes de archivos presentes, tras revisar cargadores, claves interpoladas, manifiestos, pruebas y las referencias de autoría e históricas. Incluye el maestro WebP anterior, cuyo avión incrustado permanecía en las tarjetas. Selector, presentaciones, resultados y Grand Victory reutilizan ahora el WebP final existente, sin pintar otro avión ni duplicar el raster. El maestro PNG sigue como referencia de arquitectura de los prompts originales, con motivo documentado y fuera de publicación. Inventario con SHA-256 en `06b-retired-aircraft.json`. La prueba histórica de preservación verifica los hashes de retiro y la ausencia de esos archivos; mantiene intacta la comprobación de los demás medios.

El mundo comparte un propietario, relojes activos y disposición. No se añadieron radar ni manga de viento ajenos a la composición. Trabajadores, maquinaria y tránsito siguen sus superficies y secuencias canónicas; no se inventó circulación sobre una carretera sin construir. La aeronave ambiental reutiliza el nuevo atlas a escala de cielo, después de terminar el vuelo protagonista. La fuente editable GPL y sus scripts se ofrecen en `dist/source/aircraft06b/`, sin cargarse en una partida.

## Ejecución reproducible de QA

El puerto4173 estaba ocupado por otra aplicación del usuario. El fixture acepta `MOPZANIA_TEST_PORT`, manteniendo4173 como valor predeterminado; orígenes, almacenamiento de prueba y procesos hijos derivan de una sola configuración. Esta revisión utiliza4183 y conserva el prefijo de producción `/mopzania/`. La otra aplicación no se detuvo.

```powershell
npm ci
npm run typecheck
npm test
npm run test:unit
npm run build
$env:MOPZANIA_TEST_PORT='4183'
npm run test:e2e
```

`e2e-main.json`, `e2e-recheck.json` y `e2e-final.json` conservan cada ejecución y sus hashes de distribución. `QA_SUMMARY.json` combina el último resultado de cada caso por archivo y título. Esa cobertura acumulada debe leerse junto con los resultados de cada ejecución.

Las rondas clásicas reales con semillas947733 y42 presentaron respectivamente Lluvia de estrellas y Vamos Hormigón, requisitos, Equipo completo y un solo anuncio de Recta final. El marcador coincide con la suma de todos los cambios de captura y el historial permanece acotado. Otra partida arcade recibió tres distractores mediante controles ordinarios: vidas3→2→1→0, Última vida y Game Over; tras cambiar de escena desaparecieron las notificaciones. Capturas y diagnósticos en `feedback/`, regenerables con `check-feedback06b.mjs`. Las prioridades pueden interrumpir mensajes menores; no hay cola ilimitada ni duplicado de `#round-event`.

`check-combos06b.mjs` comprobó en navegador los cuatro niveles con capturas reales:3/6/10/15 aciertos y multiplicadores×2/×3/×4/×5. El conductor se aparta mediante teclas de los distractores que caen entre requisitos de una misma columna. La observación conjunta del DOM y el diagnóstico evita comparar dos fotogramas distintos; valida el máximo alcanzado porque una notificación puede seguir visible después de cambiar la racha. Las cuatro presentaciones y sus puntos pasaron, con capturas de Mega combo y Combo imparable revisadas visualmente. Esta inspección sale por pausa/inicio después del cuarto nivel y no se contabiliza como victoria.

El listado completo frente a la base está en [06b-modified-files.txt](06b-modified-files.txt). Incluye las fuentes originales del modelo, los recursos retirados, scripts, componentes y pruebas. Las capturas, vídeos, dependencias y distribución permanecen ignorados por Git.

## Rendimiento observado

| Partida grabada | FPS del motor, mediana | Percentil10 | Máximo de texturas RGBA estimadas |
| --- | ---: | ---: | ---: |
| Antes, teclado | 92,70 | 79,90 | 588.993.180 bytes |
| Después, táctil | 55,86 | 52,12 | 588.993.180 bytes |

Son observaciones del mismo equipo y semilla, con capturas activas. La segunda partida utiliza además un conductor de entrada independiente de alta frecuencia y comprobaciones de pausa y tamaño en cada transición. La carga de observación difiere y los números no aíslan el coste gráfico de06-B. La evidencia final se codifica a25FPS y el motor se mide por separado. Se publica la caída observada y su contexto; no se infiere una mejora causal de rendimiento.

Los objetos de escena en resultados pasan de82/82/80/77 a78/84/80/78 según obra. El pico de texturas corresponde al contenido existente más pesado; la estimación RGBA no es una medición de VRAM del dispositivo. La aeronave nueva aumenta su coste individual a114.565.120 bytes RGBA estimados. Las ocho victorias alternadas comprueban igualdad de texturas y objetos entre vueltas, y la prueba de cinco visitantes comprueba listeners y crecimiento de heap tras recolección de basura del navegador. No se redujeron resolución, fotogramas, tiempos o fluidez para ajustar almacenamiento.

La comprobación separada de desarrollo y preview aprobó movimiento real de teclado, pausa integral, reanudación, tres vidas iniciales arcade y salida limpia, sin errores. Una muestra de8s con un solo navegador, sin grabador ni conductor de alta frecuencia, observó medianas de141,84FPS en desarrollo y143,31FPS en preview, con percentiles10 de127,64 y138,65. Es una comprobación breve de ejecución en este equipo; no sustituye una prueba prolongada en dispositivos de exhibición. URLs y resultados en `serving-modes.json`. La ruta publicada `/mopzania/` se verifica por separado en la suite de producción.

## Alcance de la validación

Se comprobaron ejecución funcional, composición, poses completas, controles, pausa, audio existente y movimiento reducido en Chrome con escritorio y tacto emulado. Las películas y capturas revisadas proceden del navegador real. Los atlas se reconstruyeron y cotejaron por SHA-256 en sus104 dibujos. Las grabaciones antes/después conservan su audio maestro real; no se afirma una nueva certificación de escucha perceptual.

Quedan fuera de esta validación una jornada completa en hardware de exhibición y las pruebas en dispositivos físicos. La valoración artística personal del usuario sigue siendo suya. La fase no introduce un motor3D de ejecución ni modifica reglas, puntajes o frecuencia de aparición para producir las evidencias.

## Almacenamiento y limpieza

Medición de bytes lógicos al cierre, sin seguir enlaces simbólicos:

| Categoría | Bytes | Archivos |
| --- | ---: | ---: |
| Árbol de trabajo, excluye `.git` | 4.625.669.125 | 7.712 |
| Archivos versionados presentes, según índice actual | 1.536.511.376 | 2.020 |
| Dependencias `node_modules/` | 230.896.427 | 3.766 |
| Distribución `dist/` | 737.833.076 | 622 |
| Historial y metadatos `.git/` | 3.398.222.937 | 1.950 |

Las categorías se solapan: el árbol incluye dependencias, distribución y evidencia ignorada; no deben sumarse. Los archivos nuevos sin añadir al índice solo figuran en el árbol de trabajo. El historial Git no es descarga del navegador. La distribución contiene10.832.401 bytes de fuente correspondiente GPL, descargable de forma explícita y sin cargarse durante una partida.

Se retiraron los28 recursos reemplazados verificados, Blender portátil,104 renders intermedios, logs de autoría, capturas fallidas o parciales y pistas de audio/vídeo ya contenidas en las películas canónicas. Se conservan una referencia antes y una partida final después, cuatro películas ambientales, las comprobaciones específicas y resultados compactos. Inventarios en `06b-retired-aircraft.json` y la evidencia ignorada `generated-cleanup.json`. El modelo, las fuentes originales necesarias, licencias y recetas permanecen disponibles. Las evidencias de otras fases se conservaron al no formar parte de esta sustitución.
