# Agua5.2-A.2: estado real

La ampliación artística sigue pendiente de integración y validación. Las propuestas de intermedios no se publican ni forman parte del recuento del juego. Se rechazaron la primera preparación del salto por continuidad insuficiente, el primer llenado por heredar la tercera mano y el ciclo de agua por alterar la relación visual entre el cuerpo y la llave. Los demás candidatos permanecen en revisión; no se consideran aprobados por reproducirse sin errores.

## Corrección solicitada: tercera mano

Aplicada exclusivamente a `child-005`, `child-012`, `child-013` y `child-014`. Cada imagen muestra una mano en la válvula y otra unida al antebrazo sosteniendo el vaso; se retiraron los dedos sueltos a la izquierda. La hoja `child-00` conserva exactamente las otras cinco celdas originales. Las otras113 poses mantienen sus hashes RGBA.

Fuentes canónicas: `art-source/water45/child-00.png` y `child-fill-{low,mid,high}.png`. Publicación WebP sin pérdida en `public/assets/water45/`. No hay copias antiguas como respaldo. Prompts completos en `GEN_child-*.json`; procedencia, regiones y SHA anteriores/nuevos en `CORRECTIONS.json`. La revisión visual y la comprobación de regiones se complementan: el detector local de color no certifica automáticamente toda la anatomía.

`ORIGINAL_POSES.json` conserva únicamente las huellas de las117 poses anteriores para verificar cambios puntuales; no es una copia del manifiesto. La referencia histórica de1008 archivos no se modifica. Las pruebas verifican todos ellos y exigen exactamente las ocho excepciones de fuente/publicación documentadas.

Regeneración técnica desde fuentes actuales:

```powershell
python scripts/prepare-water45.py --actors-only
node scripts/build-manifest.mjs
python scripts/verify-water45.py
npm run typecheck
npm test
npm run build
npm run test:e2e
```

No ejecutar nuevamente el aplicador temporal de corrección: exige los SHA anteriores y ya cumplió su función. No se cambian reproductor A.1, reglas, controles, audio, menú, construcciones ni otras misiones. Continúan84 dibujos de Hormigón,21 del niño,12 de comunidad y60 escenas de construcción de Agua. Las evidencias reales y resultados están ignorados bajo `docs/evidencias/water52a2/`; no se declara terminada A.2 ni se inicia A.3.
