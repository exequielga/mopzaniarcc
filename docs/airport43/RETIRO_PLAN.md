# Referencias verificadas antes del retiro

Auditoría de solo lectura de cargadores, rutas interpoladas, manifiestos, generadores, pruebas y calibraciones. Se retirarán al integrar el sustituto los seis archivos `public/assets/production/fase4/{airport-landscape,airport-kit,aircraft}.{png,webp}`:7693651bytes, seisSHA distintos, ajenos a los35originales oficiales. Hasta que el reemplazo esté operativo se conservan.

Actualizar primero: AIRPORT_MISSION, MissionWorldFactory, MissionLoader, src/phase4-art.ts, public/data/phase4-art.json, los tres manifiestos(public/data/asset-manifest.json,docs/assets/ASSET_MANIFEST.json,docs/animation/ASSET_MANIFEST.json), scripts/prepare-phase4-art.py(solo specs/recortes aeropuerto) y docs/phases/phase4-prompts.json. Retirar solo airportLayout de mission-layouts.ts. La implementación AirportWorld se sustituirá, sin conservar una segunda implementación modular.

Trampa relevante: build-manifest.mjs conserva previous.entries fuera deART. Debe impedir explícitamente que se reincorporen los tres IDs retirados. Registrar bajas con hash/motivo en docs/audit/deletion-plan.json y su clasificación; verify-cleanup.py no debe aceptar desapariciones sin documentar. Las menciones en auditorías/baselines son históricas y no deben reescribirse como si nunca hubieran existido.

Conservar: road-machinery,secondary,powerups,recognitions4,props,machines,excavator-parts,crane-parts,ambient,sky,andes,ground, atlasHormigón,catálogo,fuentes,audio común,licencias y calibraciones. La medalla antigua forma parte de un atlas compartido por varias obras y se conserva aunque cambie la medalla elegida para aeropuerto. RuralWorld,ModularView,RoadMachinery y layouts carretera/agua siguen activos.

El audio game-airport.wav tiene dependencias interpoladas; solo retirarlo tras conectar explícitamente la música compartida y actualizar el generador correspondiente. Se mantiene constructionDuration lógico8000, con reloj de película12900 y guardia de dibujo final; no hay motivo para alterar ConstructionSystem protegido ni MissionValidator por ese tiempo físico.

Pruebas a reforzar: aeropuerto listeners1, etapa lógica7, components vacío,45fotogramas en orden, tres acciones accionadas y operaciones del primer vuelo. Mantener pérdidas/reinicios, comparación tras calentamiento, carga local, controles, pausa, medalla y alternancia. No borrar aserciones de resultados/reglas para ocultar fallos.
