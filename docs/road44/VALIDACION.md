# Carretera · entrega de fase 4.4

Fecha de revisión: 3 de diciembre de 2026, America/Santiago. Versión 0.4.4. Repositorio activo, HEAD `eb520ae`, sin commits, push, despliegues, ZIP ni copias del proyecto. La implementación está integrada y comprobada técnicamente; queda pendiente la aprobación personal de su calidad artística y de la experiencia infantil.

## Abrir y jugar

- Desarrollo activo: <http://127.0.0.1:5173/>.
- Versión compilada comprobada con `npm run preview`: <http://127.0.0.1:5174/> mientras siga activo ese servidor.
- Inicio posterior en Windows: doble clic en `INICIAR_JUEGO.bat`, en la raíz. El iniciador existente se conserva. Se probaron su comprobación de Node/dependencias y detección del servidor activo mediante `node scripts/start-game.mjs --check` y `node scripts/start-game.mjs --no-browser`; no se declara probado un doble clic manual en esta revisión.
- Menú → elegir obra → Carretera → dificultad → jugar. Movimiento con los controles comunes; `P` abre la pausa. La ronda conserva sus 60 segundos activos. Después de reunir los requisitos, pulsar **¡A trabajar!**, **¡Pavimentar!** y **¡Inaugurar!**.

Las cuatro misiones siguen habilitadas: Puente, Carretera, Agua potable y Aeropuerto. Esta fase reconstruye exclusivamente Carretera. No se ha avanzado a fase 5.

## Implementado y efectivamente probado

| Área | Implementación y prueba real |
|---|---|
| Selector | Se conserva el diseño aprobado. Solo cambia el contenido de la tarjeta de Carretera. Cuatro miniaturas cargadas, cuatro resoluciones y tres dificultades verificadas. |
| Partida | Escenario inicial sin carretera terminada; mismo Hormigón de122 poses, catálogo de13 objetos, requisitos, distractores, bonificaciones, combos, puntaje, temporizador, controles y pausa. Partidas reales con ratón, sin inyectar puntaje, reloj ni estados. |
| Construcción | **45 pinturas de escenas completas**, ocho etapas 0–7, **9.600ms de película activa**. Tres botones reales, espera automática de12 segundos, pausa y reanudación. La victoria exige confirmación de dibujo de todos los fotogramas. |
| Maquinaria y trabajadores | Acciones dibujadas dentro de las escenas: preparación, nivelación/descarga, pavimentación, compactación, demarcación, señalización e inauguración. Se conserva maquinaria completa compartida en el terreno inicial y se oculta al empezar su sustitución cinematográfica. Sin ensamblajes de ruedas, brazos o pavimento geométrico. |
| Circulación | Minibús escolar y vehículo familiar: **12 poses completas por vehículo, 24 en total**,6.500ms por recorrido. Rutas y apoyo calibrados; poses sin giro, espejo ni cambios animados de escala. Empiezan después de terminar la película y llegan a los destinos antes de la medalla. |
| Resultados | Medalla **Constructor de caminos**, récord, requisitos y botones comunes. Vista general que muestra ambas localidades y mensaje del beneficio ciudadano. Resultados comprobados a 1920×1080,1366×768,1280×720 y844×390. |
| Misión incompleta | Conserva el terreno sin construir y no entrega la medalla. Cubierta por las pruebas de las cuatro obras y los reinicios alternados. |
| Audio | Música profesional compartida y efectos existentes, volumen/silencio/pausa. Captura real del audio del navegador y decodificación posterior. Las muestras especializadas de maquinaria vial siguen pendientes; no se sustituyeron por tonos básicos nuevos. |
| Integración | Carga diferida de los recursos exclusivos y liberación al cambiar de obra. Seis victorias Puente→Aeropuerto→Carretera, repetidas dos veces, con tres acciones en cada victoria y cantidades finales de objetos/texturas idénticas en la segunda visita. También pasó la victoria completa de Agua. |
| Error local | Fotogramas ausentes y corruptos de Aeropuerto y Carretera muestran la pantalla de error sin conceder medalla. Pruebas intencionales con interceptación de esas solicitudes; no son errores del juego entregado. |

## Arquitectura y cambios

Se reutilizan `CinemaClock`, `WholeSceneCinema` y `IllustratedWorksite`. `VehicleGeometry` y `WholePoseActor` extraen la trayectoria y reproducción de poses completas compartidas; Aeropuerto conserva su adaptador y las 20 poses de vuelo. Carretera añade política de carga, tránsito y presentación, sin duplicar el motor de recolección o colisiones. Agua conserva `RuralWorld` y su infraestructura.

El recorte de oclusión de las señales reutiliza exactamente sus píxeles del último canvas de escena. Las sombras de contacto reutilizan arte común. La vista general de resultados transforma el conjunto de forma uniforme; no utiliza cambios de escala para sustituir las animaciones.

Resumen de archivos:

- **Nuevos:** `src/road44/`, los dos componentes comunes de `src/animation/`, `public/assets/road44/`, `art-source/road44/`, documentación de dirección/procedencia/calibración, prueba unitaria de Carretera y scripts de autoría, publicación y comprobación. Los comprobadores de Carretera son adaptadores del recorrido real común de Aeropuerto.
- **Modificados:** configuración de misión/arte, carga por obra, escena de juego, audio, medallas, presentación, reproductor compartido, adaptador del avión, inventarios/generadores, regresiones y versión/lockfile. El menú y la distribución visual del selector se conservan.
- **Eliminados:** seis imágenes exclusivas antiguas de Carretera, `game-road.wav` y `src/world/RoadMachinery.ts`: **8 archivos,9.156.369bytes**. También se retiraron la definición `roadLayout`, sus referencias y un plan de autoría temprano reemplazado.

Se registran193 archivos nuevos,42 modificados y8 eliminados en esta entrega. El listado completo de archivos nuevos, modificados y eliminados está en [CHANGES.json](CHANGES.json). Las bajas incluyen SHA-256, tamaño y motivo en [RETIRED.json](RETIRED.json); el plan de autoría retirado se registra en [AUTHORING_CLEANUP.json](AUTHORING_CLEANUP.json). No se eliminó el atlas antiguo de medallas compartido con otras obras ni recursos inciertos.

## Arte y recursos

Arte producido con **ImageGen integrado**, siguiendo Puente y Aeropuerto. No se regeneró al personaje oficial. Prompts, referencias y hashes de propuestas reemplazadas: `GEN_*.json`; orden y tiempos: `PRODUCTION_PLAN.json`; publicación: `FRAME_SOURCES.json` y `TRAFFIC_SOURCES.json`; apoyo/rutas/oclusiones: `TRAFFIC_CALIBRATION.json`. Se conserva una sola variante seleccionada por fuente. Derechos de marca y personaje, créditos y licencias comunes permanecen vigentes.

| Recursos incorporados | Cantidad / bytes |
|---|---:|
| Fuentes gráficas seleccionadas |55 PNG /140.893.406bytes |
| Carpeta de autoría, incluido README |56 archivos /140.895.373bytes |
| Recursos servidos nuevos, incluidos manifiestos |53 archivos /141.785.821bytes |
| Medios servidos |49 archivos /141.737.440bytes |
| Película de 45 escenas |133.747.326bytes |
| Dos atlas de 24 poses completas |3.468.792bytes comprimidos;56.623.104bytes RGBA estimados |
| Miniatura del selector |2.966.978bytes |
| Medalla |1.554.344bytes |

Las pinturas nativas miden **1671–1672×941**. La presentación fija 1920×1080 es una adaptación de tamaño y no añade detalle nativo. Los atlas conservan sus regiones RGBA originales sin reducir, girar o ensamblar vehículos. La publicación WebP es sin pérdida respecto de esa adaptación fija declarada, con comprobación de píxeles. La miniatura terminada del selector no es el fondo de la partida inicial.

## Validación técnica

| Comando | Resultado observado |
|---|---|
| `npm ci` |39 paquetes instalados,0 vulnerabilidades. Un intento dentro del aislamiento falló con `Exit handler never called!`; la repetición autorizada fuera del aislamiento terminó correctamente y restauró las dependencias. Node 22.17.0. |
| `npm run typecheck` |Correcto, TypeScript estricto. |
| `npm test` |**78 pruebas correctas en14 archivos**, incluidas cinco específicas de manifiesto, poses, trayectorias y confirmación de dibujo de Carretera. |
| `npm run build` |Correcto,119 módulos. Advertencia de tamaño del chunk de Phaser, sin error de compilación. Distribución compilada regenerada. |
| `npm run test:e2e` |**64 correctas y2 timeouts** en la primera ejecución de66 casos. Ambos timeouts correspondían a la salida del arnés por `#post-home`, oculto durante la cinematográfica. Se corrigió únicamente el recorrido de salida a `P`→diálogo real→`#pause-home`, conservando las aserciones de espera, pausa y ausencia de medalla. |
| `npm run test:e2e -- tests/airport43.spec.ts --grep autoavance --output=test-results/road44-auto --reporter=list,json` |**2/2correctas**,183.379ms totales. Los66 casos quedaron cubiertos entre ambas ejecuciones; no se afirma una segunda ejecución completa de66 casos. |
| `python scripts/verify-originals.py` |31 originales conservados: bytes binarios exactos; solo se admiten diferencias LF/CRLF en texto. |
| `python scripts/verify-cleanup.py` |647 medios retenidos intactos,96 bajas históricas planificadas,45 escenas del puente con píxeles idénticos y8.940ms conservados;0 fallos. |
| `git diff --check` |Correcto; advertencias de normalización CRLF del entorno no son fallos de contenido. |

Informes compactos: [primera ejecución E2E](../evidencias/road44/e2e-full.json), [repetición de autoavance](../evidencias/road44/e2e-auto-rerun.json), [cinco rondas de auditoría/desarrollo](../evidencias/road44/development-rounds.json) y [seis victorias alternadas](../evidencias/airport43/tests/alternating-wins.json). Los registros generados permanecen ignorados por Git.

### Desarrollo

`npm run dev` y partidas reales de Carretera comprobadas en5173. Antes de modificar el proyecto se completaron Puente y Aeropuerto; después de extraer el reproductor común se volvió a completar Aeropuerto. Dos rondas de Carretera durante integración terminaron con6.600 y6.850puntos,45 escenas,24 poses, tres acciones y0 errores. El iniciador reconoce actualmente el servidor del juego activo; un intento redundante de levantar otro servidor en5173 fue rechazado correctamente por puerto ocupado, sin detener el existente.

### Versión compilada y preview

`npm run preview -- --port 5174 --strictPort` comprobado con una nueva ronda completa y grabación. Comando real: `node scripts/check-road44.mjs --record --base=http://127.0.0.1:5174/ --out=docs/evidencias/road44/final`. Resultado: **7.000puntos,60 segundos activos,45 escenas,24 poses, tres botones pulsados, pausa en partida/construcción/tránsito,0 errores JavaScript/HTTP**. El verificador restringe todas las solicitudes a localhost. Se comprobó también la disposición de resultados en las cuatro resoluciones.

### Producción bajo subruta

La batería E2E sirvió exclusivamente `dist/` bajo **`/mopzania/`**, en4173, para comprobar las rutas relativas. Incluyó tutorial, menú, dificultades, requisitos, combos, bonificaciones, misión incompleta, las cuatro victorias completas, audio, movimiento, pausa, pantalla completa,20reinicios y alternancia de obras. Las victorias de Puente, Aeropuerto y Carretera accionan los tres botones como un jugador; Agua conserva su construcción existente sin estos paneles. No se inyectó puntaje ni estado para obtener las victorias.

### Inspección visual y controles táctiles

Se revisaron la pintura maestra,45 escenas completas, poses críticas, avance de pavimentadora con asfalto detrás, retiro de maquinaria, residentes, contacto de los vehículos y oclusión de las señales. Durante la producción se corrigieron máquinas que reaparecían al inaugurar, avance incoherente de pavimentación, un residente duplicado, vehículos demasiado prominentes y señales tapadas por el minibús. La captura final de selección espera las cuatro imágenes cargadas y la pantalla efectiva, evitando una captura transitoria del menú.

Las tres misiones ilustradas se compararon en las mismas condiciones de partida. Se probaron arrastre y flechas táctiles, teclado, pausa, silencio y pantalla completa a 844×390 con eventos táctiles reales de Chrome/CDP. **No sustituye una prueba en un teléfono o pantalla táctil física.** La aprobación estética e institucional corresponde al usuario; tampoco se declara validada la diversión con niños.

## Rendimiento medido

Ronda de producción de Carretera, Chrome 158.0.8127.107, en esta máquina:

- Menú listo: **2.654ms**; entrada a Carretera: **2.679ms**.
- 60.000ms de juego activo;59.910ms de pared entre muestras de inicio/fin. Media **59,91FPS**, mediana **60,20FPS**, percentil10 **59,22FPS**.
- Máximo muestreado durante la partida: **484.137.804bytes /461,71MiB estimados de texturas RGBA**. Es una estimación de dimensiones de texturas; no mide el consumo total del proceso Chrome, memoria GPU ni el pico de todo el equipo.
- Dos vueltas completas a Puente/Aeropuerto/Carretera terminaron respectivamente con 61/61/66 objetos y 98/100/102 texturas en ambas visitas. Es estabilidad observada durante estas rondas, no una prueba exhaustiva de ausencia de fugas.
- Captura completa en preview, incluyendo construcción, tránsito y resultados: media60,02FPS, mediana60,19 y p10 59,82. El vídeo de evidencia está grabado a1280×720/25FPS por Playwright; esa frecuencia de grabación no es la frecuencia del juego.

Fuente de medición de producción: [road-real-round.json](../phases/evidence/phase-04/road-real-round.json). No se extrapolan estos resultados a otros equipos.

### Almacenamiento separado

| Categoría | Archivos | Bytes | GiB |
|---|---:|---:|---:|
| Árbol de trabajo, sin .git | 5.830 | 2.512.869.328 | 2.340 |
| Versionados presentes | 1.200 | 779.069.547 | 0.726 |
| Dependencias | 3.682 | 228.014.668 | 0.212 |
| Distribución publicada | 382 | 474.637.847 | 0.442 |
| Historial Git | 355 | 2.634.754.923 | 2.454 |

Medición: `python scripts/measure_workspace.py road44`. Bytes lógicos de archivos, sin enlaces simbólicos; las categorías se solapan y no deben sumarse. El árbol incluye dependencias, compilación y evidencias, pero excluye `.git`. «Versionados presentes» usa el índice actual de Git: los recursos nuevos aún sin agregar no cuentan allí. El historial Git no es una descarga del navegador. [storage.json](../evidencias/road44/storage.json) conserva la instantánea completa.

## Evidencia real conservada

- [Comparación Puente / Aeropuerto / Carretera](../evidencias/road44/comparacion.png): tres capturas de partidas reales con el mismo viewport1280×720; solo se redujeron uniformemente para colocarlas juntas y se añadieron rótulos externos.
- [Menú](../evidencias/road44/final/menu.png), [selector](../evidencias/road44/final/seleccion.png), [partida](../evidencias/road44/final/partida.png), [pausa](../evidencias/road44/final/pausa.png), [imán](../evidencias/road44/final/power-magnet.png) y [escudo](../evidencias/road44/final/power-shield.png).
- [Primera acción](../evidencias/road44/final/interaccion-1.png), [pavimentación](../evidencias/road44/final/interaccion-2.png), [tercera acción](../evidencias/road44/final/interaccion-3.png), [obra](../evidencias/road44/final/construccion-3.png), [minibús](../evidencias/road44/final/circulacion-bus-5.png), [vehículo familiar](../evidencias/road44/final/circulacion-car-5.png), [inauguración](../evidencias/road44/final/inauguracion.png) y [victoria con medalla](../evidencias/road44/final/victoria.png).
- [Partida completa con audio](../evidencias/road44/final/partida-completa.webm): **123,36segundos,17.463.230bytes**, sin cortes, aceleración ni fotogramas conceptuales. Captura continua de Playwright con audio contemporáneo del navegador; multiplexado FFmpeg mediante copia de streams, sin `-shortest`. Sincronía aproximada por reloj del proceso, no precisión de muestras de hardware.
- [Registro de la partida](../evidencias/road44/final/validation.json), [verificación del vídeo](../evidencias/road44/final/VIDEO_VALIDATION.json) y [procedencia de streams](../evidencias/road44/final/STREAM_PRESERVATION.json). Chrome decodificó tres posiciones del vídeo, incluido el último segundo con resultados, y 187.675 bytes de audio. Se conservaron esas tres capturas decodificadas.

Los duplicados de grabación, audio separado y capturas de trabajo sustituidas se retiraron después de validar el vídeo final. El registro de limpieza está en `docs/evidencias/road44/EVIDENCE_CLEANUP.json`. Se conservan las fuentes seleccionadas, calibraciones y contactos técnicos necesarios; no se incorporan capturas, vídeos, reportes regenerables, `dist/` ni dependencias a Git.

## Pendientes y límites

1. Aprobación personal e institucional del arte, fidelidad de marca y experiencia; piloto con niños de 8–14 años. La validación técnica no concede esas aprobaciones.
2. Audio especializado de motoniveladora, descarga, pavimentadora, rodillo y vehículos: se reutiliza la mezcla común existente; faltan muestras viales autorizadas si se requiere mayor especificidad.
3. Prueba física en el hardware/pantalla táctil del evento, altavoces y condiciones reales de exhibición; las mediciones anteriores corresponden al equipo actual.
4. Revisar si se exige una fuente nativa 1920×1080: el detalle nativo entregado es1671–1672×941, declarado y preservado. No se afirma que el reescalado añada detalle.
5. El tamaño del filme sin pérdida es133,75MB decimales y la estimación de texturas ronda462MiB durante juego. La carga por misión y su liberación están probadas; el tiempo y memoria del equipo final requieren comprobación allí. No se redujeron escenas, tiempos o calidad para maquillar estas cifras.

No quedan fallos funcionales reproducidos en los casos ejecutados después de la corrección del arnés. Eso no equivale a declarar ausencia universal de errores ni aprobación de fase5. Se detiene el desarrollo al entregar esta fase para revisión del usuario.
