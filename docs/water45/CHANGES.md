# Cambios de Agua Potable Rural · fase 4.5

Se trabajó sobre el repositorio activo y se conservaron los cambios locales anteriores de4.4. HEAD de partida `eb520ae`; no hay commit, push, despliegue, ZIP ni copia paralela de esta fase.

| Grupo | Archivos y finalidad |
|---|---|
| Mundo y ceremonia nuevos | `src/water45/assets.ts`, `IllustratedWaterWorld.ts`, `CeremonyModel.ts`, `CeremonyDirector.ts`, `presentation.ts`: carga/liberación por misión, mundo común, validación de actores, secuencia por dibujos completos y textos/interacciones. |
| Integración común | `src/scenes/GameScene.ts`, `MissionLoader.ts`, `Boot.ts`, `MissionSelection.ts`; `src/missions/MissionSystem.ts`; `src/world/WaterWorld.ts`, `MissionWorld.ts`, `MissionWorldFactory.ts`: mismo motor de juego, nueva presentación de Agua, tercera acción e inauguración condicionadas. |
| Reproductores compartidos | `src/animation/WholePoseActor.ts`, `src/bridge42b/CinemaClock.ts`, `WholeSceneCinema.ts`, `CinemaBridgeWorld.ts`: registro opcional de dibujos nativos, puerta narrativa y ciclo de poses; namespaceWater y medición de preparación. Valores previos por defecto conservados para las otras obras. |
| Audio/resultados | `src/systems/AudioSystem.ts`, `src/components/MissionPresentation.ts`, `src/progression/RecognitionSystem.ts`: ambiente de agua sincronizado con dibujo, música común, medalla y beneficio específicos. |
| Configuración | `src/art.ts`, `src/phase4-art.ts`, `public/data/phase4-art.json`; `package.json` y lockfile versión0.4.5, dependencias conservadas. |
| Arte nuevo | `art-source/water45/`:83PNG canónicos (60escenas,22páginas de actores y medalla) y README. `public/assets/water45/`:83WebP y24JSON. El maestro se reutiliza como final y miniatura. |
| Publicación/verificación | `scripts/prepare-water45.py`, `verify-water45.py`, `check-water45.mjs`, `review-water45-art.mjs`, `review-water45-actors.mjs`, `review-water45-video.mjs`, `retire-water45-legacy.py`, `browser-video-capture.mjs`. Este último captura píxeles reales del navegador con una rejilla temporal acumulada para impedir deriva de la grabación. Los drivers comunes `check-airport43.mjs` y `review-airport-video.mjs` se amplían sin duplicar el motor de pruebas. |
| Generadores/inventarios | `scripts/build-manifest.mjs`, `prepare-phase4-art.py`, `compose-phase4-audio.py`, `measure_workspace.py`; inventarios existentes en `public/data/`, `docs/assets/` y `docs/animation/`; prompts históricos retirados solo para Agua sustituida. |
| Pruebas | `tests/unit/water45.test.ts`, `tests/airport43.spec.ts`, `phase2.spec.ts`, `phase4.spec.ts`, `phase4-regression.spec.ts`: integridad, ocho victorias alternadas, tres acciones en cada obra, caché estricta, errores de carga, móvil emulado, pausa, movimiento reducido y doble clic real. |
| Documentación | `docs/ASSETS.md`, `MANTENIMIENTO.md`, `docs/missions/WATER.md`, `MISSION_DESIGN.md`, y `docs/water45/`: brief, auditoría previa, dirección, plan, prompts/procedencia, fuentes, calibración, revisión, bajas e informe. |

Las ocho bajas verificadas constan con SHA256, bytes y motivo en `RETIRED.json`: PNG/WebP de `water-landscape` y `water-kit`, `game-water.wav`, `RuralWorld.ts`, `ModularView.ts` y `mission-layouts.ts`. Total6.813.651bytes. Se retiraron después de una partida real ganada del reemplazo. El script es idempotente y exige esa evidencia.

Se conservan las270 poses y sus herramientas por imports activos del inspector, vista previa y diagnóstico; maquinaria, ambiente y personal heredados por el mundo de diagnóstico; medallas compartidas y `sfx-water.wav` por consumidores vigentes, incluido el puente. Las fuentes/atribuciones y los31 originales conservan su contenido. No se redujeron resolución, fotogramas o fluidez para ahorrar espacio.
