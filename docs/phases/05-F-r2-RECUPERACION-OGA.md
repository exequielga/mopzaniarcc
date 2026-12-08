# 05-F-r2 — Recuperación de descargas de OpenGameArt

Requiere los dos parches anteriores de audio licenciado y FFmpeg. Reemplaza solamente el instalador. El catálogo no cambia para preservar las claves de caché de originales.

## Uso

- `npm run audio:install`: reutiliza la caché, descarga los recursos pendientes, prueba rutas directas y enlaces de las páginas de OpenGameArt. Los cinco efectos ambientales/mecánicos son opcionales únicamente si no se pueden recuperar. La música y los veinte efectos Kenney siguen siendo obligatorios.
- `npm run audio:verify`: comprueba todos los archivos instalados, los SHA-256, la lista de omisiones, la configuración del menú y los cambios de código. Si hay omisiones las informa.
- `npm run audio:install -- --from "$env:USERPROFILE\Downloads" --strict`: permite aportar los originales manualmente y exige los 33 audios. No utiliza audio sintético ni rellenos silenciosos.
- `npm run audio:verify -- --strict`: exige los 33 archivos.
- `--offline`: utiliza únicamente archivos locales y caché; útil para pruebas o reinstalaciones sin red.

Originales opcionales si el servidor no responde (conservar los nombres exactos):

| ID | Original | Página |
| --- | --- | --- |
| dig | shovel.ogg | https://opengameart.org/content/shovel-sound |
| engine | engine_start_up_01.wav | https://opengameart.org/content/car-engine-start-up-02 |
| water | waterflow.mp3 | https://opengameart.org/content/waterflow-sound |
| hoist | rattle1.wav | https://opengameart.org/content/mechanical-sounds |
| wind | wind-01.ogg | https://opengameart.org/content/wind-loop |

El instalador genera `src/audio/InstalledEffects.ts`, actualiza puntualmente `Preload.ts` y `public/assets/menu42a/audio.json`, elimina archivos opcionales obsoletos y registra omisiones en `public/assets/audio/phase05f-r2/installed.json`. Los efectos ausentes no se solicitan ni se reproducen. Al incorporar sus originales, repetir la instalación y verificación estricta los restaura. La música siempre comienza con la obra seleccionada según la corrección previa.

Validado con fixtures locales, no grabaciones reales: 33 archivos completos, 28 con cinco omisiones y rechazo de la verificación estricta en el caso parcial. Descarga en vivo no comprobada desde el entorno de preparación.
