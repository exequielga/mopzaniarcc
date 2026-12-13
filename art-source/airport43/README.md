# Fuentes canónicas del aeropuerto

`master.png` se conserva como referencia histórica de arquitectura y como entrada indirecta de los prompts de construcción; su avión incrustado no es una referencia vigente ni se publica. La tarjeta del selector reutiliza directamente el WebP canónico de `inauguration-03.png`, sin otra copia raster. `key-0.png` es el terreno inicial; `key-1.png` a`key-6.png` son estados de referencia. La secuencia seleccionada, con45 fuentes distintas, está en `docs/airport43/PRODUCTION_PLAN.json`; las tres escenas `inauguration-*` incorporan los mismos pasajeros y señalero sin pintar un avión.

`medal.png` es la medalla exclusiva. El avión reemplazado se retiró tras comprobar cargadores, claves interpoladas, manifiestos, autoría y pruebas; inventario con hashes en `docs/phases/06b-retired-aircraft.json`. Su fuente canónica actual es `art-source/aircraft06b/a320-production.blend`, con geometría original, licencia, receta y calibración en esa misma carpeta.

Arte producido con ImageGen integrado. Prompts seleccionados, referencias y procedencia por archivo en `docs/airport43/GEN_*.json`; los rechazos conservan solo su hash y motivo. Los originales oficiales de Hormigón y sus derechos prevalecen; no se ha generado otro protagonista ni atribuido una aprobación institucional.

`scripts/prepare-airport43.py --final-reviewed` reproduce las escenas. Los scripts `fetch-aircraft06b.py`, `render-aircraft06b.py` y `pack-aircraft06b.py` reproducen las 104 poses del nuevo avión ilustrado y sus atlas sin pérdida; instrucciones en `art-source/aircraft06b/README.md`. No restaurar generadores históricos retirados. La adaptación de escenas a1920×1080 no añade detalle nativo; las dimensiones originales se documentan por fuente.
