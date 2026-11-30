# Resultados de verificación · Fase 4.1

Estado de ejecución detallado y actualizado al cerrar las pruebas. La fuente de evidencia es `evidence/after/`, y las pruebas previas se conservan en before y en docs/phases/evidence. Las verificaciones técnicas no constituyen aprobación artística.

`npm install`: correcto, dependencias al día. Node 22.17.0; Phaser 3.90.0; TypeScript 5.9.3 estricto; Vite 7.3.8. `npm run test`: 45 pruebas unitarias correctas. `npm run typecheck` y `npm run build`: correctos. Vite conserva la advertencia de chunk grande de Phaser; no es un error de compilación. Los recursos y rutas funcionan desde la subruta /mopzania/ en el servidor estático de pruebas.

Las pruebas específicas cubren reposo de más de 10 s, movimiento de más de 15 s, pausa real de 5 s, reanudación, poder pausado, construcción pausada, resultado único y reinicio. La prueba de veinte reinicios alterna las cuatro obras y compara objetos, texturas, pool 28, listeners de Phaser y listener DOM de pausa, comprobando que se libera al volver al menú.

Una primera ejecución focalizada pasó cinco de seis casos; el caso de movimiento muestreaba demasiado espaciado para registrar más de siete fotogramas. Se corrigió el muestreo con intervalos variados, sin bajar el criterio ni modificar la animación para satisfacerlo. El cierre registra las repeticiones efectivamente ejecutadas; no se presenta esa primera ejecución como libre de fallos.

Grabaciones requeridas: 01-idle.webm, 02-movement.webm, 03-pause.webm y 04-complete-round.webm. Son WebM íntegros de Playwright, sin edición ni sustitución por conceptos. `video-validation.json` registra duración, tamaño, decodificación de Chrome y muestras extraídas. Se diferencia la ronda real y las pausas reales de los reinicios con reloj virtual.

Equipo medido: Windows x 64 10.0.26300, Intel Core i 7-11800 H, 16 procesadores lógicos y 33927815168 bytes de RAM; Chrome automatizado. No es una certificación del hardware de exhibición MOPzania. No se realizaron pruebas con niños, altavoces ni pantalla táctil física. El tacto automatizado y los eventos de foco no sustituyen esas pruebas.

Pendientes artísticos: uniformidad de dibujo, calidad de actuación, relación entre manos/canasto/casco, siluetas en perfil, coherencia entre ciclos y fidelidad final al corpóreo. No se generaron ilustraciones definitivas. La miniatura del puente aún muestra componentes separados; es una limitación visual existente que esta fase técnica no rediseña. Tampoco se añadió omisión de celebraciones. La aprobación personal del usuario y la eventual reconstrucción de Fase 4.2 quedan pendientes.

Verificación del iniciador: Node y versiones instaladas, detección de servidor ya activo y arranque en frío sobre puerto 5175 con --no-browser; este servidor de prueba se detuvo sin cerrar el servidor de juego 5173. La rama de instalación automática cuando faltan módulos está implementada; no se retiraron dependencias del juego activo para forzarla. La apertura de Chrome y fullscreen se comprobó durante la revisión visible anterior; la validación técnica se graba en contextos aislados.

## Cierre medido

45 pruebas unitarias correctas en cuatro archivos. Regresión de 29casos correcta (7.4min); ver evidence/after/regression-29.json. Tras sincronizar la sombra después del movimiento se recompiló y pasaron los 5casos finales de estabilización y revisión de vídeo (2.8min); ver stabilization-final-5.json. Son ejecuciones distintas, con solapamiento, no 34casos independientes. Las cuatro rondas largas de cada misión de Fase 4 se conservan como antecedentes y no se reejecutaron en este cierre técnico.

Pausa principal: 5785 ms reales, protagonista invariante=True, mundo invariante=True. Los dos PNG de pausa tienen los mismos bytes SHA256. Reposo medido: 10507 ms; movimiento medido: 19079 ms. Escala .88, origen(.5,1), tamaño lógico 640×640 constantes; sombra sincronizada con X del protagonista.

Ronda final: 60000 ms activos, 12850 puntos, expediente completo=True, construcciones=1. Duración de la secuencia medida desde inicio activo: 84840 ms. Pausas reales: active-power=5554 ms, construction=5632 ms.

| Grabación íntegra | Duración real del archivo | Resolución |
|---|---:|---|
| 01-idle.webm | 16.64 s | 1280×720 |
| 02-movement.webm | 25.48 s | 1280×720 |
| 03-pause.webm | 22.48 s | 1280×720 |
| 04-complete-round.webm | 91.52 s | 1280×720 |

Chrome 158.0.8127.88 decodificó los cuatro archivos y extrajo fotogramas. La grabación no incluye edición o montaje. La comprobación del audio del mundo usa estados de WebAudio y los controles; la evaluación auditiva con altavoces queda pendiente.

Referencias y recursos originales: 35archivos verificados byte por byte por verify-originals.py. Auditoría técnica: 270PNG contrastados con hashes de entrada/salida; ancho de rostro 180–183px. Atlas: 10páginas, 25604286bytes codificados y 136762048bytes RGBA estimados. Distribución final: 61375254bytes; no se incluyen en dist las 337copias PNG regenerables.

La medición de regresión local registró455 muestras, mediana 60.249FPS, p10 59.632 y media 60.081; no garantiza 60 FPS en equipos distintos. Se mide rendimiento del navegador automatizado, no aprobación de jugabilidad infantil ni de calidad comercial.

## Comandos y paquete extraído

Comandos efectivamente ejecutados en el proyecto:

```powershell
npm.cmd install
npm.cmd run test
npm.cmd run typecheck
npm.cmd run build
python scripts/verify-originals.py
npm.cmd run test:e2e -- --grep-invert "ronda REAL exitosa|pausa real de cinco|reposo real durante|partida completa REAL, pausa"
npx.cmd playwright test tests/stabilization.spec.ts tests/zz-stabilization-video-review.spec.ts
python scripts/package-release.py 04_1_Estabilizacion
python scripts/extract-release.py
```

La auditoría y el empaquetado de imágenes se ejecutaron con Python, Pillow y NumPy disponibles en el entorno. No son necesarios para jugar o compilar con Vite, porque los recursos derivados ya se entregan.

En la extracción temporal del ZIP, dentro de test-results, se ejecutaron:

```powershell
npm.cmd ci
npm.cmd run build
npx.cmd playwright test tests/phase1.spec.ts tests/phase2.spec.ts --grep "1280x720|inicio, teclado"
```

Resultado: 39 paquetes instalados, 40 auditados, cero vulnerabilidades; compilación correcta. La distribución recompilada coincide byte por byte con la distribución incluida. Los dos casos de navegador pasaron en 19,3 segundos: menú/FIT, partida, controles, pausa, sonido y reinicios. El proyecto activo no fue sustituido por esta extracción de prueba.

CRC de todas las entradas y comparación de cada archivo extraído: correctos. El candidato contiene 1432 entradas. El ZIP final incorpora estos informes y se contrasta con la misma huella de código, recursos, pruebas e iniciador; su SHA256 y verificación final se publican fuera del propio ZIP en docs/testing/PACKAGE_04_1_Estabilizacion.json. Ver evidence/package-extraction.json para la trazabilidad del candidato realmente extraído.

Los WebM de Playwright no contienen audio del sistema: su grabador usa entrada image2pipe y el argumento -an. Se verificaron reproducción, pausa y reanudación de WebAudio y sus controles, pero no se presenta una grabación silenciosa como evaluación auditiva. La escucha en altavoces sigue pendiente.
