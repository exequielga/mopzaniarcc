# Avión de pasajeros ilustrado de MOPzania

`a320-production.blend` es el modelo editable canónico: geometría exterior, materiales de pintura y tinta, cámara, luces, rig y claves de animación. Abrir con Blender 4.5.3 LTS. La geometría original y sus avisos se conservan en `source/`, fijados por commit y SHA-256 en `SOURCE.json`. La licencia de geometría y derivados es GPL versión 2; texto original en `source/LICENSE`, atribución y cambios en `public/assets/airport43/CREDITS-aircraft06b.txt`.

El acabado es ilustrado, con sombras pintadas, blanco/azul y contornos azul marino. No aplicar un acabado fotorrealista o metálico que rompa el estilo del juego. Las 104 poses completas mantienen 9.916 ms; `TIMING.json` contiene la receta temporal, `CALIBRATION.json` las dimensiones, proyección, contactos y hashes. El navegador solo utiliza atlas RGBA sin pérdida.

Desde la raíz del repositorio:

1. `python scripts/fetch-aircraft06b.py` obtiene los archivos originales fijados y verifica sus hashes.
2. Ejecutar Blender 4.5.3 LTS con `--background --factory-startup --python scripts/render-aircraft06b.py`. Los renders temporales quedan en `.cache/aircraft06b/renders/`; se reconstruye el mismo archivo `.blend`.
3. Con Pillow 11.3.0 disponible, ejecutar `python scripts/pack-aircraft06b.py`. Verifica cada píxel visible y el alpha al recortar únicamente padding transparente; verifica la decodificación exacta de cada WebP. Produce ocho atlas, el manifiesto y la calibración.
4. `node scripts/build-manifest.mjs`, `npm test` y `npm run build` actualizan y verifican la distribución.

La distribución incluye esta carpeta completa en `source/aircraft06b/`, más los tres scripts en su subcarpeta `scripts/`. Para reconstruir desde esa oferta de fuentes, colocar su contenido de autoría en `art-source/aircraft06b/` de un checkout de MOPzania y los scripts en la carpeta raíz `scripts/`; no incorporar renders temporales a Git. El modelo `.blend` también puede editarse directamente sin descargar herramientas ni mallas adicionales.

Las fuentes de construcción del aeropuerto siguen en `art-source/airport43/`. No restaurar el avión anterior: su retiro verificado se documenta en `docs/phases/06b-retired-aircraft.json`.
