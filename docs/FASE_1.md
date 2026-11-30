# Histórico — primera base técnica, anterior a la reconstrucción visual

Este informe describe la entrega inicial. Fue reemplazada visualmente a petición del usuario. Para el estado actual consultar `docs/phases/FASE_01.md` y `docs/phases/FASE_02.md`; los resultados y capturas siguientes se conservan como historial.

Fecha: **28 de noviembre de 2026**, America/Santiago. Trabajo realizado en el repositorio activo; estaba vacío al iniciar. Se incorporaron los insumos del ZIP sin crear un proyecto paralelo. No se hicieron commits, push ni despliegues.

## Resultado y límites de alcance

Proyecto local ejecutable con Phaser 3.90.0, TypeScript 5.9.3 estricto, Vite 7.3.8 y lockfile. Flujo: carga → menú → visor por categorías; pantalla de error si falla la carga o la configuración. Resolución 1280×720 con FIT y CENTER_BOTH. Interfaz HTML y canvas comparten escala y centrado.

El menú conserva la pose original de Hormigón y presenta instrucciones de la experiencia futura. El visor separa las dos poses, los objetos y canasto, el fondo, las capas estáticas del puente, los sonidos y el inventario. No se implementaron partida, movimiento del personaje, colisiones, spawn, puntuación, temporizador, requisitos, sello, contrato, construcción animada, resultados, récord ni quiosco.

Los archivos adjuntos se trataron como insumos y referencias. El prompt maestro conserva el alcance global; la autorización aplicada fue exclusivamente la Fase 1 solicitada por el usuario. `docs/ACEPTACION.md` conserva todos sus criterios globales sin marcar.

## Comandos ejecutados y resultados

Los comandos npm se ejecutaron como `npm.cmd` en PowerShell de Windows. Entorno: Node.js 22.17.0, npm 10.9.2, Chrome instalado y Playwright 1.56.1.

| Comando | Resultado final observado |
| --- | --- |
| `npm.cmd ci` | Código 0; 20 paquetes instalados, 21 auditados, **0 vulnerabilidades** |
| `npm.cmd run build` | Código 0; TypeScript sin errores y build Vite 7.3.8 generado en `dist/` |
| `npm.cmd run test:e2e` | Código 0; **11 pasaron**, 0 omitidas, 0 fallidas, 0 inestables; 17,1 segundos |
| `npm.cmd run dev -- --port 5173 --strictPort` | Servidor Vite iniciado correctamente; detenido al terminar la revisión |
| Comparación SHA-256 con entradas del ZIP | **35 archivos originales coincidentes**: todos los de `public/`, las cinco referencias, GDD, aceptación, plan de fases y ambos prompts |
| `git diff --check` | Código 0; los archivos nuevos aún no están en el índice de Git, por lo que este comando no verifica su contenido |

El build conserva el aviso de tamaño del motor Phaser: 1.208,06 kB minificado y 332,17 kB gzip en su chunk independiente. No impide compilar y todos los archivos se sirven localmente. No se ocultó el aviso ni se declara una optimización de rendimiento que no se haya medido.

Durante el trabajo se detectaron y corrigieron dos problemas:

- Los SVG con `viewBox` sin dimensiones explícitas cargaban correctamente pero se dibujaban negros en Chrome/WebGL. El cargador ahora les aplica `{ scale: 1 }` al rasterizar. Se revisaron las nuevas capturas y se añadieron verificaciones de píxeles renderizados.
- La primera versión de Vite fijada tenía un aviso de severidad alta en `npm audit`. Se actualizó a 7.3.8, se regeneró el lockfile y se repitieron instalación limpia, build y toda la suite con resultado satisfactorio.

La ejecución inicial dentro del sandbox no pudo comprobar sockets locales. La validación real de Chrome se ejecutó con los permisos de herramienta correspondientes; no se tomó ese fallo de entorno como una prueba aprobada.

## Cobertura real de las 11 pruebas

1. Menú, diálogo de instrucciones y cierre con Escape; navegación a cada categoría, inventario y diez recorridos menú/visor. Carga HTTP 200 de los 24 assets y JSON, sin solicitudes de mockups ni errores de consola o JavaScript en el recorrido normal. Verificación de color en los nueve iconos y el paisaje renderizados. Selección estática de los seis estados del puente.
2. Resize a 360×640: canvas y superposición coinciden, mantienen proporción 16:9 y permiten usar los botones.
3. Resize a 1920×1080 con las mismas comprobaciones.
4. Resize a 1024×768 con las mismas comprobaciones.
5. PNG ausente: pantalla de error, identificación del archivo y reintento exitoso al restaurarlo.
6. SVG ausente: error y recuperación.
7. WAV ausente: error y recuperación.
8. JSON ausente: error y recuperación.
9. Configuración JSON con valores inválidos: rechazo y pantalla de error.
10. Los seis WAV se decodifican y se inicia cada reproducción tras pulsar su botón, instrumentando `AudioBufferSourceNode.start`. No certifica su calidad auditiva ni la salida de altavoces físicos.
11. Los 24 assets y la configuración en `dist/` coinciden byte a byte con `public/`.

Toda la suite usa el build de producción servido bajo **`/mopzania/`** por un servidor HTTP local, con bloqueo de solicitudes a otros hosts. No prueba un corte físico de internet; demuestra que la aplicación funciona sin solicitudes externas. No hay telemetría, formularios personales ni API externa en la aplicación.

## Capturas reales de ejecución

Generadas por Playwright a partir del build final, no son mockups:

| Captura | Evidencia |
| --- | --- |
| [Menú](evidencias/fase-1/01-menu.png) | Identidad original y acceso al visor |
| [Personaje](evidencias/fase-1/02-personaje.png) | Dos poses independientes |
| [Objetos](evidencias/fase-1/03-objetos.png) | Ocho objetos y canasto con render correcto |
| [Fondo](evidencias/fase-1/04-fondo.png) | Paisaje sin mockup, personaje ni interfaz incrustada |
| [Puente](evidencias/fase-1/05-puente.png) | Capa transparente 5 sobre el fondo |
| [Audio](evidencias/fase-1/06-audio.png) | Seis controles de reproducción explícita |
| [Inventario](evidencias/fase-1/07-inventario.png) | Tabla desplazable con enlaces locales |
| [Error de carga](evidencias/fase-1/08-error-carga.png) | Archivo ausente y botón de reintento |
| [360×640](evidencias/fase-1/resize-360x640.png) | FIT centrado en orientación vertical |
| [1920×1080](evidencias/fase-1/resize-1920x1080.png) | FIT en pantalla grande |
| [1024×768](evidencias/fase-1/resize-1024x768.png) | FIT con bandas horizontales |

## Archivos creados y actualizados

| Archivos | Propósito |
| --- | --- |
| `package.json`, `package-lock.json`, `.nvmrc`, `.gitignore` | Dependencias fijas, comandos y exclusión de salidas regenerables |
| `index.html`, `tsconfig.json`, `vite.config.ts` | Entrada, comprobación estricta y build con base relativa |
| `src/main.ts`, `src/assets.ts`, `src/ui.ts`, `src/style.css` | Motor, manifiesto, interfaz y estilos |
| `src/scenes/Boot.ts`, `Menu.ts`, `Preview.ts`, `Error.ts` | Carga, menú, visor y recuperación de errores |
| `playwright.config.ts`, `tests/phase1.spec.ts`, `tests/server.mjs` | Pruebas reales contra producción en subruta |
| `README.md`, `README_FASE.md`, `docs/ASSETS.md` | Actualizados respecto del ZIP para describir el estado ejecutable y el inventario |
| `docs/FASE_1.md`, `docs/evidencias/fase-1/*.png` | Este informe y once capturas finales |
| `dist/` | Build entregado en disco, regenerable e ignorado por Git |

Los restantes insumos extraídos se conservaron. `test-results/` contiene resultados regenerables y está ignorado por Git. No se añadieron pruebas de sistemas de partida porque esos sistemas aún no existen.

## Pendientes para revisión

- Aprobación visual de casco, antenas, rostro y proporciones; revisión de transparencia y bordes de las poses proporcionadas.
- Aprobación institucional del encabezado textual y de los recursos provisionales. No se inventó una marca oficial ni se aprobó arte final.
- Valoración humana de sonidos y volumen, y pruebas en el equipo físico de MOPzania. La reproducción de buffers se verificó en Chrome, sin certificar altavoces.
- En móvil vertical se conserva el diseño 1280×720 con bandas y texto reducido por FIT; no se declara validada su legibilidad infantil. No se probaron Safari, Firefox, un dispositivo táctil físico ni un piloto con niños.
- Jugabilidad y demás requisitos globales quedan para sus fases respectivas; la siguiente fase no está iniciada.

**Fase 1 terminada técnicamente y detenida para revisión del usuario.** Esto no equivale a aprobación artística, institucional ni del juego completo.
