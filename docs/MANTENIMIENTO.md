# Desarrollo, recursos y publicación

## Instalación y ejecución

Node >=22.12, versión de referencia en `.nvmrc`. Ejecutar `npm ci`, `npm run dev` y abrir http://127.0.0.1:5173/. El iniciador `INICIAR_JUEGO.bat` también comprueba dependencias y abre el juego. `npm run build` genera `dist/`; `npm run preview` lo sirve en http://127.0.0.1:4173/. Las pruebas E2E usan ese puerto con su propio servidor, por lo que preview debe estar detenido al ejecutarlas.

Validación: `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`, `python scripts/verify-originals.py`. Playwright usa Chrome instalado y monta la distribución bajo `/mopzania/` para comprobar las rutas relativas. No abrir `index.html` mediante `file://`.

## Mapa de carga

- `src/main.ts` registra las escenas y las hojas de estilo. `Boot` carga configuración, catálogo, arte compartido y sonidos originales. `Preload` carga los atlas de 270 poses y audio compartido.
- `src/menu/manifest.generated.json` identifica fondos, entidades, botones y las 52 poses actuales de portada en `menu42a1/`. `menu42a/audio.json` registra música, efectos y atribución. Los archivos antiguos de portada que mantienen los contratos de integridad y el proceso de autoría se conservan.
- `MissionLoader` selecciona recursos y música por obra. Puente, carretera, agua potable rural y aeropuerto están disponibles. Sus escenarios, animaciones, audio, construcción y progresión se mantienen.
- El puente usa `src/bridge42b/manifest.generated.json`, `crew.generated.json`, `staging.generated.json` y `cinema.generated.json`. Los atlas de trabajadores y ambiente y tres efectos idénticos al menú comparten archivos, conservando claves Phaser independientes.
- `CinemaAssets` carga 45 escenas mediante rutas del manifiesto. `CinemaClock`, `WholeSceneCinema` y `CinemaBridgeWorld` verifican hashes, decodificación, orden y dibujo efectivo. `InteractiveConstruction` presenta tres acciones, con avance automático a los 12 segundos. La victoria espera todos los fotogramas y la inauguración.
- El aeropuerto4.3 reutiliza los122 fotogramas del personaje y los componentes de juego del puente. `AirportWorld` configura el mismo mundo cinematográfico y añade20 poses enteras del avión con el mismo `CinemaClock`. Sus dos manifiestos canónicos están en `public/assets/airport43/`; carga diferida y liberación al cambiar de misión en `src/airport43/assets.ts`. La victoria espera45 escenas dibujadas, las tres acciones y el vuelo visible completo fuera del encuadre.
- Carretera, agua y el inspector siguen usando270 poses y29 clips. `Preview`, `Showcase`, `AnimationLab` y el mundo provisional de diagnóstico tienen imports activos. Sus kits y maquinaria compartidos se conservan. Los seis medios exclusivos del aeropuerto modular y su música sustituida se retiraron con hashes y motivos en `docs/airport43/RETIRED.json`; el generador de inventario impide reincorporarlos.

## Autoría e integridad

`art-source/` contiene las fuentes únicas de menú, puente y trabajadores. `public/assets/characters/hormigon/source/` mantiene las planchas originales; `frames/` se usa para calibración y anotación. Los atlas son el formato utilizado durante el juego. `SOURCE_ALIASES.json` identifica duplicados retirados y sus fuentes canónicas.

`art-source/airport43/` conserva las45 pinturas, maestro, medalla y cinco hojas de avión. `scripts/prepare-airport43.py --final-reviewed`, `scripts/calibrate-airport-flight.py` y `scripts/prepare-airport-flight.py` reproducen sus derivados y verifican píxeles sin pérdida. Escenas nativas1670–1672×941–942, presentación1920×1080 sin afirmar detalle nativo adicional. Prompts, procedencia y calibraciones en `docs/airport43/`; evidencias ignoradas en `docs/evidencias/airport43/`. Se reutiliza la música profesional del puente; faltan muestras específicas de aviación, sin introducir música sintética nueva.

La autoría usa Python con Pillow y NumPy; no son dependencias del navegador. `prepare-art.py`, `prepare-phase3-art.py`, `prepare-phase4-art.py`, `pack-animations.py` y las calibraciones mantienen sus entradas. Para la portada, la secuencia de autoría es `prepare-menu42a.py`, `prepare-menu42a1.py` y `prepare-menu42a1-hero.py`. Estos comandos regeneran arte: no ejecutarlos como parte de una compilación rutinaria.

El puente usa `prepare-bridge42b.py` y los scripts `prepare-bridge42b1-*`. `cinema-native-plan.mjs` selecciona las 45 fuentes; `prepare-bridge42b1-cinema.py --final-reviewed` comprueba igualdad RGB y conserva dimensiones. `D_MANIFEST_REVIEW.json` relaciona fuentes, hashes y escenas. El manifiesto integrado mantiene las frases infantiles; una regeneración necesita revisar esas etiquetas. No ejecutar generadores históricos para sustituir recursos vigentes sin revisión visual.

`build-manifest.mjs` utiliza `docs/construction/COMPONENT_LAYOUT.json`, independiente de grabaciones antiguas. Las pruebas de integridad mantienen sus fixtures de hashes. `verify-cleanup.py` compara los medios conservados con la auditoría y valida píxeles de las 45 escenas. `audit-repository.py`, `audit-imports.mjs`, `audit-browser.mjs` y `audit-similarity.py` generan mediciones compactas; la similitud visual nunca autoriza una eliminación.

## Distribución y Git

Vite copia `public/` y compila TypeScript. `trim-dist.mjs` retira del resultado los PNG fuente que no pertenecen al inventario original. Los archivos de autoría y las dependencias instaladas no son la descarga inicial. La cinemática se carga al entrar en el puente; se mide separadamente de la portada.

No se encontró configuración de plataforma ni workflow de despliegue en el repositorio. El remoto es GitHub; no implica que exista publicación automática. El artefacto publicable es el contenido regenerado de `dist/`. Un hospedaje estático debe servirlo por HTTP; `base: './'` permite subrutas y las pruebas comprueban `/mopzania/`. Mantener `dist/` ignorado; configurar el proveedor para ejecutar `npm ci` y `npm run build` antes de publicar. No almacenar entregables ZIP.

El historial contiene ZIP de más de 100 MiB, límite que [GitHub documenta para archivos Git](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github). Esta auditoría no los elimina ni reescribe commits. Para resolverlo, hacer una tarea separada autorizada: identificar las referencias afectadas, acordar la migración, retirar los cinco ZIP identificados en `audit/git-history.json` mediante `git filter-repo --invert-paths` con sus rutas explícitas, verificar los objetos restantes y coordinar la actualización remota y de clones. La reescritura y cualquier actualización forzada requieren autorización propia; no ejecutar este procedimiento dentro de una limpieza ordinaria.

## Licencias y atribuciones

Se conservan los originales oficiales, `ORIGINAL_CHECKSUMS.json`, las licencias OFL de fuentes y las licencias CC0 de Kenney. Música: “Monkeys Spinning Monkeys” y “Nano Hoedown”, Kevin MacLeod (incompetech.com), CC BY 4.0. Fuentes y atribuciones completas en `public/assets/menu42a/audio.json`, créditos del menú y los textos de créditos preservados en `docs/reconstruction/`. Los sonidos sintetizados tienen sus generadores originales. El arte generado conserva su procedencia y el estado de aprobación documentado; esta limpieza no concede aprobación institucional.
