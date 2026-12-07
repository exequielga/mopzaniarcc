# 05-F — Música, sonido y accesibilidad · r1

Base revisada: `b92887175fb9e2dfdbe8bfebb8dd4d6c800645c1`, rama `master`, commit «fix: 05-D.3 portada ilustrada original y medallas».

## Instalación
Descomprimir en la raíz del repositorio; reemplazar únicamente los archivos incluidos. No se sustituyen sprites, atlas, fondos, archivos de progreso ni dependencias. No copiar el ZIP al repositorio.

```bash
npm run typecheck
npm run test:unit
npm run build
npx playwright test tests/audio05f.spec.ts tests/controls51.spec.ts tests/landscape-polish.spec.ts tests/arcade-menus.spec.ts
```

## Música
El menú mantiene «Monkeys Spinning Monkeys» y el puente «Nano Hoedown», con las atribuciones existentes a Kevin MacLeod y CC BY 4.0. El resto de obras utiliza ahora pistas diferenciadas: Carretera (126 BPM), Agua Potable Rural (100 BPM), Aeropuerto (118 BPM). Se incluyen además temas nuevos de Construcción, Victoria y Resultados, producidos mediante síntesis instrumental original. MP3 y OGG son alternativas de decodificación; Phaser elige una compatible. No se reproduce ni descarga música de servicios externos. Los seis bucles tienen duraciones de 15 a 20 s aproximadamente; su adecuación artística queda pendiente de escucha y aprobación. Se conservan las pistas WAV originales como fallback. Durante la introducción puede sonar el tema compartido original; se selecciona el tema propio al entrar en PLAYING.

Los nuevos efectos originales de excavación, motor, izado, instalación e inauguración se activan mediante los eventos ya existentes de la maquinaria y la construcción; los efectos de Kenney CC0 siguen activos donde corresponde. No son grabaciones de maquinaria real. Ganancias relativas y limitación de voces para evitar acumulaciones. Volumen independiente para música y efectos, sin cambiar el volumen maestro de Phaser fuera del mute general. Fundido cruzado de 380 ms cuando hay dos pistas activas, actualización de volumen en tiempo real y liberación explícita de sonidos. No se cambia el calendario de construcción, los puntos ni el movimiento.

## Accesibilidad
En el menú principal: Ajustes → Audio y accesibilidad. Durante la partida: Pausa → Audio y accesibilidad. Permite alternar sonido general, música, efectos, contraste reforzado, avisos visuales y movimiento reducido; ajustar los volúmenes por separado. Preferencias guardadas en `mopzania.visual.v1`, conservando valores anteriores. El contraste refuerza indicadores y foco, no recolorea las ilustraciones originales. Los avisos opcionales complementan las señales existentes y no constituyen subtitulado exhaustivo ni modo de accesibilidad visual total. El movimiento reducido aplica a CSS y reutiliza los mecanismos existentes del juego; no garantiza que toda animación Phaser quede desactivada. El diálogo usa botones nativos, etiquetas de rangos, foco visible y retorno de foco. En paisaje corto se cierra mediante el botón superior (el botón redundante del pie no se muestra).

## Licencias y audio
- Pistas existentes: conservar sus atribuciones y archivos de licencia del repositorio. No se alteran los archivos de Kevin MacLeod ni los efectos CC0.
- Nuevos temas y efectos: composiciones y síntesis creadas para este parche, sin grabaciones ni muestras de terceros. No se afirma certificación legal externa. `public/assets/audio/phase05f/tracks.json` contiene métricas de los masters de música anteriores a la codificación.
- No se ha medido LUFS integral de todo el juego. Los masters nuevos se ajustaron por RMS y pico; queda por realizar prueba de escucha y mezcla relativa contra los audios preexistentes.

## Pruebas
Ejecutadas en el entorno de preparación:
- Comprobación sintáctica de los nueve archivos TypeScript de `src/` (transpileModule, sin resolución integral de dependencias).
- TypeScript estricto de `AudioPolicy.ts` (aislado).
- Comprobación de selección de música y ganancias con aserciones Node.
- Diálogo real de ajustes ejecutado de forma aislada con un doble de eventos Phaser en Chromium, 667×280, 844×300, 932×430, 1366×768, 390×844. Se comprobó geometría horizontal, cambios de controles, serialización a memoria de prueba y cierre. No es prueba de almacenamiento real ni del juego completo.
- Decodificación completa de los 17 recursos de audio nuevos con FFmpeg.

Pendientes: `npm run typecheck` global, Vitest, build, Playwright contra el juego completo, Safari/iOS y Android reales, escucha subjetiva con altavoces y audífonos, sincronización audiovisual real de eventos de cada obra. No se pudo clonar el repositorio ni instalar sus dependencias debido a DNS/red restringida en el entorno; se consultaron los archivos exactos mediante GitHub. Los nuevos tests se entregan para ejecución local. El bloque no debe marcarse como aprobado hasta superar esas pruebas.

Versión técnica: `public/mopzania-build.json`; no se añade texto de versión al menú.
