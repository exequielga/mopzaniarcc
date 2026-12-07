# Animación5.2-A · reproductor

Encargo: [BRIEF.md](BRIEF.md). Se empieza por5.2-A.1, con los dibujos existentes. Los informes anteriores son antecedentes; las mediciones de esta fase proceden de nuevas partidas.

## Política temporal

`CinemaClock` conserva la confirmación de cada dibujo ordenado mediante POST_RENDER. La implementación de temporización está aislada en `src/animation/PresentationClock.ts` para probarla sin un renderer. Un resto temporal acotado compensa la cuantización normal del render:24FPS artísticos en60Hz alternan permanencias cercanas a33,3 y50ms. No se duplica arte ni se omiten dibujos para obtener esa frecuencia media.

Las permanencias narrativas explícitas y la última pose conservan su duración completa. Una espera de recurso o un bloqueo interactivo descarta el crédito de planificación; ese tiempo no acelera las poses posteriores. Una pausa suspende el reloj y registra por separado su tiempo de pared. El progreso geométrico de cada pose comienza en0 y avanza con el motor, separado del cambio de textura.

Un delta mayor de250ms permite cerrar como máximo la permanencia ya visible; el exceso se descarta y registra, sin saltar al próximo hito. El crédito ordinario nunca supera un intervalo de actualización ni reduce la presentación activa de una pose nueva por debajo de1/120s. Un equipo lento conserva todos los dibujos y declara su ralentización, en lugar de acumular una deuda ilimitada.

## Ventana de decodificación

`BitmapWindow` mantiene el dibujo actual, una ventana configurable de2–4 futuros y el final comprobado, con48MiB de presupuesto y como máximo dos decodificaciones simultáneas por defecto. Las reservas en vuelo cuentan contra el mismo presupuesto. Si las dimensiones exigen más memoria, se reduce la anticipación hasta un fotograma futuro; no se reduce la resolución. Los bitmaps antiguos se cierran después de presentar su sucesor; los resultados tardíos de una cancelación se cierran sin publicarse.

Los buffers WebP comprimidos y sus SHA-256 siguen siendo canónicos en la caché binaria. Se mantiene una sola textura de canvas para las escenas, con medidas de preparación, decodificación, espera y actualización de textura. Ninguna escena completa se convierte en una colección de piezas GPU.

## Medición

`scripts/audit-animation52.mjs --phase=before --all` y `--phase=after --all` juegan las cuatro obras con teclado y tres acciones de construcción. La instrumentación observa callbacks originales de RAF, dibujos ya confirmados, bitmaps, llamadas de textura, audio y heap; no escribe estados de partida. Las pausas narrativas, interactivas y de recurso se informan por separado cuando la telemetría lo permite. FPS del motor, frecuencia artística, tamaño de archivo, heap JS y estimaciones RGBA son magnitudes distintas.

La serie `before` se ejecutó antes de modificar el código. Su inventario de fuentes está en la evidencia ignorada `inventory-before.json`; el script rechaza esa etiqueta si los SHA de las fuentes actuales difieren, sin cambiar el checkout. La serie `after` registra los SHA actuales en futuras regeneraciones. Las primeras mediciones alcanzaron el límite por defecto de250 entradas de Resource Timing: sus bytes son una muestra parcial, no una descarga total por obra. Los tiempos de pared de carga son independientes. Para futuras ejecuciones se amplía el buffer a10000 entradas.

Evidencias y resultados regenerables permanecen ignorados en `docs/evidencias/animation52/`. La aprobación artística se realiza con las secuencias ejecutadas, a velocidad normal, media velocidad y fotograma por fotograma; la compilación por sí sola no la concede.

Los límites de cantidad de escenas, poses y páginas no se amplían enA.1: todavía no se producen dibujos nuevos. Se admite41,67ms y se conserva SHA, orden y finalización; el atlas de ceremonia tiene un límite agregado de256MiB RGBA, además de los límites por página.

Durante pausa, el diagnóstico de presentación conserva la instantánea de recursos tomada al suspender; las decodificaciones en vuelo pueden terminar en segundo plano. La memoria viva y su liberación se comprueban con el observador externo y las pruebas de ventana, sin presentar esa instantánea como memoria viva. El tiempo de pausa del reloj se consolida al reanudar.
