# 06-B — Arcade Experience, Living Worlds & Aircraft Remaster

Estado: implementación y validación en curso. Base `e98b80c`, árbol limpio al comenzar. Sin commits, push ni despliegues.

## Auditoría y referencia

Se confirmó en ejecución y en `GameScene.showResults` que la rama arcade recibía `presentResults` antes de separarse del modo tradicional. La composición tradicional cambiaba viewport, escena, personajes y sombras; restaurar únicamente la cámara no resolvería el origen.

La referencia local `docs/evidencias/06b/before/` recorrió cuatro obras, accionó doce botones y llegó a `won`. El observador de Grand Victory perdió la primera pose entre sondeos y la aserción de captura quedó fallida; no se cuenta como aceptación verde. Se conservan los píxeles y el diagnóstico reales. Se sustituyó el sondeo de esa pose por observación de las escrituras efectivas del canvas, manteniendo la exigencia de doce poses. El conductor prioriza categorías pendientes mediante controles ordinarios; no modifica la partida.

## Transición arcade

`ArcadeStagePresentation` observa la etapa ya consolidada, sin autoridad sobre puntuación o avance. La rama arcade llama a `presentArcadeTransition` y conserva el encuadre y los actores finales. La tradicional conserva `presentResults`. Se retiró el panel azul anterior.

La presentación incorpora medalla canónica, contador de puntos, recorrido de cuatro obras, tres vidas siguientes, ilustración de la próxima misión y salida. La cuarta etapa conduce a Grand Victory. El reloj de presentación se actualiza con tiempo activo de escena; no usa temporizadores independientes.

## Feedback compartido

`ArcadeEventPresentation` centraliza prioridad, intensidad, duración, zona y cue. `ArcadeFeedback` conserva una sola notificación, reinicia su animación únicamente al aceptar un evento nuevo y mantiene sus límites de instancias. Los eventos especiales dejaron de duplicarse en PowerUpHUD. El récord arcade compara el total real acumulado. El cierre permite ver Equipo completo sin admitir nuevas capturas.

Se conservan umbrales, valores, multiplicadores, generación y reglas. Los efectos flotantes usan los cambios exactos del marcador. El tic final varía únicamente la velocidad del efecto, manteniendo música y ganancias de los canales.

## Ambientes

`LivingWorld` asume el ciclo de vida de `LivingWorldH2`, también en Showcase y exhibición. Se retiraron nubes duplicadas, ondas de puntos y hojas dibujadas redundantes. Los perfiles distinguen colección, validación, construcción, ceremonia, celebración, resultados y transición arcade.

`LivingArtwork` es un auxiliar de render del mismo sistema, sin reloj, RNG ni autoridad de juego propios. Trabaja sobre regiones recortadas del dibujo activo: corriente del río y movimiento interno de follaje. Las máscaras combinan límites de autoría, materiales y un corredor del río. Reemplaza el color original dentro de la región, mantiene la silueta pintada y no desplaza una segunda copia del árbol ni aplica movimiento a toda la escena. El movimiento reducido desactiva esa deformación y conserva información funcional. La integración visual y el costo todavía deben medirse.

## Investigación de aeronaves

| Candidato | Evidencia consultada | Licencia y acceso | Evaluación inicial |
| --- | --- | --- | --- |
| [Airbus A320 Airliner, Yes](https://sketchfab.com/3d-models/airbus-a320-airliner-757aa190f27a407291187328d7125903) | API pública: 13.220 caras, 7.048 vértices, sin animaciones | CC BY 4.0; descarga marcada disponible, endpoint exige autenticación | No se obtuvo la malla; calidad fina no certificada |
| [A320, manilov.ap](https://sketchfab.com/3d-models/a320-ec28bdee6c944688a19bef31ea33437f) | API pública: 21.265 caras, 11.535 vértices, sin animaciones | CC BY 4.0; endpoint de descarga responde autenticación requerida | No se obtuvo la malla; calidad fina no certificada |
| [IDG-A32X](https://github.com/FGDATA/IDG-A32X) | Geometría AC3D exterior, jerarquía, offsets y render inspeccionados | GPL versión 2; licencia original y avisos conservados; acceso directo | Seleccionado como fuente de autoría reproducible |

Metadatos primarios de los dos primeros: `https://api.sketchfab.com/v3/models/<id>`. Fuente seleccionada fijada al commit `3764d88a8863f2833706fe3abdc89a8b8307581d`; archivos y SHA-256 en `art-source/aircraft06b/SOURCE.json`. Se conserva únicamente el subconjunto exterior requerido, junto con sus documentos originales.

[Dimensiones oficiales del A320ceo](https://www.aircraft.airbus.com/en/aircraft/a320-family/a320ceo): 37,57 m de longitud, 35,80 m de envergadura con Sharklets y 11,76 m de altura. La autoría ajusta puntas y posición del tren bajo carga en geometría 3D y deriva los contactos de los vértices de ruedas. No reutiliza pivotes del avión anterior.

## Autoría y dirección artística

Blender 4.5.3 LTS portátil, checksum oficial verificado: `6b657c8bdd3a7b65b07b9e1ae17eb4be7dd4aa23121da7f3d3354fc2551330a7`. Herramienta de autoría local, sin motor 3D nuevo en el navegador. Scripts: `fetch-aircraft06b.py` y `render-aircraft06b.py`.

La indicación adicional del usuario exige que el avión se vea animado e ilustrado como MOPzania. Se descartó el acabado PBR gris/metálico. La versión integrada usa pintura blanca/azul, sombras pintadas y contornos de tinta, sin reflejos metálicos. Se revisó dentro del aeropuerto y en el vídeo real de la cuarta etapa: rodaje, alineación, carrera, rotación, despegue, ascenso, retracción y salida por la derecha. La revisión visual no equivale a aprobación personal del usuario.

Las 104 poses mantienen el contrato temporal original, almacenado como receta en `art-source/aircraft06b/TIMING.json`. Proceden de un solo modelo, con rodaje, giro, rotación, ascenso, motores y retracción geométrica del tren. Las muestras intermedias están en `.cache/aircraft06b`; no son recursos de producto ni entregables versionados.

El empaquetado conserva los píxeles visibles y antialias de las 104 poses. Normaliza únicamente RGB invisible bajo alpha cero y recorta padding transparente con registro1024×640. Ocho páginas de hasta2048px, 9.196.002 bytes WebP y 114.565.120 bytes RGBA estimados; no se confunde esta estimación con VRAM medida. El coste es superior al avión anterior porque se conserva la resolución y el nuevo dibujo completo. No se añadió una dependencia de ejecución ni un motor3D.

Las ruedas se proyectan desde la malla y se verifican en pavimento con la escala real del renderer; todas las poses comienzan dentro del encuadre y la última termina fuera. Se corrigió el destino de salida derivándolo del borde y pivote de esa última pose: un extremo arbitrario anterior sacaba cuatro vistas demasiado pronto. No se retiraron sus aserciones.

## Verificación ejecutada

- `npm ci`: instalación reproducible,39 paquetes,0 vulnerabilidades. Se liberó antes el proceso de preview que bloqueaba `esbuild.exe`.
- `npm test` y `npm run test:unit`:247 pruebas en45 archivos, aprobadas. Incluyen umbrales reales, prioridad y deduplicación, exactitud de los104 tiempos, dimensiones, integridad, contacto y continuidad.
- `npm run typecheck` y `npm run build`: aprobados; cuatro catálogos de audio verificados. Persiste el aviso conocido de Vite por tamaño de chunk. La grabación ambiental genérica `wind` sigue siendo opcional; no se reemplazó por audio sintético.
- Una partida completa de preview, con controles ordinarios y12 clics de construcción, llegó a `won`, mostró las104 poses del avión y las12 de Grand Victory, conservó progreso tradicional y sumó las cuatro etapas exactamente. Resultado en `docs/evidencias/06b/after/validation.json`. Después de esa captura se extendió el cierre de Equipo completo para terminar su animación antes de validar; la suite final debe comprobar ese ajuste.
- Cuatro vídeos ambientales de74–75 segundos:32s de fondo inicial, pausa por botón y secuencia completa de construcción/inauguración.45/45/60/45 escenas y cero errores de consola. Las parejas de capturas muestran cambio dentro de río, follaje, cultivos, pastizales y banderas; no dependen solo del movimiento de partículas. `docs/evidencias/06b/living/MEASUREMENTS.json` documenta los píxeles observados. Sus FPS se tomaron compartiendo GPU con otros casos: no son un benchmark aislado ni una certificación de dispositivo físico.
- Se retiraron28 archivos reemplazados,11.092.216 bytes de archivos presentes, tras revisar cargadores, claves interpoladas, manifiestos, pruebas y las referencias de autoría e históricas. Incluye el maestro WebP anterior, cuyo avión incrustado permanecía en las tarjetas. Selector, presentaciones, resultados y Grand Victory reutilizan ahora el WebP final existente, sin pintar otro avión ni duplicar el raster. El maestro PNG sigue como referencia de arquitectura de los prompts originales, con motivo documentado y fuera de publicación. Inventario con SHA-256 en `06b-retired-aircraft.json`. La prueba histórica de preservación verifica los hashes de retiro y la ausencia de esos archivos; mantiene intacta la comprobación de los demás medios.

El mundo comparte un propietario, relojes activos y disposición. No se añadieron radar ni manga de viento ajenos a la composición. Trabajadores, maquinaria y tránsito siguen sus superficies y secuencias canónicas; no se inventó circulación sobre una carretera sin construir. La aeronave ambiental reutiliza el nuevo atlas a escala de cielo, después de terminar el vuelo protagonista. La fuente editable GPL y sus scripts se ofrecen en `dist/source/aircraft06b/`, sin cargarse en una partida.

## Validación pendiente

- Revisar encuadre, actores, medallas, pausa, foco, orientación y salida en las cuatro transiciones.
- Revisar todos los eventos con valores reales y ausencia de duplicados o residuos.
- Completar `npm run test:e2e` bajo `/mopzania/`, además de la comprobación de desarrollo y preview.
- Consolidar comparación de rendimiento, limpiar salidas redundantes y medir las cinco categorías de almacenamiento.

No se declara terminada esta fase mientras queden las comprobaciones anteriores.
