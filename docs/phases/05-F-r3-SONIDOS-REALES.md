# 05-F-r3 — Grabaciones ambientales y vehículos

Parche incremental sobre 05-F-r2 + Fix OpenGameArt, con los audios r2 ya instalados. No reemplaza música, gráficos, animaciones, medallas ni reglas. Los cinco efectos físicos antiguos de r2 se conservan en el disco por compatibilidad con su verificador, pero el nuevo motor no los reproduce.

## Instalación (PowerShell, raíz del proyecto)

1. Extraer el ZIP sobre el proyecto, conservando la estructura. No ejecutar `audio:install` de r2 otra vez.
2. `node scripts/install-05f-r3.mjs --check-code`
3. `node scripts/install-05f-r3.mjs --strict`
4. `npm run audio:verify:world -- --strict`
5. `npm run audio:verify` (el aviso de wind de r2 es esperado si estaba ausente).
6. `npm run typecheck`, `npm run test:unit`, `npm run build` y `npm run dev`.

El instalador obtiene nueve archivos OGG de Wikimedia Commons, registra sus autores y licencias, aplica recorte y nivelación, genera WAV estéreo 44,1 kHz y crea `public/assets/audio/phase05f-r3/installed.json` y `CREDITS.txt`. El catálogo incluye enlaces individuales. Guarda originales en `%LOCALAPPDATA%/MOPzania/world-audio-originals-r3`; no vuelve a descargar música. Los cambios a los archivos de escenas se aplican mediante sustituciones comprobadas, y se agregan `audio:install:world`, `audio:verify:world` y la verificación al prebuild sin reemplazar el package.json. Las licencias BY-SA se conservan en las adaptaciones de audio independientes.

Si una descarga falla, el instalador muestra el enlace del original y conserva los demás en caché. Descargar el archivo OGG desde la página del catálogo, pulsando Original file / Archivo original, a Descargas y repetir `node scripts/install-05f-r3.mjs --from "$env:USERPROFILE\Downloads" --strict`. Si se prefiere continuar en silencio para un efecto no disponible, omitir `--strict`; no se activa ningún sustituto antiguo.

## Aceptación auditiva

- Menú: ambiente del río, excavadora solamente con movimiento y arranque diésel cuando sale el camión.
- Puente: río de fondo, excavación y grúa únicamente en etapas pertinentes.
- Carretera: ambiente rural, excavación, sonido de vehículo diésel para bus y automóvil separado; al llegar se detiene el canal correspondiente.
- Aeropuerto: no hay motor terrestre durante vuelo; una grabación de un reactor comercial en vuelo se activa en aceleración y se detiene al terminar el vuelo. No es una grabación exacta del modelo ilustrado ni de un despegue.
- APR: entorno rural antes y después de la ceremonia; grifo durante el flujo, no río.
- Pausar, reanudar, silenciar y cambiar de obra no deben dejar efectos residuales. Probar con música al 30 %, efectos al 45 % y a volumen máximo.

Las grabaciones originales y su recorte requieren escucha en el equipo del usuario; la selección automática de fragmentos no sustituye la revisión auditiva. Las pruebas de procesamiento locales usan archivos de prueba y no son pruebas de escucha de las grabaciones reales.
