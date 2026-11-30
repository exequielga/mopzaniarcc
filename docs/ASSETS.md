# Inventario actual

## Partida del puente4.2-B

Inventario independiente: [assets/bridge42b/manifest.json](../public/assets/bridge42b/manifest.json),16 atlas y190 celdas completas,122 de ellas corporales nuevas con canasto integrado. Hay fondo propio, objetos, cuenta regresiva y pausa, vehículos completos y caminante nuevos. Planos, conversación y ambiente reutilizan entidades completas V3 aceptadas, con claves separadas. Las fuentes rechazadas no se cargan. [Transformaciones, tamaños nativos y límites](reconstruction/bridge-4-2b/TECNICA.md); [prompts](reconstruction/bridge-4-2b/IMAGEGEN_PROMPTS_FINAL.json); créditos en public/assets/bridge42b/audio/CREDITS.json. Los originales oficiales prevalecen. Aprobación personal e institucional pendiente.

## Menú 4.2-A

El inicio reconstruido tiene un inventario separado en [assets/menu42a/manifest.json](../public/assets/menu42a/manifest.json): ocho atlas con 92 celdas de entidades completas y ambiente, fondo limpio, capa de oclusión del puente, logo y botones independientes. La configuración y procedencia del audio están en [audio.json](../public/assets/menu42a/audio.json). Fuentes PNG, hojas de contacto, resoluciones nativas, registro de poses y limitaciones se documentan en [la implementación](reconstruction/menu-4-2a/implementation/TECNICA.md). La aprobación artística final permanece pendiente del usuario. Los recursos de partida descritos abajo se conservan.

El manifiesto completo está en [public/data/asset-manifest.json](../public/data/asset-manifest.json); documenta identificador, ruta, dimensiones, formato, frames, pivote, uso, origen, licencia y estado de aprobación. Se genera con `node scripts/build-manifest.mjs`. Los detalles de cada pose están en [FRAME_MANIFEST.json](animation/FRAME_MANIFEST.json).

## Arte integrado

Actualización de Fase 3: el manifiesto vigente contiene 61 recursos de ejecución. Hay 194 fotogramas en 21 clips y trece páginas de animación; las nuevas piezas modulares, maquinaria articulada, bosque, ambiente y reconocimientos están en `assets/production/fase3/`. Las cifras de Fase 2 de la tabla siguiente se conservan como procedencia histórica, no como inventario vigente. Ver `docs/assets/ASSET_MANIFEST.json`, `docs/environment/LAYER_MANIFEST.json` y `docs/construction/COMPONENT_LAYOUT.json`.

| Ubicación | Contenido | Uso |
| --- | --- | --- |
| `assets/environments/common/` | Cielo ilustrado y atlas de maquinaria/vegetación | Cielo, camión, excavadora, conos, barreras, materiales y primer plano |
| `assets/environments/bridge/` | Cordillera, bosque, río y terreno | Capas independientes; nunca una referencia conceptual completa |
| `assets/construction/bridge-kit.webp` | Fundaciones, pilares, vigas, tablero, barandas y grúa | Componentes con encuadre común; inspección de estados 0–5 |
| `assets/collectibles/collectibles-atlas.webp` | 4 requisitos, 4 distractores y 4 especiales | Solo estrella entre los especiales tiene mecánica activa en Fase 2 |
| `assets/characters/hormigon/` | Restauración HD y pose con canasto | Comparación de identidad y referencia visual interna |
| `assets/characters/hormigon/source/` | Ocho láminas de poses generadas | Fuentes de producción, no cargas de la partida |
| `assets/characters/hormigon/frames/` | 118 PNG individuales, catorce clips | Producción y revisión; no se cargan junto con los atlas |
| `assets/characters/hormigon/atlas/` | Ocho páginas WebP | Únicas texturas cargadas para la animación por fotogramas |
| `assets/effects/` | Polvo, destellos, confeti, hoja e impacto | Efectos ilustrados; emisores limitados |
| `assets/audio/music/` | Bucle original sintetizado | Solo después de interacción y con sonido activado |
| `assets/audio/sfx/` | Ocho tonos originales | Inicio, cuenta, botones, pausa, reanudación, final, estrella y reloj |
| `assets/fonts/` | Lilita One y Nunito, más licencias | Tipografía local, sin CDN |

Las diez texturas iniciales de reconstrucción se codificaron en WebP sin pérdida de píxeles visibles ni alpha; se conservan los PNG fuente. Los atlas de personaje contienen poses diferentes, no copias transformadas para simular carrera. Los componentes lógicos del puente y los objetos son frames independientes de atlas de producción nuevos; la lámina conceptual aportada no se reutilizó como atlas.

## Referencias y legado

`referencias/hormigon_frontal.png` y `hormigon_pala.png` son las fuentes originales de identidad y no se modificaron. `interfaz.png`, `tablero_conceptual.png` y `lamina_recursos.png` son referencias conceptuales, no texturas definitivas ni marcas oficiales certificadas.

Las carpetas históricas `assets/personaje/`, `objetos/`, `escenario/` y el canasto SVG original se conservaron para trazabilidad. No se usan como arte de la experiencia pública. Los seis WAV aportados se conservan; se reutilizan efectos pertinentes y los demás quedan disponibles para fases futuras. `game.json` permanece intacto; `gameplay.json` contiene las reglas actuales.

## Origen y aprobación

El arte nuevo se generó con la herramienta ImageGen integrada. Los prompts están en `docs/phases/imagegen-prompts.json` y `docs/animation-generation-progress.json`. El personaje se restauró y animó usando las referencias originales; no se sustituyó por otra mascota. El canasto forma parte de las poses y se sujeta con las manos.

Todos los recursos artísticos nuevos son **candidatos integrados para revisión**, sin aprobación institucional implícita. No se afirma que una imagen generada sea una ilustración oficial aprobada. Revisar rostro, casco, antenas, proporciones y limpieza de bordes antes de fijar el arte final. Las fuentes incluyen [OFL de Lilita One](../public/assets/fonts/LilitaOne-OFL.txt) y [OFL de Nunito](../public/assets/fonts/Nunito-OFL.txt); su origen es el repositorio [Google Fonts](https://github.com/google/fonts).

## Corrección del menú4.2-A.1

public/assets/menu42a1 contiene cuatro atlas de512px por celda con52 dibujos completos nuevos (12reposo,16saludo,12invitación,12celebración), sus JSON y una oclusión ambiental del árbol existente. Las13 fuentes PNG originales de ImageGen están en art-source/menu42a1; prompts y procedencia en docs/reconstruction/menu-4-2a-1. Siluetas nativas532–578px, mostradas389,81–409,26px. No se ensamblan miembros ni se altera la escala en ejecución. Los antiguos atlas permanecen para trazabilidad y no se usan para el protagonista del menú corregido. El fondo, logo, botones, camión, excavadora, personal, agua y audio permanecen idénticos. tree-front.webp conserva los mismos RGB del fondo dentro de un contorno de vegetación, sin repintarlo. Referencias oficiales prevalecen; aprobación personal pendiente.
