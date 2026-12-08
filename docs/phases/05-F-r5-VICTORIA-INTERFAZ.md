# 05-F-r5 — Celebración y coherencia ilustrada

Base remota revisada: 8dc283cc227c092b98aace1a6a4326938be2ddeb. Requiere 05-F-r2 instalado; conserva cambios locales de r3/r4 y 05-E. No sobrescribe GameScene ni AudioSystem completos.

## Instalación
1. Extraer este parche en la raíz del repositorio.
2. `node scripts/install-05f-victory-r5.mjs --check-code`
3. `node scripts/install-05f-victory-r5.mjs`
4. `npm run audio:verify:victory`, `npm run typecheck`, `npm run test:unit`, `npm run build`, `npm run dev`.

Si OpenGameArt no permite la descarga, descargar el ZIP del autor desde https://opengameart.org/content/cant-stop-winning-rpg-orchestral-essentials-battle-victory-music y ejecutar `node scripts/install-05f-victory-r5.mjs --from "RUTA_AL_ZIP"`. También acepta el MP3 original extraído. No usar una grabación diferente: la validación del formato no identifica la composición por sí sola.

## Música
- Can't Stop Winning, Jonathan Shaw (InspectorJ), CC BY 3.0. Fuente anterior. Descarga directa anunciada por el autor: https://opengameart.org/sites/default/files/Can%27t%20Stop%20Winning%20MP3.zip
- https://creativecommons.org/licenses/by/3.0/
- Original en caché persistente; salida MP3 estéreo normalizada; atribución y hash registrados.
- La victoria mantiene la misma pista en los resultados; no vuelve a empezar cuando ya está sonando. En intento incompleto se usa Carefree (ya instalada y acreditada). No se sustituye la música de las misiones.

## Interfaz
Selector con fondo original de la portada, botones JUGAR originales, medallas reales y marco crema/azul de inspiración ilustrada. Estilos comunes azul y oro para botones de pausa, resultados, ajustes y diálogos existentes; no se sustituyen las ilustraciones ni la estructura de esos diálogos. Se preserva la interfaz principal, las acciones y el contraste reforzado. En móvil se conservan las reglas responsivas previas.

## Aceptación pendiente
- Escuchar la pista real en la inauguración, resultados y retorno al menú; verificar que no se reinicie ni se superponga con otra melodía.
- Verificar selector con cuatro obras, récords y medallas; probar teclado y tacto, horizontal 667×280 y 844×390, escritorio y vertical.
- Confirmar cuatro partidas completas, una incompleta y pausa/reanudación. Probar contraste y movimiento reducido.
- Descarga real y pruebas integrales no ejecutadas en el entorno de entrega. Prueba aislada de instalación con ZIP/MP3 de prueba aprobada. No se incluyen audios simulados en el parche.
