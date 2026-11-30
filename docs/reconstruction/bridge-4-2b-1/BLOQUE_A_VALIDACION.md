# Bloque A — catálogo y aprendizaje

Estado: implementado y verificado técnicamente en el juego. Valoración artística personal y evaluación humana de comprensión pendientes.

- `npm run typecheck`: correcto, TypeScript estricto.
- `npm test`: 56/56 pruebas, siete archivos. Incluye integridad del menú conservado, colisión, puntuación, pausa y validación del catálogo.
- `npm run build`: correcto. La advertencia de tamaño del paquete Phaser permanece; no es un error de compilación.
- Chrome/Playwright: 13 casos distintos de tutorial y menú con resultado final correcto. Primer intento: 12 correctos y un fallo táctil por el diálogo fuera del encuadre. Se corrigió el ajuste a pantalla; repetición de los tres casos afectados: 3/3 correctos. Los JSON de ambos intentos se conservan en `evidence/block-a/`.
- Tutorial real en tres pasos, práctica de captura y evasión, salida con Escape, omisión, entrada a partida, regreso al menú y segunda entrada sin repetir el tutorial: probados. Práctica completada con ratón, aproximadamente 6 segundos; flujo comprobado hasta movimiento real en partida. No hubo inyección de colisiones, puntos ni reloj.
- Ajuste de diálogo: verificado a 1280×720, 1920×1080 y 844×390. Se revisaron las capturas finales, con las cuatro tarjetas y los controles dentro del encuadre.
- `node scripts/check-education42b1.mjs`: ronda real de 60 000 ms activos, 74 548 ms hasta resultados, semilla 42, requisitos completados, 7000 puntos, las cuatro explicaciones de primera captura observadas, iconos de resultados idénticos al catálogo, errores de navegador vacíos.

El catálogo local contiene 13 objetos y define identidad, explicación, clasificación, recurso, asociación, sonido y referencia a la puntuación de la configuración vigente. No se modificaron reglas de ScoreSystem, colisión, dificultad ni duración de la ronda. La práctica utiliza MovementSystem y crossesBasket reales; no inicia la sesión ni suma puntos.

Las nuevas imágenes completas están en `art-source/bridge42b1/` y sus WebP en `public/assets/bridge42b1/items/`. Las fuentes anteriores se conservan. Las ocho ilustraciones nuevas reemplazan su representación en las pantallas funcionales; las imágenes antiguas quedan como antecedentes, sin ser una segunda representación activa de esos objetos.

Se conservan los problemas conocidos de los bloques siguientes: pausa con pergamino, presencia reducida del protagonista, trabajador C sin casco en poses observadas, suelo de maquinaria y puente por piezas. Este documento aprueba únicamente la comprobación del bloque A; no considera aprobada la versión anterior ni la reconstrucción completa.

Comprensión: revisión interna y protocolo en `COMPRENSION.md`. No se ha realizado todavía una prueba con personas adultas ajenas al Registro ni con niños. No se recopilaron datos personales.
