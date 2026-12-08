# MOPzania — 05-F-r2 | Sustitución de audio

Base revisada: `8dc283cc227c092b98aace1a6a4326938be2ddeb` (05-E).

## Instalación obligatoria

Este ZIP es incremental: no es un repositorio completo y **no contiene los MP3/WAV de los proveedores**. La red del entorno de preparación impidió descargarlos. Incluye el catálogo con licencias contrastadas, el código, el instalador y las pruebas. No se distribuyen pistas de prueba ni música sintetizada de sustitución.

1. Extraer sobre la raíz del repositorio, reemplazando los archivos incluidos. No copiar sobre `dist`.
2. Usar Node 22.12+ y FFmpeg con `libmp3lame`, accesible desde PATH (`ffmpeg -version`). En Windows, si falta: `winget install --id Gyan.FFmpeg -e` y abrir una terminal nueva. También puede configurarse `FFMPEG_PATH` con la ruta al ejecutable.
3. `npm run audio:install` — descarga los originales, extrae únicamente los archivos seleccionados de Kenney, normaliza, genera 8 MP3 y 25 WAV, registra SHA-256 y créditos; aplica cambios exactos en GameScene, MissionLoader, Boot, assets y pruebas antiguas. No modifica archivos ajenos ni utiliza streaming en el juego. Si falla una descarga, **no publicar**; descargar el original desde la página indicada en `src/audio/licensed-catalog.json` y ponerlo con su nombre original en una carpeta externa al repositorio. Repetir `npm run audio:install -- --from "C:\\ruta\\audio-original"`. Los paquetes ZIP de Kenney se pueden guardar con su nombre original, o colocar los OGG originales individuales. El instalador también acepta una mezcla de originales locales y descargas.
4. `npm run audio:verify` y `npm run typecheck`, `npm run test:unit`, `npm run build`. `prebuild` verifica que el catálogo completo está instalado y los cambios de arranque aplicados. No necesita FFmpeg ni red para verificar.
5. `npx playwright test tests/audio05f.spec.ts tests/menu42a.spec.ts tests/bridge42b.spec.ts` y probar en iPhone/Android con auriculares y altavoz. Revisar nivel, carácter, bucles y sincronización antes de aprobar.
6. `git add -A`, `git commit -m "fix: 05-F r2 audio licenciado y arranque por obra"`, `git push origin master`. Incluir los nuevos MP3/WAV generados, CREDITS.txt e installed.json; no incorporar los ZIP originales ni archivos temporales. Cloudflare sirve los audios locales.

## Cambios

* La música de partida se selecciona en el constructor a partir de la misión real, antes de `start()`. El paso de cuenta regresiva a juego reutiliza el mismo sonido. Si el recurso no existe, no se reproduce otra pista. Se deja de cargar la música antigua del puente en las obras y se limita la precarga de música sintetizada legacy al modo de desarrollo.
* Se mantiene el menú original, la progresión, los ajustes de accesibilidad y los eventos de construcción. No se modifica la física ni el arte.
* Music bed estéreo MP3 44,1 kHz: normalización en dos pasadas a objetivo -19 LUFS, true peak objetivo -2 dBTP; conservar tempo original. Fade de entrada y crossfade de 650 ms donde hay dos pistas activas. Los MP3 completos no se anuncian como bucles musicales perfectos: se requiere escucha para aprobar el cierre/reinicio cuando se reproduzcan hasta el final.
* Efectos WAV mono PCM 44,1 kHz: ajuste de pico objetivo -5 dBFS (máximo +6 dB), niveles de mezcla por categoría, máximo 5 voces y espaciado de combos/maquinaria. Variaciones de acierto, menos volumen de avisos repetitivos. El motor de vehículo es una aproximación sonora y no una grabación específica de excavadora; la pala, agua, viento y mecánica provienen de bibliotecas acreditadas.
* Las pistas seleccionadas son música instrumental de Kevin MacLeod, CC BY 4.0. Los efectos son de Kenney (CC0), OpenGameArt (CC0, salvo Wind Loop CC BY 3.0). Catálogo con las páginas de los autores, licencia y nombres originales. El archivo de créditos se genera al instalar y se actualiza el diálogo Créditos. El autor de Wind Loop es Jonathan Shaw (InspectorJ), edición en bucle por AntumDeluge. Referencia original: https://freesound.org/people/InspectorJ/sounds/376415/ . Shovel Sound: themightyglider, derivado de RavenWolfProds https://freesound.org/people/RavenWolfProds/sounds/503672/ .
* La selección se realizó por instrumentación/descripciones y licencias publicadas; no fue posible descargar y escuchar las grabaciones reales en este entorno. Ninguna pista externa se da por aprobada artísticamente todavía.

## Evidencia de preparación

- TypeScript: comprobación sintáctica de archivos modificados y typecheck aislado del módulo AudioPolicy.
- Instalador: prueba offline con 33 archivos de prueba, incluidas extracciones ZIP de tres paquetes, decodificación FFmpeg, normalización, hashes y aplicación idempotente de los cambios puntuales. Los medios de prueba no se incluyen en el ZIP. Esta prueba no confirma los enlaces de descarga ni la calidad real de las pistas.
- Pendientes: descarga de los proveedores, compilación del repositorio completo, pruebas Playwright reales y aprobación audiovisual en dispositivos.

## Aceptación

- Jugar cada una de las cuatro obras: desde la pantalla inicial/intro hasta final de la cuenta regresiva y primer segundo de partida, la clave musical debe ser `pro-bridge`, `pro-road`, `pro-water` o `pro-airport` respectivamente, sin `bridge42-music` ni `music-theme`.
- Sin pista: partida disponible, sin música de otra obra.
- Pausar/reanudar, desactivar música y efectos por separado, probar pestaña en segundo plano, reintentos y regreso al menú. No debe duplicar sonidos ni reiniciar la pista al comenzar a jugar.
- Confirmar que la música no tape efectos importantes y que todos los sonidos sean agradables; comprobar los avisos visuales en modo silencioso. Los ajustes anteriores se preservan.
