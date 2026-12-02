# Inventario actual

## Aeropuerto4.3

Comparte con el puente el protagonista de122 poses, catálogo de13 objetos, interfaz, trabajadores, música y efectos comunes. `public/assets/airport43/manifest.json` contiene45 escenas completas y opacas; `flight.json`,20 poses completas del avión con rutas y ruedas calibradas. Las fuentes, prompts, hashes y licencias de procedencia están en `art-source/airport43/` y `docs/airport43/`. Los publicadores verifican píxelesRGB/RGBA exactos; las escenas originales de1670–1672×941–942 se adaptan a una referencia1920×1080 sin afirmar detalle nativo adicional. El atlas de vuelo conserva sus píxeles y alpha originales y usa escala/rotación constantes en ejecución.

Los medios exclusivos antiguos del aeropuerto se retiraron después de una victoria real del reemplazo: seis imágenes y una pista sustituida por la música común existente. Listado y hashes en `docs/airport43/RETIRED.json`. Los atlas de medallas compartidos, carreteras/agua, fuentes, licencias y originales se conservan. Estado efectivamente probado y límites en el informe de validación de la fase4.3; la aprobación personal e institucional permanece separada.

## Partida del puente4.2-B

Inventario base: [assets/bridge42b/manifest.json](../public/assets/bridge42b/manifest.json), con 122 poses corporales y canasto integrado. La revisión B.1 añade tres trabajadores, caminatas, fondo, pausa y catálogo de objetos en `assets/bridge42b1/`. La construcción utiliza 45 escenas completas vinculadas a sus fuentes mediante [D_MANIFEST_REVIEW.json](reconstruction/bridge-4-2b-1/D_MANIFEST_REVIEW.json). Ambiente, trabajadores y tres efectos idénticos al menú comparten archivos con claves separadas. [Guía vigente de carga y autoría](MANTENIMIENTO.md). Créditos en `public/assets/bridge42b/audio/CREDITS.json`. Los originales oficiales prevalecen; aprobación artística e institucional pendiente.

## Menú 4.2-A

El inicio tiene un inventario separado en [assets/menu42a/manifest.json](../public/assets/menu42a/manifest.json): entidades completas, ambiente, fondo limpio, capas de oclusión, logo y botones independientes. El protagonista usa los cuatro atlas corregidos de `menu42a1/`, con 52 poses completas. La configuración, procedencia y licencia del audio están en [audio.json](../public/assets/menu42a/audio.json). La [guía técnica](MANTENIMIENTO.md) documenta fuentes y secuencia de autoría. Los atlas anteriores del protagonista se conservan por contratos de integridad y regeneración, y no se cargan para el protagonista actual.

El manifiesto completo está en [public/data/asset-manifest.json](../public/data/asset-manifest.json); documenta identificador, ruta, dimensiones, formato, frames, pivote, uso, origen, licencia y estado de aprobación. Se genera con `node scripts/build-manifest.mjs`. Los detalles de cada pose están en [FRAME_MANIFEST.json](animation/FRAME_MANIFEST.json).

## Arte integrado

Carretera, agua y el inspector mantienen270 fotogramas y29 clips. Maquinaria, ambiente, paisajes y reconocimientos están en `assets/production/fase3/` y `fase4/`. El kit antiguo del puente conserva dependencias de inventario, maquinaria y compatibilidad, y no sustituye la cinemática pública. Ver `docs/assets/ASSET_MANIFEST.json`, `docs/environment/LAYER_MANIFEST.json` y `docs/construction/COMPONENT_LAYOUT.json`.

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

El arte nuevo se generó con la herramienta ImageGen integrada. Los prompts están en `docs/phases/imagegen-prompts.json` y `docs/animation-generation-progress.json`. El personaje se restauró y animó usando las referencias originales; no se sustituyó por otra mascota. El canasto forma parte de las poses y se sujeta con las manos.

Todos los recursos artísticos nuevos son **candidatos integrados para revisión**, sin aprobación institucional implícita. No se afirma que una imagen generada sea una ilustración oficial aprobada. Revisar rostro, casco, antenas, proporciones y limpieza de bordes antes de fijar el arte final. Las fuentes incluyen [OFL de Lilita One](../public/assets/fonts/LilitaOne-OFL.txt) y [OFL de Nunito](../public/assets/fonts/Nunito-OFL.txt); su origen es el repositorio [Google Fonts](https://github.com/google/fonts).

## Corrección del menú4.2-A.1

`public/assets/menu42a1` contiene cuatro atlas de 512px por celda con 52 dibujos completos (12 reposo, 16 saludo, 12 invitación, 12 celebración), JSON y una oclusión del árbol. Sus 13 fuentes PNG están en `art-source/menu42a1`. Siluetas nativas 532–578px, mostradas 389,81–409,26px. Escala constante y cuerpos completos. Fondo, logo, botones, vehículos, personal, agua y audio mantienen sus bytes. Referencias oficiales prevalecen; aprobación personal pendiente.
