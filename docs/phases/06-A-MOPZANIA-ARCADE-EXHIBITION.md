# 06-A — MOPzania Arcade y modo exhibición

## Alcance

Implementación incremental sobre `cb861f1`, con árbol limpio al comenzar. Se revisaron AGENTS.md, menú, selección, cargador, GameScene, puntuación, reloj, generación, power-ups, HUD, pausa, progresión, Grand Victory, mundos y ceremonias vigentes. No se hicieron commits, push ni despliegues.

**MODO MOPZANIA — El gran desafío de las obras públicas** reutiliza el motor y los cuatro mundos. El acceso nuevo conserva Jugar, Cómo jugar, Elegir obra, medallas y ajustes. No exige registro ni conexión con un servicio de ranking.

## Sesión y autoridad

`ArcadeSession` es la autoridad de la partida continua. Vive en el registro de Phaser, identificada por UUID; no se expone como un controlador mutable global. Conserva configuración, semilla, etapa, vidas, capturas únicas, errores, puntuación por etapa, total, obras inauguradas, combo, tiempo activo y motivo de finalización.

El contrato `GameLaunch` amplía el cargador de forma retrocompatible: las llamadas tradicionales conservan su forma; el contexto arcade lleva `mode.kind='mopzania'`, `runId` y `stage`. El cargador valida ese contexto y obtiene la misión de la sesión, ignorando una misión distinta solicitada en paralelo. El desafío siempre empieza en Puente, independientemente de la obra anterior. La semilla de competición no se sustituye con el parámetro de prueba `seed` de la URL.

Estados: `loading → collecting → building → transition`, repetidos por obra, y final `won`, `lost` o `cancelled`. Solo `GameScene.nextArcadeStage` solicita el avance; `ArcadeSession.advance` lo acepta una vez desde `transition`. Una obra se incorpora al total después de completar el flujo institucional, la construcción y su inauguración. Las comprobaciones de estado, misión e índice impiden dobles transiciones o doble puntuación.

La puntuación del HUD suma etapas consolidadas y la etapa actual. Al consolidar esta última se deja de sumar por separado. Se reutiliza ScoreSystem, incluidos combos, bonificaciones, multiplicadores y penalizaciones; cada etapa y el total permanecen no negativos. El tiempo del ranking cuenta únicamente recolección activa, excluyendo pausa, carga, construcción y celebraciones.

## Vidas y prioridades de captura

Cada etapa empieza con tres vidas. La clasificación procede de `ObjectCatalog.category`, en el mismo punto en que GameScene confirma una intersección real con el canasto. Los identificadores de captura son únicos por etapa y se comprueban antes de puntuar. Solo `distractor` descuenta una vida. Objetos evitados, requisitos, estrellas y power-ups no la descuentan.

La tercera captura incorrecta aplica la penalización legítima de ese objeto, fija cero vidas y detiene inmediatamente el lote de colisiones. No se procesan objetos posteriores del mismo fotograma. Se desactivan captura y generación, se liberan los objetos de la piscina y se congelan resultado y reloj. Hormigón reacciona; aproximadamente 1,1 segundos después se presenta el Game Over.

La finalización anticipada por requisitos se consolida después de revisar todo el lote de colisiones. Por ello, un tercer objeto malo del mismo fotograma tiene prioridad sobre requisitos que todavía no se habían consolidado. Una derrota no prepara construcción ni entrega reconocimientos de obra terminada.

Motivos visibles:

- Tres objetos incorrectos: **¡Te quedaste sin vidas!**
- Tiempo máximo con requisitos pendientes: **¡Se acabó el tiempo!**
- Cuatro inauguraciones completadas: gran victoria.
- Abandono, inactividad o error de carga: cancelación sin entrada de ranking.

## Etapas, equilibrio y power-ups

El orden y las reglas están centralizados en `ArcadeConfig.ts`. Cada obra dispone de hasta 45 segundos; reunir los doce requisitos cierra antes la recolección. Las cinemáticas conservan sus duraciones y fotogramas.

| Etapa | Obra | Caída inicial → final, px/s | Intervalo inicial → final, ms | Presión de distractores configurada |
| --- | --- | ---: | ---: | ---: |
| 1 | Puente | 235 → 310 | 1000 → 860 | 0,16 |
| 2 | Carretera | 260 → 345 | 950 → 800 | 0,22 |
| 3 | Agua Potable Rural | 285 → 380 | 900 → 740 | 0,28 |
| 4 | Aeropuerto | 310 → 415 | 850 → 680 | 0,34 |

El plan ilustrado tradicional fue diseñado para 60 segundos y tenía pocas recuperaciones para este plazo. El plan arcade garantiza dos oportunidades de requisitos de cada tres llegadas, rota las cuatro categorías y deja recuperaciones hasta el final. El tercer espacio combina distractores y estrellas; la probabilidad de distractor de ese espacio es `presión × 2,8`, de modo que la proporción global aproximada aumenta de 15% a 32%. No se inyectan requisitos ni se sustituyen capturas.

El desplazamiento entre oportunidades usa los siete carriles originales. El salto de carriles se limita también por velocidad horizontal e intervalo disponible, con margen del 40%; las etapas iniciales cambian como máximo un carril. Las pruebas recorren 50 semillas por etapa y comprueban al menos seis oportunidades por categoría, tiempos válidos, identidades únicas y un recorrido útil alcanzable. Las partidas de aceptación comprueban la práctica de ese equilibrio.

La competición usa semilla base 27112026, derivada por índice de etapa, y firma completa de reglas y configuración `06A.1`. Los participantes comparados comparten las mismas condiciones. La configuración de organizador no modifica estas dificultades.

Se mantienen imán, tiempo lento y puntos dobles. El escudo está excluido tanto del generador como de `PowerUpSystem.activate` en este contexto. No hay recuperación de vidas ni eliminación de errores mediante poderes. Sus oportunidades aparecen aproximadamente al 28% y 60% de la duración de etapa; los eventos especiales se adaptan al 50% y a los últimos cinco sextos. Las configuraciones tradicionales de 60 segundos y cuatro poderes conservan sus valores y comportamiento.

## Construcción y presentación

Después de reunir requisitos se conserva la secuencia de revisión, inscripción, adjudicación, tres acciones de construcción, obra completa, inauguración y celebración. No hay clics automáticos añadidos por este modo. Se conserva el avance asistido de 12 segundos ya existente en InteractiveConstruction; las pruebas de victoria pulsan expresamente los tres botones de cada obra.

| Obra | Construcción completa | Operación conservada |
| --- | ---: | --- |
| Puente | 45 escenas | Camión tolva canónico, 64 poses presentadas y salida completa |
| Carretera | 45 escenas | 12 vistas del minibús y 12 del coche, con calibración 05-I.8 |
| Agua | 60 escenas | 84 dibujos de Hormigón, 21 del niño y 12 de comunidad |
| Aeropuerto | 45 escenas | 104 vistas de la aeronave hasta abandonar el encuadre |

Solo después de `readyForVictory` y VICTORY se consolida la etapa. Se muestra un avance de aproximadamente tres segundos y se carga automáticamente la siguiente obra. Las vidas vuelven a tres; los puntos permanecen. No se regresa al selector.

`ArcadeHUD` amplía BridgeHUD: nombre del modo, obra y etapa, total, puntos de etapa, récord, tiempo, requisitos y combo. Los tres cascos numerados indican vidas disponibles; una pérdida añade desaturación y una marca de cruz, no solo un cambio de color. Se reutilizan reacción de impacto, sonido y Game Feel. La última vida muestra un aviso no bloqueante. La interfaz conserva sus tamaños táctiles y variantes de movimiento reducido.

Game Over muestra puntaje, obras completadas, etapa alcanzada, mejor combo, tiempo activo, motivo y posición, junto con reintento e inicio. El reintento crea otro UUID, cero puntos y tres vidas en Puente.

La gran victoria reutiliza GrandVictory y su atlas corporal completo. Su modelo se deriva de las obras de esta sesión, sin leer el pasaporte para decidir si ganó. `claimGrandVictory` permite una sola apertura por partida. Se muestran las cuatro obras y medallas, Hormigón, reconocimiento Maestro de las Obras de Chile, puntos, combo y ranking, con la música de victoria existente.

La revisión de la primera partida completa detectó dos problemas de presentación y los corrigió: las medallas arcade se muestran como ganadas por el desafío, mediante un parámetro explícito de representación; los fondos de medallas de GrandVictory usan URL absoluta respecto de index.html, evitando que la base relativa se resuelva contra el archivo CSS compilado. No se creó ni escribió progreso tradicional para resolverlos.

## Ranking local y separación de datos

El ranking conserva diez entradas, ordenadas por obras completadas descendente, puntos descendente y menor tiempo activo como desempate. Un empate exacto usa el identificador para mantener orden estable. Se valida versión de competición, identificadores, cantidades, límites numéricos, alias y duplicados al leer. Solo se comparan entradas con la firma de configuración equivalente.

Las claves son `mopzania.arcade.v1` y `mopzania.arcade.qa.v1` para pruebas. No se usan las claves de progreso, récord o pasaporte tradicionales. Una entrada se deduplica por UUID; cambiar alias actualiza esa entrada. El alias es opcional, tiene un valor automático y se limita a diez caracteres, normalizados y filtrados; se representa con `textContent`. No se solicita identidad personal.

El adaptador mantiene resultados en memoria si el almacenamiento está bloqueado, lleno o corrupto e informa que son temporales. El borrado se ofrece únicamente en ajustes del organizador y exige confirmación explícita. El ranking se presenta como local, sin protección contra manipulación; no es una competición en línea.

Las preferencias de audio, movimiento y controles del desafío tienen un ámbito temporal. Los cambios durante el modo no sobrescriben la configuración tradicional. Al volver a ese modo se restaura su selección y preferencias. MissionLoader tampoco modifica `MissionSystem.lastPlayed` al cargar etapas arcade ni demostraciones. Las pruebas comparan las claves tradicionales antes y después de completar el desafío.

## Exhibición y atracción

El organizador accede desde Ajustes del menú o desde Exhibición en la presentación. Puede activar el stand, configurar volúmenes, controles, movimiento reducido, ranking visible, atracción y tiempos. No se añade autenticación. La configuración persistente usa `mopzania.exhibition.v1`; si no se puede guardar, permanece durante la sesión.

| Tiempo | Predeterminado | Límites del ajuste |
| --- | ---: | ---: |
| Menú antes de atracción | 30 s | 10..300 s |
| Resultados antes de volver | 20 s | 10..120 s |
| Partida sin interacción | 90 s | 15..300 s |

El contador de abandono solo recibe tiempo interactivo de recolección. No suma pausas, pérdida de foco, página oculta, orientación bloqueada, diálogos, cargas, construcción, cinemáticas ni transiciones. Muestra advertencia antes de cancelar y cualquier acción la retira. Una cancelación no se registra en el ranking. La siguiente persona obtiene una sesión nueva.

La atracción comienza con el menú animado, las cuatro obras, mensajes y ranking. Después reproduce en bucle las construcciones e inauguraciones reales mediante MissionLoader y Showcase: los mismos mundos, escenas completas, actores, máscaras y audio. No reproduce vídeos duplicados ni crea MissionFlow, capturas, puntuación o premios. Las medallas mostradas son una vista de las recompensas disponibles, no una concesión.

Una acción permite salir tanto durante la reproducción como durante una carga. Los listeners se retiran al cambiar de escena. Un error de demostración permite volver y retorna al inicio automáticamente. Las combinaciones de navegador y teclas de función conservan su comportamiento; la aplicación no impide salir. Pantalla completa se solicita exclusivamente mediante un botón o acción del navegador del usuario.

La prueba de atracción espera las 45 escenas y las 64 poses del camión, retrasa la carga de la siguiente obra y sale mediante Espacio. Comprueba que la respuesta tardía no reabre la demostración y que no existe sesión ni entrada de ranking. [Diagnóstico](../evidencias/06a/attract-cinema.json), [captura real](../evidencias/06a/attract-cinema.png).

## Recursos y archivos

No hay dependencias, ilustraciones, atlas, vídeos de producto ni archivos raster nuevos. Se reutilizan paisajes, fuentes, dibujos completos, medallas y audio canónicos. Las placas y cascos del HUD son geometría de interfaz declarada en una sola fuente; no sustituyen personajes o vehículos. No se modificaron public/ ni art-source/, ni licencias, atribuciones o resolución de los recursos.

[RESOURCE_AUDIT.json](../evidencias/06a/RESOURCE_AUDIT.json) registra la comprobación contra Git, los hashes SHA-256 de doce manifiestos/créditos reutilizados y la referencia al inventario canónico de 05-I.8. No se duplican recursos para la demostración ni para el desafío.

No se retiraron recursos de las modalidades existentes: siguen siendo usados por cargadores y manifiestos. Las capturas, grabaciones y reportes son locales, ignorados y regenerables. Los ensayos interrumpidos y salidas sustituidas de esta fase se retiran al cerrar la validación; no se crean respaldos, ZIP ni copias de los atlas.

Archivos de producto nuevos: `src/mopzania/ArcadeConfig.ts`, `ArcadeSession.ts`, `ArcadeLeaderboard.ts`, `ArcadeHUD.ts`, `Exhibition.ts`, `OrganizerSettings.ts`, `AttractCinema.ts`, `arcade.css` y `src/scenes/Mopzania.ts`.

Integración: `src/main.ts`, `scenes/Menu.ts`, `menu/MenuInterface.ts`, `scenes/MissionLoader.ts`, `scenes/GameScene.ts`, `scenes/Showcase.ts`, `scenes/Error.ts`, `gameplay/SpawnSystem.ts`, `PowerUpSystem.ts`, `RoundEventSystem.ts`, `input/InputManager.ts`, `settings.ts`, `passport/ArcadePassport.ts` y `grand-victory/GrandVictoryView.ts`.

Verificación: `tests/arcade06a.spec.ts`, `arcade06a-display.spec.ts`, `tests/unit/arcade06a.test.ts`, `exhibition06a.test.ts`; scripts `check-arcade06a.mjs`, `check-arcade06a-environments.mjs`, `review-arcade06a.mjs`, `summarize-arcade06a.mjs`; este informe y CHANGELOG.md. `tests/arcade04.spec.ts` lee el texto transitorio sin esperar que reaparezca después de terminar la ronda y exige tres acciones de construcción. Conserva sus comprobaciones de combo, aviso final, limpieza y victoria. `tests/menu42a.spec.ts` amplía la navegación con flechas para comprobar el nuevo botón antes de Cómo jugar, conservando las aserciones tradicionales. `tests/helpers/preservation.ts` incorpora únicamente el hash exacto autorizado del nuevo acceso de Menu.ts (`c364d1e1…3512a`), conservando hashes históricos y el rechazo de modificaciones desconocidas. La autorización es el nuevo brief de 06-A; no se relajaron las protecciones de arte o reglas.

## Validación y reproducción

- `npm ci`: aprobado, 39 paquetes y cero vulnerabilidades reportadas.
- `npm run typecheck`: aprobado.
- `npm test` y `npm run test:unit`: 240 casos aprobados en 44 archivos.
- `npm run build`: aprobado, con verificación de los cuatro catálogos de audio. Permanece el aviso informativo de Vite por tamaño de chunks y la omisión opcional histórica de wind.
- Pruebas dirigidas: cinco casos funcionales, ocho de pantalla/orientación/carga y uno de atracción cinematográfica aprobados. [Funcionales](../evidencias/06a/e2e-core.json), [pantallas](../evidencias/06a/e2e-display.json), [atracción](../evidencias/06a/e2e-attract.json).
- La suite completa ejecutó 163 casos sobre producción bajo `/mopzania/`, con dos workers: 157 aprobados y seis fallos. [Informe íntegro compacto](../evidencias/06a/e2e-main.json). Dos casos necesitaban el mantenimiento de pruebas descrito arriba; dos finalizaron con el navegador cerrado; los dos conductores arcade agotaron el tiempo. [Observaciones originales de las capturas](../evidencias/06a/parallel-acceptance-observations.json). No se atribuye una causa al cierre o al bloqueo del render sin evidencia suficiente. La repetición usa un worker, como la configuración habitual del repositorio. Los ensayos interrumpidos no se cuentan como aprobación.
- `npm run test:e2e -- --last-failed --workers=1`: **seis aprobados**, incluidos los dos recorridos arcade completos. [Repetición](../evidencias/06a/e2e-recheck.json). La cobertura compuesta es **163 casos verificados, ninguno pendiente**; no se presenta como una única corrida íntegramente verde.
- Aprobadas las ocho victorias tradicionales alternadas entre teclado y táctil, con tres botones por obra, medallas, ceremonias y caché estable.
- Aprobados cinco visitantes consecutivos: UUID nuevos, tres derrotas físicas por partida, ranking único y retorno automático. Las texturas permanecieron en 103 y los 19 listeners de documento conservaron exactamente sus tipos y cantidades. El heap tras GC explícito pasó de 10.340.696 a 11.182.252 B: +841.556 B. [Ensayo continuo](../evidencias/06a/endurance.json).
- Desarrollo `5175` con teclado y preview `5176` con contactos táctiles: aprobados inicio en Puente, tres vidas, movimiento físico, pausa congelada, abandono sin ranking y retorno al menú tradicional. El tiempo desde Comenzar hasta recolección fue 7.435 y 7.866 ms, incluyendo presentación y cuenta atrás. [Resultados](../evidencias/06a/environments.json).

Las dos aceptaciones finales utilizan la misma compilación fija, controles reales y doce botones por partida. Teclado usa exhibición, umbral de abandono de 15 segundos y movimiento reducido; ninguna construcción o inauguración provocó cancelación. Táctil usa movimiento normal y reproduce los cinco capítulos de Grand Victory, con las doce poses finales de Hormigón. Ambas comprueban todas las escenas y dibujos de la tabla de construcción, la suma exacta de puntos y las claves tradicionales intactas. No hubo errores de página/HTTP ni eventos de pérdida/restauración de contexto, foco o visibilidad en estas dos capturas.

| Aceptación | Puntos | Recolección activa | Recorrido registrado | FPS internos: mediana / p10 |
| --- | ---: | ---: | ---: | ---: |
| Teclado, exhibición y movimiento reducido | 12.900 | 115,54 s | 297,05 s | 119,41 / 93,43 |
| Táctil y movimiento normal | 12.000 | 105,70 s | 298,42 s | 127,82 / 112,69 |

El promedio de estos dos recorridos guiados completos es 297,73 s; no es una estimación estadística de visitantes nuevos. El tiempo activo promedio es 110,62 s. Los FPS son los informados por Phaser durante recolección en Chrome headless; no representan la frecuencia de una pantalla física. El vídeo de evidencia tiene 25 FPS, de forma independiente.

Grabaciones canónicas con audio: [teclado, 296,96 s](../evidencias/06a/keyboard/partida-completa.webm) y [táctil, 297,64 s](../evidencias/06a/touch/partida-completa.webm). Sus diferencias respecto de la duración del conductor corresponden al comienzo y cierre de captura. Los hashes y marcadores están en sus archivos `VIDEO_REVIEW.json`. La [revisión visual](../evidencias/06a/VISUAL_REVIEW.json) inspeccionó muestras distribuidas y ventanas del camión, carretera, Agua, despegue y gran medalla. Se comprobó la presencia de audio y señal maestra no nula; no se afirma una revisión auditiva perceptual.

Capturas: [presentación](../evidencias/06a/touch/presentacion.png), [HUD](../evidencias/06a/touch/hud-0.png), [Game Over](../evidencias/06a/game-over.png), [gran victoria](../evidencias/06a/touch/gran-victoria.png) y [demostración](../evidencias/06a/attract-cinema.png).

```powershell
npm run dev -- --port 5175
npm run preview -- --port 5176
node scripts/check-arcade06a.mjs --base=http://127.0.0.1:5176/ --out=docs/evidencias/06a/keyboard --record --exhibition --reduced
node scripts/check-arcade06a.mjs --base=http://127.0.0.1:5176/ --out=docs/evidencias/06a/touch --record --touch
node scripts/review-arcade06a.mjs
node scripts/check-arcade06a-environments.mjs
node scripts/summarize-arcade06a.mjs
python scripts/measure_workspace.py controls51 --out=docs/evidencias/06a
```

El conductor utiliza teclas o contactos táctiles ordinarios y pulsa los doce botones de construcción. Los diagnósticos solo leen el mundo. Las pruebas de derrota persiguen objetos incorrectos mediante esos mismos controles; no inyectan capturas, puntos, requisitos, posición o relojes.

Los vídeos finales conservan píxeles reales del navegador y audio maestro contemporáneo. Se unen con copia de streams, sin cortes ni cambios de velocidad. Los 25 FPS de evidencia no son la frecuencia del motor. Se conservan latencias de captura/codificación, no una sincronía certificada a nivel de muestra.

## Cobertura de los criterios

| Comprobación solicitada | Verificación |
| --- | --- |
| Botón nuevo y arranque en Puente | Seis tamaños de menú y recorrido real |
| Tres vidas, primer/segundo/tercer error | Prueba unitaria y derrota por tres capturas físicas |
| Objetos evitados y capturas únicas | Identificadores y clasificación; prueba de tiempo agotado |
| Ninguna captura después de perder | Lote detenido y diagnóstico congelado tras Game Over |
| Requisitos y tiempo agotado | Finalización anticipada y derrota real incompleta |
| Construcciones e inauguraciones | Cuatro obras con doce botones reales y todos los dibujos |
| Siguiente etapa, vidas y puntos | Orden fijo, transición automática y suma por etapa |
| Cuatro etapas y gran victoria única | Recorridos de teclado/táctil; autoridad idempotente |
| Registro único y persistencia | UUID, alias, recarga y clasificación validada |
| Corrupción o almacenamiento bloqueado | Navegador y adaptador en memoria |
| Inactividad y sesión siguiente limpia | Advertencia, cancelación sin ranking y nuevo UUID |
| Cinemáticas sin cancelación | Tiempo no elegible y recorrido de exhibición con umbral reducido |
| Pausa y orientación | Congelación de sesión y reanudación del mismo identificador |
| Movimiento reducido y controles | Recorrido completo y entradas físicas del navegador |
| Reinicios y recursos estables | Cinco visitantes consecutivos; texturas y listeners; heap tras GC explícito |
| Modo tradicional | Suite original íntegra conservada, incluyendo sus ocho victorias reales |

## Rendimiento, almacenamiento y límites

Los resultados finales de tiempo, FPS, cargas, transiciones y memoria se registran en [QA_SUMMARY.json](../evidencias/06a/QA_SUMMARY.json). Las cargas observadas de las etapas 2–4 duraron 684–1.769 ms. Las transiciones completas, incluida la espera intencional de tres segundos y la carga siguiente, duraron 3.725–4.857 ms; la observación incluye latencia de sondeo. El heap muestreado al terminar cada etapa fue aproximadamente 133–225 MB durante captura, sin GC forzado. Las texturas al cerrar etapas siguieron 102 → 105 → 123 → 107: las cuatro obras no permanecen simultáneamente cargadas. La estimación RGBA describe texturas, no VRAM física. El heap después de GC explícito del ensayo de reinicios se informa por separado.

La distribución compilada ocupa 725.157.018 B, 52.100 B más que la base 05-I.8; el incremento es código y estilos, sin nuevos medios servidos. Se retiraron 32 archivos sustituidos/intermediarios, por 150.522.450 B, conservando dos grabaciones con audio y resultados compactos. [Retención](../evidencias/06a/retention.json).

| Medida separada | Bytes lógicos | Archivos |
| --- | ---: | ---: |
| Árbol de trabajo sin `.git` | 4.157.926.815 | 7.166 |
| Versionados presentes, índice existente | 1.527.274.132 | 1.947 |
| Dependencias | 230.762.725 | 3.756 |
| Distribución publicada regenerada | 725.157.018 | 565 |
| Historial `.git` | 3.383.484.505 | 1.717 |

[Medición](../evidencias/06a/storage.json). Son categorías que se solapan: el árbol incluye dependencias, distribución y evidencias. Los nuevos archivos sin añadir al índice cuentan en el árbol, pero no en versionados presentes. El tamaño de `.git` no es descarga del navegador; no se alteró su historial.

La validación usa Chrome, teclado y emulación táctil/viewport. Los controles USB que emiten teclas pueden utilizar la ruta de teclado; no se certificó hardware físico. Se evaluó Gamepad API como extensión opcional y se conservó el propietario de entrada actual de teclado/táctil, sin introducir un segundo controlador no probado. No se afirma estabilidad durante una jornada completa: las pruebas continuadas cubren varias partidas y reinicios, no horas de funcionamiento en un stand real.
