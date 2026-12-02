# Fuentes canónicas del aeropuerto

`master.png` fija la composición y sirve a la tarjeta del selector. `key-0.png` es el terreno inicial; `key-1.png` a`key-6.png` son estados de referencia. La secuencia seleccionada, con45 fuentes distintas, está en `docs/airport43/PRODUCTION_PLAN.json`; las tres escenas `inauguration-*` incorporan los mismos pasajeros y señalero sin pintar un avión.

Cinco hojas `aircraft-{ground,rotate,climb,away,far}.png` contienen20 poses enteras del avión. `aircraft-reference.png` es un recorte técnico del avión del maestro, para conservar identidad durante la autoría. `medal.png` es la medalla exclusiva. No hay variantes descartadas ni respaldos en este directorio.

Arte producido con ImageGen integrado. Prompts seleccionados, referencias y procedencia por archivo en `docs/airport43/GEN_*.json`; los rechazos conservan solo su hash y motivo. Los originales oficiales de Hormigón y sus derechos prevalecen; no se ha generado otro protagonista ni atribuido una aprobación institucional.

Los publicadores `scripts/prepare-airport43.py --final-reviewed` y `scripts/prepare-airport-flight.py` generan WebP sin pérdida y manifiestos verificables en `public/assets/airport43/`. La calibración de rutas y ruedas se reproduce con `scripts/calibrate-airport-flight.py`. No ejecutar generadores históricos para restaurar el aeropuerto modular retirado. La adaptación de escenas a1920×1080 no añade detalle nativo; las dimensiones originales se documentan por fuente.
