# Auditoría y depuración de MOPzania

1 de diciembre de 2026. Limpieza aplicada directamente al repositorio. Git inicialmente limpio. Sin commits, push, publicación, copias completas ni reescritura de historial. La configuración previa de Playwright produjo una traza ZIP en la línea base: se eliminó y se desactivaron esas trazas; no se generaron ZIP de entrega ni respaldos.

## Almacenamiento

| Concepto | Antes | Después | Reducción |
|---|---:|---:|---:|
| Tamaño total del proyecto | 13 566.55 MB | 9 400.90 MB | 4 165.65 MB (30.71%) |
| Archivos versionados presentes | 2 141.82 MB | 522.09 MB | 1 619.73 MB (75.62%) |
| Recursos gráficos¹ | 632.63 MB | 503.04 MB | 129.59 MB (20.48%) |
| Recursos de audio¹ | 24.63 MB | 14.67 MB | 9.96 MB (40.42%) |
| Compilación de producción | 204.91 MB | 203.76 MB | 1.16 MB (0.56%) |
| Cantidad de archivos | 17102 | 9257 | 7845 |
| Archivos comprimidos redundantes | 0.83 MB | 0.00 MB | 0.83 MB (100.00%) |

MB decimales. ¹ Incluye recursos de `public/` y fuentes de autoría; gráficos también incluye `referencias/`. La línea base se midió después de compilar el código original y antes de borrar archivos.

`.git`: 8 441.78 MB, conservado. Dependencias: 227.97 MB; `public/`: 322.40 MB. Excluyendo Git: 5 124.61 MB → 959.12 MB. Estos tamaños no son la descarga inicial.

Se retiraron **7885 rutas de archivos iniciales**, incluidas 1470 bajas versionadas y la copia extraída de 6.396 archivos de `test-results/zip-check-b1-dd3547665d46`. Cambios actuales: **23 archivos versionados modificados**, 40 archivos nuevos y **0 dependencias eliminadas**. Recuperación neta: **4 165.65 MB**, 30.71% del total.

## Limpieza implementada

Retirados: copia extraída de pruebas, evidencias/vídeos regenerables, informes/prompts superados, herramientas ZIP, archivo Kenney ya extraído y propuestas rechazadas. Directorios retirados: `test-results`, `docs/evidencias`, `docs/phases/evidence`, `art-source/fase4/rejected-mattes`, `art-source/bridge42b1/cinema/frames` y carpetas vacías. Las pruebas finales se resumieron antes de retirar sus salidas.

**26 duplicados consolidados** con destinos registrados en [SOURCE_ALIASES.json](assets/SOURCE_ALIASES.json): planchas de animación, MP3 fuente, atlas/metadata de ambiente y trabajadores, metadata de excavadora/camión y tres efectos de sonido. Las claves Phaser y el contenido permanecen. Se preservan las copias de licencias que acompañan a los recursos.

Actualizados `README.md`, `.gitignore`, `AGENTS.md` y [guía técnica](MANTENIMIENTO.md). Los generadores usan fuentes canónicas y layouts técnicos sin depender de evidencias antiguas. Cuatro documentos históricos se retiraron explícitamente del registro de originales; quedan sus hashes. Los **31 originales restantes y 47 archivos protegidos del menú** verifican su integridad.

## Recursos y código conservados

Conservadas las cuatro misiones, audio, construcción y diagnósticos. Los **91 módulos TypeScript** tienen conexión con la entrada; las cinco dependencias NPM directas tienen uso.

Conservadas **270 poses/29 clips**, las poses del puente y sus **45 escenas completas/8.940 ms**. Los 661 medios retenidos conservan sus bytes; las 45 escenas verifican igualdad RGB con las fuentes. Sin cambios de resolución, compresión, tiempos ni audio. No se encontraron metadatos textuales PNG/EXIF-XMP WebP prescindibles; la similitud visual no autorizó borrados.

Pesados necesarios: cinemática, 45 PNG fuente, atlas, paisajes y música. Planchas y fotogramas individuales sirven para calibración/regeneración; el juego usa atlas. Inciertos/referencias conservados: `art-source/bridge42b/hero-reference.png`, `art-source/bridge42b/master-v1.png`, `art-source/bridge42b/objects.png`, `art-source/bridge42b1/worker-a-reference.png`, `art-source/bridge42b1/worker-b-reference.png`, `public/assets/audio/music/menu.wav`.

## Instalación, compilación y pruebas

- `npm ci`: correcto; npm informó 0 vulnerabilidades. `package.json` y el lockfile mantienen versiones y dependencias.
- `npm run typecheck`, `npm test` (**67/67**) y `npm run build`: correctos. Persiste el aviso de Vite sobre el chunk de Phaser >500 kB.
- Línea base E2E: **55/59**, cuatro fallos preexistentes. Uno medía el tutorial antes del ajuste de escala; tres esperaban resultados sin pulsar la construcción interactiva.
- `npm run test:e2e`, producción bajo `/mopzania/`: **59/59 aprobadas; 0 fallidas; 0 omitidas**. Victoria mediante botones reales: tres acciones, 45 fotogramas, pausas, inauguración, medalla y reinicio; sin inyectar puntuación/estado.
- Cobertura: menú, tutorial/práctica, animaciones, teclado, ratón, táctil, objetos/distractores, puntuación/combos, audio/volumen, pausa/reanudación, cuatro obras, resultados incompletos, récords, regreso al menú y pantalla completa. Las rondas de victoria usan 60 segundos activos reales; reinicios repetidos usan reloj virtual identificado.
- Desarrollo y preview: tres contextos nuevos de Chrome por modalidad, sin errores de consola/página ni cargas fallidas. Las pruebas de error simulan recursos ausentes/corruptos y verifican recuperación. Sin evaluación musical humana ni pruebas con niños.

## Carga y rendimiento

| Medida de producción | Antes | Después |
|---|---:|---:|
| Solicitudes iniciales | 127 | 127 |
| Solicitudes adicionales del puente | 131 | 131 |
| Transferencia inicial | 67.45 MB | 67.45 MB |
| Carga del menú (mediana) | 2.60 s | 2.53 s |
| Carga de la misión (mediana) | 3.16 s | 2.63 s |
| FPS de la muestra del puente (mediana) | 56.80 | 56.91 |

Chrome headless, 1280×720, misma máquina/semilla, tres contextos fríos, sin limitación de red y un trabajador E2E concurrente. Tiempos orientativos. Se mantienen solicitudes y transferencia del puente; mejora de almacenamiento sin reducción de descarga inicial. Datos completos en `docs/audit/`.

## Git y pendientes

`.git` conserva 4.230 objetos y cinco ZIP históricos que suman **4.736,58 MB** (252–1.536 MB por archivo). Superan el [límite de 100 MiB de GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github); subir esas referencias puede ser rechazado. Procedimiento separado en la guía técnica; requiere autorización para reescribir y actualizar remotos. No se ejecutó.

La circulación final sobre el puente ya estaba deshabilitada (`trafficEnabled: false`) y sigue pendiente. No se encontró configuración de plataforma ni workflow de despliegue; `dist/` ya estaba ignorado. No se afirma haber publicado. No quedaron pruebas automatizadas fallidas.

Git: 1470 eliminados, 23 modificados, 40 nuevos; 1243 bajas regenerables preparadas en el índice, sin commit. `git diff HEAD --stat`: `1493 files changed, 1700 insertions(+), 806854 deletions(-)`. [Estado completo](audit/git-status.txt) · [Estadística completa](audit/git-diff-stat.txt).

Inventarios con los 30 archivos/20 directorios mayores, distribución por extensión y umbrales de 50/100 MB: [antes](audit/before.json), [después](audit/after.json). [Clasificación A–D y dependencias](audit/asset-classification.json), [plan de bajas](audit/deletion-plan.json), [historial](audit/git-history.json), [preservación](audit/preservation.json), [pruebas](audit/tests-after.json).

Revisión local: [http://127.0.0.1:5173/](http://127.0.0.1:5173/), servidor de desarrollo activo al entregar.
