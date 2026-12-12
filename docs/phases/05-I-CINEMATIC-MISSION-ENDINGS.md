# 05-I — Finales cinematográficos de misión

La calibración visual y el cruce peatonal descritos en este registro histórico fueron actualizados por [05-I.8 — Integración visual](05-I.8-CINEMATIC-VISUAL-INTEGRATION.md). Esa fase incorpora el camión canónico y las nuevas calibraciones sin reemplazar el núcleo de ceremonias de 05-I.

## Alcance y referencia

Trabajo sobre `1d846b0`, con árbol limpio al comenzar. Sin commits, push ni despliegue. Se ejecutaron y grabaron las cuatro partidas anteriores mediante entradas reales, antes de modificar el juego. Agua completó sus 60 escenas, 84 dibujos de Hormigón, 21 del niño y 12 de la comunidad. Entre el primer y último dibujo del héroe transcurrieron 7,168 s activos en la referencia y 7,159 s en la captura final, incluyendo las dependencias y excluyendo la pausa. Su reloj de poses contiene aproximadamente 5,3 s de dibujos; el niño introduce una espera real antes de continuar. Se conservaron su controlador, dibujos, llave, nivel de agua, medalla y ciclos de resultados.

Se revisaron las rutas exigidas del brief, vigentes en esta rama, y su integración con resultados, reconocimiento, progresión, pasaporte, celebración global, Living Worlds y audio. La diferencia inicial era concreta: Puente llegaba directamente a victoria; Carretera y Aeropuerto arrancaban sus operaciones al completar la pintura, antes de una participación de Hormigón.

## Implementación

- `MissionCeremonyDirector`: actores completos, ocho hitos ordenados e idempotentes, apertura confirmada por POST_RENDER, espera de la operación real, beneficio, salto, aplauso, reconocimiento y resultados vivos.
- `MissionCeremonyManifest`: textos, posiciones, escalas y fuentes canónicas. `CeremonialWorksite` integra el contrato existente `startInauguration / readyForVictory / presentResults` sin controlar puntajes ni progresión.
- `WholePoseActor.presentWaitingPose`: permite observar la obra con dibujos previamente presentados mientras una dependencia permanece cerrada. No reconoce un dibujo nuevo, repite eventos ni adelanta la línea narrativa.
- `VictoryPoseLoop`: reposo explícito de cuatro poses finales de orgullo y doce dibujos de comunidad. El ciclo empieza en la última pose, con continuidad de posición. Movimiento reducido conserva todos los hitos y modera el reposo; no acelera la victoria.
- Puente: el trabajador C verifica la conexión entre orillas con 180 poses de marcha, seis de giro y cuatro de reposo. Su versión del primer plano se oculta para evitar duplicarlo. Contacto en y=549, escala fija 0,30 y máscaras de la baranda y la grúa calibradas contra la pintura final. Llega de pie a la orilla opuesta.
- Carretera: los dos recorridos originales, sus 24 poses, ruedas, sombras, carriles y oclusiones. El gesto de apertura inicia el minibús y la llegada de ambos vehículos permite celebrar.
- Aeropuerto: las 104 vistas originales, rodaje, alineación, aceleración, rotación, despegue y ascenso. La salida completa del encuadre permite celebrar. Hormigón observa con poses corporales completas y permanece fuera de la pista.
- Resultados: composición panorámica existente, obra completa y botones originales. El equipo se sitúa sobre el suelo del primer plano; Hormigón y comunidad continúan animados. Agua conserva su distribución propia.
- Audio: apertura, celebración y reconocimiento tienen una única fuente de eventos. Las tres ceremonias nuevas usan un fundido de 180 ms entre construcción y victoria, con suma de ganancias constante, pausa y preferencias compartidas. Los resultados conservan la pista. Se retiró el confeti genérico del cierre ilustrado para mantener visibles las obras y los rostros.

`MissionFlow` sigue siendo la autoridad. `GameScene` exige tanto las tres acciones como `view.complete` antes de llamar a inauguración; exige operación y actores completos antes de VICTORY. Los resultados incompletos siguen la ruta original. No hay temporizadores que otorguen medallas, cambios de requisitos ni inyección de estados para ganar.

## Recursos y procedencia

| Contenido | Fuente canónica | Reutilización |
| --- | --- | --- |
| Observación | `public/data/animations.json`, atlas nativo 5 | 8 poses completas |
| Saludo de apertura | `src/menu/manifest.generated.json`, `menu42a1/hormigon-wave` | 16 poses completas |
| Salto y orgullo | Atlas nativo 8, `record-celebration` | 12 dibujos; últimos cuatro para reposo |
| Aplauso | Atlas nativo 5, `clap` | 12 dibujos completos |
| Comunidad | `water45/ceremony.json`, `community-0/1` | 12 dibujos sin elementos de agua |
| Cruce | `bridge42b/crew.generated.json` | marcha izquierda, giro y reposo de C |
| Transporte | `road44/traffic.json`, `airport43/flight.json` | atlas y calibraciones originales |
| Música, efectos y medallas | Catálogos 05-F y reconocimiento existente | rutas y licencias originales |

**Recursos raster nuevos: 0. Duplicados físicos nuevos: 0.** La hoja de inspección contiene 60 dibujos distintos del reparto compartido, referenciados desde cinco páginas existentes. Las poses del agua que contienen la llave se inspeccionaron y descartaron para estas tres misiones; no se recortaron ni trasladaron sus accesorios. No se redujeron resolución, fotogramas ni tiempos originales de vehículos, aeronave o construcción. No se retiraron fuentes artísticas, licencias, créditos o calibraciones. Los fallbacks históricos de `ResultMascot` se conservan porque mantienen referencias desde `BridgePlayer` y pruebas de compatibilidad.

Inventario SHA-256 y hoja completa: [revisión de recursos](../evidencias/05i/art/review.json), [60 dibujos](../evidencias/05i/art/contact.png). Son salidas locales ignoradas y regenerables con `node scripts/audit-ceremony05i-art.mjs`.

## Evidencias y reproducción

`scripts/check-airport43.mjs` reproduce rondas de 60 segundos con teclado y pulsa los tres botones. Incluye pausa de construcción/operación/ceremonia y pruebas de botones en resultados. `scripts/review-ceremonies05i.mjs` une la captura real del navegador con su audio contemporáneo mediante copia de streams y decodifica contactos en Chrome. No genera escenas ni recorta o acelera las partidas.

Las evidencias viven en `docs/evidencias/05i/{before,after}/{bridge,road,water,airport}/`: `validation.json`, `partida-completa.webm`, `VIDEO_REVIEW.json`, `revision-cinematica.png` y resultados. Las cuatro capturas finales y Agua inicial usan una cuadrícula acumulativa CDP a 25 FPS y tiempos de dibujo del navegador. Esa frecuencia describe la evidencia, no el renderizado del juego. Los otros tres vídeos iniciales usan Playwright y su alineación con las etiquetas es aproximada; no se presentan como sincronización exacta. El audio conserva su latencia de codificación.

Se verificaron los ocho SHA-256 de los vídeos conservados antes de retirar 224 PNG/WebM intermedios redundantes (897.755.914 bytes). Permanecen los vídeos completos con audio, contactos, fotogramas de fases, resultados móviles, inventario y diagnósticos. `retention.json` registra la limpieza. El revisor puede regenerar contactos desde los vídeos conservados; una nueva captura regenera los streams de origen. Todas estas salidas están ignoradas por Git.

Ejemplo reproducible, con preview en el puerto 5176 y desarrollo en el 5175. El segundo sirve las evidencias locales al decodificador de vídeo; las partidas finales se capturan desde preview:

```powershell
node scripts/check-airport43.mjs --mission=MISSION_BRIDGE --record --base=http://127.0.0.1:5176/ --out=docs/evidencias/05i/after/bridge
node scripts/review-ceremonies05i.mjs --stage=after
node scripts/summarize-ceremonies05i.mjs
```

## Verificación técnica

- `npm ci`: aprobado; 0 vulnerabilidades reportadas.
- `npm run typecheck`: aprobado.
- `npm test` / `npm run test:unit`: 211 casos aprobados en 41 archivos.
- `npm run build`: aprobado, con verificaciones de los cuatro catálogos de audio. Permanece el aviso informativo de Vite por tamaño de los chunks. La omisión opcional histórica de `wind` no afecta las nueve grabaciones ambientales instaladas.
- Navegador de producción bajo `/mopzania/`: cobertura aprobada de los 143 casos actuales, en ejecuciones compuestas, sin casos pendientes. La prueba larga de ocho victorias pasó por separado; la corrida de los otros 142 terminó con 113 aprobados y 29 fallos. Tras las correcciones documentadas, la repetición dio 28 aprobados y un fallo de lectura del aviso transitorio; la última repetición de ese caso pasó. No se presenta como una única corrida completa sin fallos. [Resumen verificable y hashes del código/distribución](../evidencias/05i/QA_SUMMARY.json), [corrida principal](../evidencias/05i/e2e-main.json), [repetición](../evidencias/05i/e2e-recheck.json), [última ronda](../evidencias/05i/e2e-landscape.json).
- Desarrollo y preview: cuatro partidas grabadas, tres acciones reales por obra, fotogramas completos, pausas y resultados operativos; sin errores de consola en las capturas.
- Ocho victorias alternadas con teclado/táctil: aprobado antes del ajuste final de reposo y apoyo de personajes; medallas, celebración global, objetos y texturas estables. Resultado compacto: [ocho victorias](../evidencias/05i/eight-wins.json).

Las pruebas nuevas comprueban barreras de render, orden e idempotencia, ciclos sin repetición de hitos, pausa, giro del dispositivo, evento de pérdida de foco, movimiento reducido, reinicio, las 190 poses del cruce, 24 del tráfico y 104 del vuelo. Las regresiones existentes cubren partidas incompletas, recursos corruptos, decodificación lenta, audio, controles, pasaporte y progresión.

## Reparaciones de validaciones anteriores

Se registraron fallos antes de implementar. No se borraron aserciones:

- Preservación: tres excepciones de contenido exacto del commit aceptado `8f6664a` para Menu.ts, MenuWorld.ts y audio.json. Los hashes históricos permanecen intactos y se siguen rechazando hashes desconocidos.
- Hashes de más de mil medios: se amplió a 30 segundos el límite de esa prueba, conservando cada comparación de bytes.
- Living Worlds: se comprueba el módulo absoluto de la coordenada para que `-0` y `+0` expresen correctamente la misma cuadrícula de dos píxeles.
- Instalador 05-F-r2: verificación idempotente y normalización LF/CRLF; ya no exige adyacencia entre imports independientes. Se siguen verificando los 32 audios instalados y sus hashes.
- Selección: `.works-art > img` identifica las cuatro ilustraciones, sin incluir las imágenes de las medallas anidadas.
- Interfaz: la expectativa de versión se actualizó a `05-F-r5`, ya instalada en el código de partida. El aviso vertical se comprueba entrando a la partida, dado que el menú actual admite orientación vertical.
- Geometría: el menú vertical reserva una franja 16:9 al lienzo y sitúa la interfaz debajo; no ocupa el mismo rectángulo que una partida horizontal. En pantallas de hasta 340 px de alto, el selector aceptado 05-F-r6 desplaza internamente sus tarjetas; la prueba acciona la rueda y conserva las comprobaciones de límites y áreas pulsables.
- Guardián: la repetición de la celebración se comprueba después de seleccionar su pestaña. Pausa: se exigen los siete botones actuales y el degradado azul común de los menús, que reemplazó el panel bitmap anterior. El inspector de profesionales filtra los actores visibles y sigue exigiendo unicidad, apoyo y todos sus dibujos.
- Recursos obligatorios: la recuperación de errores se comprueba contra `object-catalog.json`, en lugar de exigir un WAV sintético histórico opcional que ya no se carga.
- Tiempo cinematográfico: los casos antiguos disponen de hasta 65 s después de la ronda para construir y completar la nueva operación y celebración. No se acelera el juego ni se eliminan aserciones de resultado, puntuación, historia o construcción.
- La comprobación del aviso de victoria se realiza una vez al entrar en esa fase. Repetirla en cada iteración permitía leer `VICTORY` y consultar el DOM cuando ya se había retirado el aviso para mostrar `RESULTS`. Se mantienen la observación obligatoria de ambas fases, el texto, el encuadre y las verificaciones posteriores de resultados.

El QA detectó además una integración propia: el showcase usa los mismos mundos que la partida y necesitaba cargar también sus actores de ceremonia. Se corrigió la condición de `MissionLoader`; la carga selectiva sigue omitiendo sonidos de partida en ese modo.

La prueba existente del mezclador identificó una lectura obsoleta de ganancia en pausa. Una sonda real confirmó que Chrome no recalcula el `GainNode` sin fuente conectada: la preferencia pasaba a 0,4, el getter seguía en 0,6 y al reanudar aplicaba correctamente 0,4. `SharedMixer.applyLevel` ahora actualiza también el valor intrínseco de `AudioParam`, además de la configuración Phaser. La prueba conserva su exigencia inmediata de 0,4 en pausa y reanudación; no se ocultó el problema modificando el diagnóstico. Sonda: `audio-probe.json`, ignorada.

## Rendimiento, almacenamiento y aceptación

Las mediciones de FPS son observaciones comparables con el mismo Chrome, tamaño lógico 1920×1080, semilla 42, conductor por controles reales y grabación habilitada. Desarrollo y preview, el método de grabación y la carga de otros navegadores difieren. No constituyen un benchmark causal aislado. El cálculo RGBA estima bytes de texturas y no mide VRAM física. Datos completos: [COMPARISON.json](../evidencias/05i/COMPARISON.json).

| Misión | FPS mediana antes → después | P10 después | Texturas RGBA antes = después | Objetos antes → después | Dibujos de operación completos |
| --- | --- | --- | --- | --- | --- |
| Puente | 60,02 → 60,18 | 59,34 | 452.872.848 B | 77 → 82 | 190: marcha, giro y reposo |
| Carretera | 60,13 → 60,09 | 58,61 | 513.497.936 B | 79 → 82 | 12 minibús + 12 familiar |
| Aeropuerto | 60,15 → 60,15 | 59,13 | 523.983.696 B | 74 → 77 | 104 del vuelo original |
| Agua | 60,19 → 60,15 | 59,22 | 565.922.560 B | 80 → 80 | 84 Hormigón + 21 niño + 12 comunidad |

El heap de resultados observado pasó de 139,0 a 135,5 MB en Puente; 176,7 a 162,5 MB en Carretera; 171,6 a 164,6 MB en Aeropuerto; 228,4 a 212,2 MB en Agua. El recolector y la grabación influyen en estos valores: no se atribuye esa diferencia a una optimización de memoria. La prueba de ocho victorias alternadas comprueba estabilidad de objetos y texturas; no equivale a un perfil prolongado de VRAM o memoria nativa.

Medición separada con `python scripts/measure_workspace.py controls51 --out=docs/evidencias/05i` tras limpiar los intermedios y compilar. Son bytes lógicos; las categorías se solapan. El árbol incluye evidencias de otras fases ya presentes y archivos nuevos aún sin versionar. El índice conserva su estado: «versionados presentes» no incluye los archivos nuevos sin añadir.

| Ámbito | Bytes | MiB |
| --- | ---: | ---: |
| Árbol de trabajo, excluyendo `.git` | 3.630.452.893 | 3.462,27 |
| Archivos versionados presentes | 1.527.138.010 | 1.456,39 |
| Dependencias | 229.681.838 | 219,04 |
| Distribución publicada regenerable | 725.096.487 | 691,51 |
| Historial Git | 3.383.197.520 | 3.226,47 |

El historial no es descarga del navegador. El tamaño de `dist` es la distribución completa de las cuatro misiones, no los bytes de una sesión ni una transferencia comprimida. No se retiraron recursos canónicos para reducir estas cifras.

| Misión | Antes | Después y evidencia local |
| --- | --- | --- |
| Puente | Obra completa y reconocimiento, sin demostración de conexión entre orillas. | Apertura de Hormigón, peatón que llega de pie al otro extremo, comunidad, salto y aplauso. [Contacto](../evidencias/05i/after/bridge/revision-cinematica.png), [vídeo](../evidencias/05i/after/bridge/partida-completa.webm). |
| Carretera | Circulación vinculada al final de la pintura; protagonista sin ceremonia equivalente a Agua. | Saludo abre el recorrido; ambas llegadas habilitan beneficio y celebración. [Contacto](../evidencias/05i/after/road/revision-cinematica.png), [vídeo](../evidencias/05i/after/road/partida-completa.webm). |
| Aeropuerto | Vuelo al completar la pintura, con poca participación del protagonista. | Preparación, despedida, observación del vuelo completo, reacción comunitaria y resultados vivos. [Contacto](../evidencias/05i/after/airport/revision-cinematica.png), [vídeo](../evidencias/05i/after/airport/partida-completa.webm). |
| Agua | Ceremonia completa de referencia. | Conserva llave, gotas, niño, cuidado del agua, salto, comunidad y reconocimiento. [Contacto](../evidencias/05i/after/water/revision-cinematica.png), [vídeo](../evidencias/05i/after/water/partida-completa.webm). |

Los contactos y vídeos previos se conservan en las mismas rutas bajo `before/`. El puente continúa usando sus 45 escenas completas y las tres acciones; Carretera y Aeropuerto conservan 45 escenas y Agua 60. Los tres finales nuevos presentan 60 poses de Hormigón y 12 comunitarias. Su reloj de poses recorre aproximadamente 6,5 s de dibujos, además de esperar la operación real. Agua conserva sus 84 dibujos del héroe y aproximadamente 5,3 s de poses, más dependencias del niño y del agua. Esas duraciones excluyen las barreras: no son la duración total del final. Ninguna operación se acortó para igualar tiempos.

La revisión visual inspeccionó las poses completas, capturas reales y contactos decodificados. La herramienta de vídeo confirmó la presencia de audio, pero este entorno no permite percibir su contenido: se pueden verificar señal, picos, mezcla, eventos, pausa y ausencia de duplicación; la escucha estética permanece sin certificar. No se presenta esa limitación como una escucha aprobada.

## Matriz de aceptación

Evaluación del implementador con la misma escala para las cuatro misiones; no sustituye la aceptación del usuario. 9 significa que el criterio está demostrado con las evidencias citadas y conserva margen de pulido; 10 identifica la acción específica de referencia conservada. Los números artísticos proceden de inspección visual, no de la mera presencia de sprites. `8 P` en audio es una valoración provisional de su verificación técnica: la calidad perceptiva queda pendiente de escucha y no se declara aprobada integralmente.

| Criterio | Puente | Carretera | Aeropuerto | Agua | Justificación comprobable |
| --- | ---: | ---: | ---: | ---: | --- |
| 1. Calidad artística | 9 | 9 | 9 | 9 | Atlas originales inspeccionados, cuerpos completos, escala fija, apoyos y sombras; contactos finales de cada misión. |
| 2. Fluidez | 9 | 9 | 9 | 9 | Vídeos reales, todas las poses confirmadas por dibujo, mediana cercana a 60 FPS; sin deformar sprites. |
| 3. Participación de Hormigón | 9 | 9 | 9 | 10 | Preparación, saludo, observación, salto, aplauso y orgullo; Agua conserva interacción directa con la llave. |
| 4. Claridad narrativa | 9 | 9 | 9 | 10 | Ocho hitos en orden y tres operaciones temáticas visibles; Agua añade consumo y cuidado explícitos. |
| 5. Inauguración | 9 | 9 | 9 | 10 | Saludo dibujado habilita paso, recorrido o vuelo; Agua conserva apertura corporal de la llave. |
| 6. Funcionamiento | 9 | 10 | 10 | 10 | Cruce de extremo a extremo; dos vehículos originales; 104 vistas del vuelo; agua y niño completos. |
| 7. Beneficio ciudadano | 9 | 9 | 9 | 10 | Orillas conectadas, llegadas junto a escuela y servicios, pasajeros y vuelo; Agua muestra además uso y cuidado. |
| 8. Comunidad | 9 | 9 | 9 | 9 | Reacción posterior al beneficio y doce dibujos completos; profesionales reaccionan con desfase. |
| 9. Celebración | 9 | 9 | 9 | 9 | Salto corporal, aplauso y comunidad coordinados después de completar la operación. |
| 10. Audio | 8 P | 8 P | 8 P | 8 P | Catálogos y hashes, eventos únicos, señal sin clipping observado, preferencias, pausa y mezcla; falta escucha perceptiva. |
| 11. Reconocimiento | 9 | 9 | 9 | 9 | Medalla temática, estampado único, progreso y pasaporte; evidencia de ocho victorias y pruebas de colección global. |
| 12. Resultados vivos | 9 | 9 | 9 | 9 | Poses finales explícitas varían después del resultado sin repetir hitos; obra y tres botones visibles. |
| 13. Coherencia | 9 | 9 | 9 | 9 | Tipografía y resultados compartidos; ilustraciones, mensajes y demostraciones propios. Ningún accesorio de agua trasladado. |
| 14. Rendimiento | 9 | 9 | 9 | 9 | Tabla de FPS, cero incremento RGBA y reutilización de texturas; sin afirmar equivalencia con hardware móvil físico. |
| 15. Estabilidad | 9 | 9 | 9 | 9 | Victorias reales, construcción completa, pausas, reinicio, resultados incompletos y progresión; resultado E2E consolidado arriba. |
| 16. Accesibilidad | 9 | 9 | 9 | 9 | Teclado/táctil, orientación, pantallas bajas, foco, silencio y movimiento reducido conservando hitos. |

La revisión de audio es el pendiente de aceptación audiovisual. No se promedia para ocultarlo. La cobertura funcional ejecutada queda aprobada; cualquier fallo nuevo de progresión, construcción o representación invalida esta matriz. La fase no se declara aceptada integralmente hasta completar la escucha perceptiva.

## Archivos modificados

| Grupo | Archivos |
| --- | --- |
| Núcleo nuevo | `src/ceremony/MissionCeremonyModel.ts`, `MissionCeremonyManifest.ts`, `MissionCeremonyDirector.ts`, `CeremonialWorksite.ts` |
| Puente nuevo | `src/bridge42b/BridgeCrossing.ts`, `InauguratedBridgeWorld.ts` |
| Integración | `src/scenes/GameScene.ts`, `src/scenes/MissionLoader.ts`, `src/world/MissionWorld.ts`, `MissionWorldFactory.ts`, `AirportWorld.ts`, `src/road44/IllustratedRoadWorld.ts`, `RoadTraffic.ts`, `src/airport43/AircraftFlight.ts`, `src/bridge42b/CinemaBridgeWorld.ts`, `src/animation/WholePoseActor.ts`, `src/systems/AudioSystem.ts`, `src/audio/SharedMixer.ts` |
| Autoría y verificación | `scripts/audit-ceremony05i-art.mjs`, `review-ceremonies05i.mjs`, `summarize-ceremonies05i.mjs`, `check-airport43.mjs`, `measure_workspace.py`, `install-05f-r2.mjs` |
| Pruebas nuevas | `tests/ceremony05i.spec.ts`, `tests/unit/ceremony05i.test.ts`, `ceremony-audio05i.test.ts` |
| Regresión actualizada | `tests/animation52.spec.ts`, `arcade-menus.spec.ts`, `art.spec.ts`, `bridge42b.spec.ts`, `crew42b1.spec.ts`, `grand-victory03.spec.ts`, `landscape-polish.spec.ts`, `menu42a.spec.ts`, `mobile-ux.spec.ts`, `pause42b1.spec.ts`, `phase1.spec.ts`, `phase2.spec.ts`, `phase4-regression.spec.ts`, `phase4.spec.ts`, `tests/helpers/preservation.ts`, `tests/unit/input51.test.ts`, `living-world-h2.test.ts`, `passport02-preservation.test.ts` |
| Documentación | Este documento y `docs/phases/CHANGELOG.md` |

Los nombres abreviados de cada fila pertenecen al mismo directorio que el primer nombre completo que los precede. No se modificaron recursos bajo `public/` o `art-source/`, manifiestos canónicos, licencias ni archivos de reglas. No se hicieron commits, push, merge o despliegues.
