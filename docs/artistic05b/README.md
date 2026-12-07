# 05-B.1 — Nueva coreografía de Hormigón en resultados

Requiere 05-A. No requiere 06. El modo MOPzania no se modifica ni instala.

## Alcance
- En victoria de puente, carretera y aeropuerto: reemplazar visualmente al héroe con canasto por el personaje completo de celebración y saludo, reutilizando las poses ya existentes del menú A.1 (12 + 16). Termina en la última pose, sin reiniciar indefinidamente.
- Agua Potable Rural mantiene su ceremonia específica y su héroe. Si el héroe original ya está oculto o falta un atlas, se conserva el comportamiento anterior.
- Mismo punto de apoyo en el suelo, escala constante 0.64 (aproximada para igualar la altura de la versión con canasto). No se cambia la física ni la geometría del canasto. El sprite original se oculta únicamente después de crear el actor de resultados. El actor se destruye con el jugador. Movimiento reducido: una pose fija.
- Reutilización de claves y rutas canónicas de los atlas del menú; dos atlas de 2048x1536 y 2048x2048 (aprox. 28 MiB RGBA en total, no una medición de memoria GPU). No agrega archivos de arte ni modifica los existentes. Carga junto con los actores compartidos. La liberación del menú existente sigue siendo válida.

## Límites
Esta es una nueva secuencia en resultados, no nuevos dibujos de autoría. No se afirma haber creado salto, baile, nuevas poses de carrera o captura. Las imágenes actuales del menú fueron identificadas por su manifiesto; se inspeccionaron las fuentes de una revisión anterior de celebración y saludo, no la composición real en la compilación actual. La transición de canasto a personaje sin canasto y la escala requieren aprobación visual. Las nuevas poses anatómicas necesitan producción artística y revisión por separado. No se modifican las ceremonias, reglas, validadores históricos, ni archivos de otros parches.

## Validación local
Ejecutar npm run typecheck, npm test, npm run build y npm run test:e2e. Completar las cuatro misiones con controles reales y los tres botones de construcción. Verificar que aparezca un solo Hormigón, que los pies apoyen en el suelo, que se vean las 28 poses en orden, que la pose final permanezca estable, que el resultado incompleto no celebre y que Agua Potable mantenga sus eventos y medalla. Probar pausa/reanudación, orientación, reinicios y movimiento reducido. Medir memoria y tiempos antes/después; si hay problemas, no extender la coreografía a otras fases. No declarar completada 05-B hasta aprobar dibujos nuevos y las pruebas integrales.
