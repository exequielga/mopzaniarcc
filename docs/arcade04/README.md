# 04 — Experiencia arcade

Parche incremental basado en la revisión `ecdf5196af4bd1b378c36a8925d9c953d6ab6569` del repositorio y diseñado para conservar las adiciones independientes de 01–03. No cambia los recursos ni el flujo de resultados. Se instala mediante anclas de código únicas; no sustituye GameScene completo. La instalación rechaza archivos nuevos en conflicto y prepara todas las modificaciones antes de escribir. No se ejecuta Git ni se generan respaldos acumulativos.

## Alcance
- Racha real y multiplicador real visibles mientras haya al menos dos capturas consecutivas. No se modifica ScoreSystem.
- Avisos únicos de equipo completo, requisito, combo, potenciador, protección, marca superada y recta final. Un aviso prioritario puede desplazar otro; no se acumula una cola que tape la partida.
- Puntos flotantes breves: se reutilizan las estrellas y el polvo del sistema existente. Los distractores no disparan la explosión de estrellas de una captura correcta.
- Tiempo restante del potenciador derivado de POWERS y del reloj de juego. No se crean temporizadores paralelos.
- Indicador de tiempo final y ajuste de velocidad musical de 4% durante los últimos diez segundos para la pista ilustrada (WebAudio); se restablece al finalizar. No se modifica el archivo de sonido ni el volumen elegido. Se conservan los efectos sonoros existentes y el control de audio.
- El componente DOM se elimina al terminar la ronda o abandonar la escena. El tiempo de pausa no consume la duración de los avisos, porque su referencia es el reloj activo. El movimiento reducido evita transiciones de color; conserva mensajes y datos.

No modifica dificultad, puntuación, spawns, colisiones, controles, medallas, pasaporte, ceremonias ni sus dibujos completos. Incluye una breve entrada visual de avisos y cuenta regresiva, no transiciones cinematográficas entre escenas ni música nueva.

## Validación local
Desde la raíz del proyecto: `node <ruta>/Instalar.mjs --check`, luego `--apply`. Ejecutar `npm run typecheck`, `npm test`, `npm run build`. Si no hay errores, `npm run test:e2e -- tests/arcade04.spec.ts`. Validar una ronda real con sonido, pausa, orientación y movimiento reducido, y probar las cuatro misiones. El test de navegador se suministra para ejecución local; no constituye evidencia de una partida ejecutada en el juego completo.

La mejora es de presentación y se debe valorar en el contexto gráfico real, especialmente en teléfonos estrechos. No se alteran las referencias históricas de arte.
