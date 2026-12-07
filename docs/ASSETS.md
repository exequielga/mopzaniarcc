# Inventario actual

## Controles5.1

Sin altas, sustituciones ni bajas de medios. `docs/controls51/ART_BASELINE.json` fija SHA-256 de los1.008 archivos de arte, audio y fuentes existentes; la prueba unitaria verifica todos. Flechas e icono de giro usan HTML/CSS/SVG ligero; el aviso de orientación reproduce las poses completas existentes, sin crear otro personaje. Se retiraron solo marcado/estilos del control táctil anterior y su entrada de mouse, conservando todos los recursos y licencias.


## Agua Potable Rural 4.5

Comparte las122 poses jugables de Hormigón,13 objetos, HUD, reglas, controles, trabajadores y audio con las otras obras ilustradas. `assets/water45/manifest.json` contiene60 escenas completas, ocho etapas y11.040ms nominales de construcción. El terreno sin infraestructura es el fondo inicial; el maestro terminado sirve como miniatura y último fotograma, sin copia adicional. `ceremony.json` contiene84 dibujos completos de Hormigón,21 del niño llenando y cerrando su vaso y12 de una pareja celebrando. Los117 dibujos y las tres acciones deben completarse antes de resultados y medalla Guardián del Agua.

Fuentes nativas de escena1670–1672×941–942 y presentación1920×1080 declarada. Atlas RGBA nativos intactos, con un registro fijo por hoja para el grifo; sin piezas corporales, deformaciones ni pulsaciones de escala. `art-source/water45/README.md` explica regeneración, derechos y procedencia. Prompts, SHA, fuentes, calibración y revisión en `docs/water45/`. Ocho archivos exclusivos sustituidos se retiraron tras una victoria real; motivos y huellas en `RETIRED.json`. Los originales, recursos compartidos y herramientas de diagnóstico se conservan. El informe de validación distingue pruebas técnicas y aprobación personal pendiente.

## Carretera 4.4

Comparte122 poses de Hormigón,13 objetos, trabajadores, controles, HUD y música profesional con las misiones ilustradas. `public/assets/road44/manifest.json` registra45 escenas completas/9600 ms; `traffic.json`,12 poses enteras de minibús y12de vehículo familiar, contactos, recorridos y oclusión. No hay ruedas independientes ni montaje del camino por piezas. El maestro terminado se usa como miniatura; el juego comienza con el terreno sin construir. El último fotograma vacío sirve de fondo al tránsito. Las fuentes, prompts, regiones originales, SHA256 y calibración están en `art-source/road44/` y `docs/road44/`. Publicadores verifican WebP sin pérdida; las fuentes nativas≈1672×941 y la presentación fija1920×1080 se distinguen expresamente.

Las señales en primer plano reutilizan los píxeles del mismo canvas final mediante máscaras, sin duplicar imágenes. Los dos atlas conservan píxeles RGBA originales sin reducir, girar ni ensamblar poses. Se retiraron seis medios exclusivos anteriores, una pista sustituida y RoadMachinery después de una victoria real del reemplazo; hashes y motivos en `docs/road44/RETIRED.json`. Agua y los recursos compartidos siguen operativos. La aprobación personal e institucional permanece pendiente.


## Aeropuerto4.3

Comparte con el puente el protagonista de122 poses, catálogo de13 objetos, interfaz, trabajadores, música y efectos comunes. `public/assets/airport43/manifest.json` contiene45 escenas completas y opacas; `flight.json`,20 poses completas del avión con rutas y ruedas calibradas. Las fuentes, prompts, hashes y licencias de procedencia están en `art-source/airport43/` y `docs/airport43/`. Los publicadores verifican píxelesRGB/RGBA exactos; las escenas originales de1670–1672×941–942 se adaptan a una referencia1920×1080 sin afirmar detalle nativo adicional. El atlas de vuelo conserva sus píxeles y alpha originales y usa escala/rotación constantes en ejecución.

Los medios exclusivos antiguos del aeropuerto se retiraron después de una victoria real del reemplazo: seis imágenes y una pista sustituida por la música común existente. Listado y hashes en `docs/airport43/RETIRED.json`. Los atlas de medallas compartidos, carreteras/agua, fuentes, licencias y originales se conservan. Estado efectivamente probado y límites en el informe de validación de la fase4.3; la aprobación personal e institucional permanece separada.

## Partida del puente4.2-B

Inventario base: [assets/bridge42b/manifest.json](../public/assets/bridge42b/manifest.json), con 122 poses corporales y canasto integrado. La revisión B.1 añade tres trabajadores, caminatas, fondo, pausa y catálogo de objetos en `assets/bridge42b1/`. La construcción utiliza 45 escenas completas vinculadas a sus fuentes mediante [D_MANIFEST_REVIEW.json](reconstruction/bridge-4-2b-1/D_MANIFEST_REVIEW.json). Ambiente, trabajadores y tres efectos idénticos al menú comparten archivos con claves separadas. [Guía vigente de carga y autoría](MANTENIMIENTO.md). Créditos en `public/assets/bridge42b/audio/CREDITS.json`. Los originales oficiales prevalecen; aprobación artística e institucional pendiente.

## Menú 4.2-A

El inicio tiene un inventario separado en [assets/menu42a/manifest.json](../public/assets/menu42a/manifest.json): entidades completas, ambiente, fondo limpio, capas de oclusión, logo y botones independientes. El protagonista usa los cuatro atlas corregidos de `menu42a1/`, con 52 poses completas. La configuración, procedencia y licencia del audio están en [audio.json](../public/assets/menu42a/audio.json). La [guía técnica](MANTENIMIENTO.md) documenta fuentes y secuencia de autoría. Los atlas anteriores del protagonista se conservan por contratos de integridad y regeneración, y no se cargan para el protagonista actual.

El manifiesto completo está en [public/data/asset-manifest.json](../public/data/asset-manifest.json); documenta identificador, ruta, dimensiones, formato, frames, pivote, uso, origen, licencia y estado de aprobación. Se genera con `node scripts/build-manifest.mjs`. Los detalles de cada pose están en [FRAME_MANIFEST.json](animation/FRAME_MANIFEST.json).

## Arte integrado

Agua y el inspector mantienen270 fotogramas y29 clips. Maquinaria, ambiente, paisajes y reconocimientos están en `assets/production/fase3/` y `fase4/`. El kit antiguo del puente conserva dependencias de inventario, maquinaria y compatibilidad, y no sustituye la cinemática pública. Ver `docs/assets/ASSET_MANIFEST.json`, `docs/environment/LAYER_MANIFEST.json` y `docs/construction/COMPONENT_LAYOUT.json`.

| Ubicación | Contenido | Uso |
| --- | --- | --- |
| `assets/environments/common/` | Cielo ilustrado y atlas de maquinaria/vegetación | Cielo, camión, excavadora, conos, barreras, materiales y primer plano |
| `assets/environments/bridge/` | Cordillera, bosque, río y terreno | Capas independientes; nunca una referencia conceptual completa |
| `assets/construction/bridge-kit.webp` | Fundaciones, pilares, vigas, tablero, barandas y grúa | Componentes con encuadre común; inspección de estados 0–5 |
| `assets/collectibles/collectibles-atlas.webp` | Requisitos, distractores y especiales | Inventario compartido; el puente utiliza el catálogo canónico de objetos B.1 |
| `assets/characters/hormigon/` | Restauración HD y pose con canasto | Comparación de identidad y referencia visual interna |
| `assets/characters/hormigon/source/` | Planchas canónicas de poses | Fuentes de producción y regeneración |
| `assets/characters/hormigon/frames/` | 270 PNG individuales, 29 clips | Calibración y anotación; no se cargan junto con los atlas |
| `assets/characters/hormigon/atlas/` | Páginas WebP y manifiesto | Texturas de animación para otras obras e inspector |
| `assets/effects/` | Polvo, destellos, confeti, hoja e impacto | Efectos ilustrados; emisores limitados |
| `assets/audio/music/` | Música sintetizada de obras y estados | Reproducción por interacción y controles independientes |
| `assets/audio/sfx/` | Efectos sintetizados | Controles, recolección, potenciadores, construcción y ambiente |
| `assets/fonts/` | Lilita One y Nunito, más licencias | Tipografía local, sin CDN |

Las diez texturas iniciales de reconstrucción se codificaron en WebP sin pérdida de píxeles visibles ni alpha; se conservan los PNG fuente. Los atlas de personaje contienen poses diferentes, no copias transformadas para simular carrera. Los componentes lógicos del puente y los objetos son frames independientes de atlas de producción nuevos; la lámina conceptual aportada no se reutilizó como atlas.

## Referencias y legado

`referencias/hormigon_frontal.png` y `hormigon_pala.png` son las fuentes originales de identidad y no se modificaron. `interfaz.png`, `tablero_conceptual.png` y `lamina_recursos.png` son referencias conceptuales, no texturas definitivas ni marcas oficiales certificadas.

Las carpetas históricas `assets/personaje/`, `objetos/`, `escenario/` y el canasto SVG original se conservaron para trazabilidad. No se usan como arte de la experiencia pública. Los seis WAV aportados se conservan; se reutilizan efectos pertinentes y los demás quedan disponibles para fases futuras. `game.json` permanece intacto; `gameplay.json` contiene las reglas actuales.

## Origen y aprobación

La corrección anatómica solicitada durante A.2 reemplaza exclusivamente cuatro dibujos del niño de Agua: `child-005`, `child-012`, `child-013` y `child-014`. Se retiraron los dedos separados a la izquierda del vaso; quedan una mano conectada al brazo sobre la llave y otra sosteniendo el vaso. Las cuatro fuentes canónicas y sus cuatro WebP sin pérdida están identificados por SHA anterior/nuevo en `docs/water52a2/CORRECTIONS.json`. Los otros113 dibujos conservan sus píxeles. `docs/controls51/ART_BASELINE.json` se conserva como referencia histórica; la prueba de integridad exige exactamente esas ocho excepciones documentadas y comprueba los1008 archivos. Las propuestas nuevas de A.2 siguen fuera de `public/` y no cuentan como dibujos del juego.

El bloque5.2-A.1 modifica exclusivamente reproducción, temporización y pruebas: **0 dibujos nuevos y0 bytes adicionales de medios por misión**. Conserva las45/45/45/60 escenas completas y los84/21/12 dibujos de la ceremonia de agua. La integridad se contrasta con la fuente canónica `docs/controls51/ART_BASELINE.json`; no se duplica ese inventario. La anticipación de decodificación no convierte las escenas en texturas GPU independientes ni reduce su resolución. Medidas y límites del reproductor en `docs/animation52/README.md`; la revisión artística deA.2 sigue pendiente.

El arte nuevo se generó con la herramienta ImageGen integrada. Los prompts están en `docs/phases/imagegen-prompts.json` y `docs/animation-generation-progress.json`. El personaje se restauró y animó usando las referencias originales; no se sustituyó por otra mascota. El canasto forma parte de las poses y se sujeta con las manos.

Todos los recursos artísticos nuevos son **candidatos integrados para revisión**, sin aprobación institucional implícita. No se afirma que una imagen generada sea una ilustración oficial aprobada. Revisar rostro, casco, antenas, proporciones y limpieza de bordes antes de fijar el arte final. Las fuentes incluyen [OFL de Lilita One](../public/assets/fonts/LilitaOne-OFL.txt) y [OFL de Nunito](../public/assets/fonts/Nunito-OFL.txt); su origen es el repositorio [Google Fonts](https://github.com/google/fonts).

## Corrección del menú4.2-A.1

`public/assets/menu42a1` contiene cuatro atlas de 512px por celda con 52 dibujos completos (12 reposo, 16 saludo, 12 invitación, 12 celebración), JSON y una oclusión del árbol. Sus 13 fuentes PNG están en `art-source/menu42a1`. Siluetas nativas 532–578px, mostradas 389,81–409,26px. Escala constante y cuerpos completos. Fondo, logo, botones, vehículos, personal, agua y audio mantienen sus bytes. Referencias oficiales prevalecen; aprobación personal pendiente.
