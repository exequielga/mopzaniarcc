# 02 — Mi Pasaporte de Obras

Base revisada: árbol `master` de MOPzania `ecdf5196af4bd1b378c36a8925d9c953d6ab6569` (0.5.2-a.1). Compatible por diseño con el parche 01: no se reemplaza el reproductor, los controladores de entrada, `GameScene`, el almacenamiento ni la lógica de reconocimientos modificada por 01.

## Cambios
- Botón Mis medallas en el menú y en el selector de obras.
- Diálogo nativo adaptable, con colección de cuatro obras, cuatro logros adicionales y Guardián de las Obras de Chile; nueve medallas en total.
- Los logros de las obras y el gran reconocimiento se derivan del conjunto de obras completadas; los demás se leen de las insignias guardadas. No se migran ni escriben datos al consultar el pasaporte. No hay cuentas, telemetría ni backend.
- Récords por obra/dificultad: guion para nunca jugado, cero para una marca real de cero puntos. Los récords no significan que se haya ganado una obra.
- Selección de dificultad y acceso directo a cualquiera de las cuatro misiones disponibles usando MissionLoader y la ruta de salida existente.
- Se reutilizan las cinco imágenes/atlas originales. No hay imágenes, audio o fuentes nuevas ni nuevas dependencias.
- Escape y cierre restauran el foco; la salida limpia el diálogo y sus eventos. Los botones son táctiles y operables por teclado. El diálogo no modifica el juego en curso.

## Validación del proyecto
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`.
Pruebas específicas: `npm run test:unit -- tests/unit/passport02.test.ts` y, después de compilar, `npm run test:e2e -- tests/passport02.spec.ts`.
La prueba de lectura utiliza un fixture explícito de almacenamiento QA, no inyecta puntajes durante una partida ni declara victorias. La prueba de lanzamiento verifica la misión y dificultad seleccionadas. El guardado real sigue a cargo del juego existente.

La compilación completa, las pruebas con Phaser y el piloto físico en dispositivos reales quedan a cargo del entorno local. No hay commits ni despliegue automático.
