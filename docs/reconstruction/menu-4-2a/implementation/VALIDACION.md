# Fase 4.2-A · menú implementado para revisión

29 de noviembre de 2026. Versión 0.4.2-a.0. El nuevo inicio está integrado en la URL normal **http://127.0.0.1:5173/**. Se abrió una pestaña visible del navegador de la app y se activó el sonido. No requiere parámetros QA ni una galería. El servidor de desarrollo se conserva activo. También se puede abrir mediante INICIAR_JUEGO.bat.

**Estado: implementación funcional disponible; aprobación artística definitiva pendiente del usuario.** No se avanza de fase. No hubo commits, push ni despliegue. El encargo vigente es BRIEF_USUARIO.md; la documentación conceptual anterior conserva carácter histórico.

## Implementado y efectivamente comprobado

| Elemento | Comprobación realizada |
| --- | --- |
| Inicio ilustrado | Capturas reales, revisión visual, fondo limpio y recursos independientes; la V3 no se carga como captura interactiva |
| Jugar | Click, inicio de partida, movimiento, pausa y retorno al nuevo menú |
| Cómo jugar | Apertura, cierre, foco y navegación mediante teclado |
| Elegir obra | Cuatro tarjetas existentes, retorno y dificultad; sin cambios de misiones |
| Botones | Imágenes propias visibles, hover, presionado, foco y deshabilitado durante salida |
| Sonido | Gesto válido, música nueva, efectos, encendido/apagado y persistencia; falta de pista no bloquea el menú |
| Sustitución musical | MP3 real integrado y prueba del espacio editable con un OGG local de fixture; no se presenta el fixture como música de producción |
| Bucle musical | Reproducción natural durante 125,97 s; buffer de 125 s vuelve a comenzar sin adelantar reloj, seek o velocidad |
| Hormigón | Reposo, saludo, invitación y celebración por poses completas; escala, posición, pivote y rotación constantes en ejecución |
| Excavadora | Ciclo completo de doce poses, con suelo y registro de orugas comunes; revisión de hoja de contacto y de escena ejecutada |
| Trabajadores | Seis poses por persona, plano sostenido, conversación y señalización; altura común |
| Camión | Cuatro poses aceptadas, ruedas con variación, ruta sobre calzada y oclusión por la baranda; entrada/salida fuera del área visible |
| Ambiente | Espuma/reflejos pequeños en agua abierta, mariposas con poses de alas, nubes y hoja; cauce y orillas estables |
| Accesibilidad | Teclado, foco, movimiento reducido, eventos táctiles de navegador y API de pantalla completa |
| Adaptación | 1920×1080, 1366×768, 1280×720, 844×390 y 390×844; canvas e interfaz alineados y botones dentro del encuadre |
| Limpieza | Veinte retornos al menú sin acumulación de texturas, animaciones o propietarios de música |
| Partida conservada | Cuatro rondas exitosas reales de 60 segundos activos con construcción, regresión de pausa, poderes y reinicios; archivos de lógica intactos |
| Errores de carga | Arte obligatorio ausente muestra pantalla de error y permite reintentar; música ausente conserva efectos y acceso al juego |

Las pruebas táctiles son eventos de navegador emulados, no una evaluación en un teléfono físico. La API de pantalla completa se comprobó en Chrome; no equivale a una revisión física de todos los monitores. La respuesta de controles se verificó con entradas reales de navegador; la diversión y la fidelidad artística requieren evaluación personal.

## Comandos y resultados

| Comando | Resultado |
| --- | --- |
| npm ci | 39 paquetes instalados, 40 auditados, 0 vulnerabilidades. El intento inicial encontró esbuild bloqueado por el servidor anterior; se liberó el proceso propio y se repitió correctamente |
| npm ls --depth=0 | Phaser 3.90.0, TypeScript 5.9.3, Vite 7.3.8, Vitest 5.1.2 y Playwright 1.56.1; sin cambios de dependencias |
| npm run typecheck | Correcto, también ejecutado por cada build |
| npm test | 45 pruebas unitarias correctas, cuatro archivos |
| npm run build | Correcto; dist funcional con rutas relativas. Aviso de tamaño del paquete de Phaser, sin error de compilación |
| npx playwright test | Corrida inicial: 44 casos, 41 correctos y tres fallos detectados; detalle íntegro en E2E_INITIAL.json |
| npx playwright test menu42a.spec.ts phase2.spec.ts phase3.spec.ts phase4-regression.spec.ts --grep 'menu42a\|inicio, teclado\|cancelar una construcción\|veinte reinicios alternando' | 13 correctos tras las correcciones; E2E_RECHECK.json |
| npx playwright test menu42a.spec.ts --grep 'FIT, escala\|secuencias completas\|espacio de música' | Tres correctos después del último ajuste de registro de dos poses; capturas finales actualizadas y OGG comprobado; E2E_FINAL_ART.json |
| python scripts/verify-originals.py | Los 35 originales coinciden byte por byte |
| node scripts/start-game.mjs --check | Node 22.17.0 y dependencias correctas |
| npm run dev -- --port 5173 --strictPort | Servidor activo en 127.0.0.1:5173, respuesta HTTP 200 |
| node scripts/check-menu42a-performance.mjs | Medición real de renderizado, sin reloj virtual ni grabación simultánea |
| node scripts/check-menu42a-performance.mjs --loop-only | Bucle natural de música observado; sin errores |
| node scripts/record-menu42a.mjs | Grabación continua real, más de 72 s de menú, selección, inicio, pausa y regreso; salida WebAudio registrada, sin errores de consola |
| node scripts/align-menu42a-audio.mjs | Alineación por el cambio visible de SONIDO; copia de streams, vídeo íntegro; originales conservados |
| node scripts/review-menu42a-video.mjs | Chrome decodifica múltiples puntos del archivo final; vídeo VP8 y audio Opus estéreo 48 kHz confirmados |

E2E_SUMMARY.json consolida **47 casos distintos cuyo último intento pasó**, combinando la corrida general y las repeticiones dirigidas. No representa una única corrida monolítica de 47 casos. La partida y la pausa no cambiaron entre esas corridas; el último ajuste artístico afecta el registro de dos poses de excavadora y se comprobó de nuevo con capturas, secuencias y grabación.

## Fallos encontrados y correcciones

- Vite no admitía importar un JSON raw desde public/ durante desarrollo: el empaquetador genera también el manifiesto en src/menu/; desarrollo y compilado usan el mismo dato.
- TypeScript detectó acceso a miembros protegidos y una consulta de sonidos sin clave: se sustituyeron por APIs públicas tipadas.
- Dos poses de excavadora incluían píxeles del cucharón en la detección de orugas, alterando su registro: se registra el componente conectado de las orugas. No se separan piezas mecánicas.
- Cuatro candidatos de camión cambiaban la perspectiva de cabina: se excluyeron del atlas de ejecución. Los botones se regeneraron para corregir proporciones.
- Un reflejo estaba próximo a un pilar: se reubicó en agua abierta. El fondo, las orillas y los pilares permanecen inmóviles.
- Una prueba agotó sus 30 s al hacer diez retornos con recarga de atlas/audio: se amplió el plazo, conservando sus verificaciones.
- Una prueba de construcción detenía el reloj virtual y esperaba la carga sin continuar el ciclo de Phaser: el helper avanza ese reloj mientras llegan los recursos asíncronos.
- El menú instalaba un listener global de desbloqueo redundante que alteraba el conteo basal de la regresión: se reutiliza el desbloqueo de Phaser y se conserva la auditoría de listeners.
- La captura estándar de Playwright no incluía audio: se añadió captura real WebAudio y mux con calibración. Las capturas son independientes, por lo que la sincronía no es una medición de hardware y puede tener deriva.

## Rendimiento observado

Chrome headless en este entorno, 3,5 s de preparación y 15 s por tamaño, sin otras pruebas o grabaciones simultáneas:

| Viewport | Cadencia RAF medida | Media informada por Phaser | Intervalo p95 |
| --- | ---: | ---: | ---: |
| 1280×720 | 60,06/s | 58,13 FPS | 16,9 ms |
| 1920×1080 | 60,00/s | 60,05 FPS | 16,9 ms |

No hubo intervalos superiores a 33,4 ms durante esas muestras. No se generaliza este resultado a equipos no evaluados. La grabación es de 25 fps; ese valor de captura es distinto de la cadencia de renderizado y de los fps de cada secuencia dibujada. performance.json conserva las medidas.

## Evidencias

- evidence/menu-1920x1080.png, menu-1366x768.png y menu-1280x720.png: capturas reales del juego. También hay dos proporciones adicionales.
- evidence/menu-continuous-with-audio.webm: grabación final de aproximadamente 88 s, con más de 72 s continuos de menú, instrucciones, selección, partida y regreso.
- evidence/menu-continuous-silent-original.webm y menu-continuous-direct-audio.webm: registros originales íntegros.
- VIDEO_VALIDATION.json, AUDIO_SYNC.json y menu-continuous.json: decodificación, calibración, eventos y medidas reales de señal.
- contact-*.jpg: revisión de todos los fotogramas de producción. Son hojas técnicas, no sustituyen la evidencia del juego.

## Pendientes y recursos provisionales

La aprobación artística definitiva y la escucha humana siguen pendientes. No se declara calidad comercial aprobada por verificar el código o las pruebas.

La excavadora utiliza doce poses a cuatro fps: mejorar intermedios y fluidez sigue pendiente. Invitación y celebración tienen doce poses cada una, por debajo del objetivo de 16–24; se priorizaron poses útiles. El camión usa cuatro poses consistentes. Persisten pequeñas variaciones de trazo generativo. La música integrada es una alternativa de biblioteca con atribución, no una composición exclusiva. Agua/motor/excavación reutilizan efectos sintetizados originales provisionales; no se presentan como foley profesional nuevo.

No se recibió un archivo autorizado del logotipo institucional MOP. Se muestra texto discreto, sin inventar sellos. El fondo conserva su resolución nativa 1672×941, ajustada uniformemente al lienzo lógico; no se lo denomina original Full HD. La partida conserva su arte previo. En formato vertical, FIT deja controles pequeños dentro del encuadre horizontal.

## Archivos y preservación

Se modificaron Menu.ts y la precarga de música del menú en Preload.ts; se añadieron los módulos src/menu/, public/assets/menu42a/, fuentes art-source/menu42a/, scripts y pruebas correspondientes. También se actualizaron versión/lockfile, README, CHANGELOG, inventario documental, empaquetado y tres pruebas históricas. Los informes y evidencias de regresión se regeneraron; el ZIP 4.1 conserva el estado histórico.

PROTECTED_STATE.json verifica que los otros 508 archivos existentes de src/ y public/ permanecen intactos, incluidos GameScene, pausa, puntuación, colisiones, poderes, requisitos, misiones y recursos de partida. Los 35 originales se conservaron. EXECUTABLE_TREE.json identifica los archivos ejecutables de esta entrega.

El paquete acumulativo se genera con python scripts/package-release.py 04_2A_Inicio. Incluye fuente, recursos, licencias, documentación, evidencias, pruebas, iniciador y dist. Excluye node_modules, credenciales, Git, cachés, archivos temporales y paquetes anteriores. La comprobación de CRC, extracción, instalación, recompilación y ejecución se registra al cierre en docs/testing/PACKAGE_04_2A_Inicio.json, externo al ZIP para evitar una huella autorreferente.
