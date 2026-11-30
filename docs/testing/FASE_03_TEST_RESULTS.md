# Pruebas · Fase 3

Línea base anterior: 11 pruebas unitarias y 21 de navegador correctas; informe histórico en `FASE_02_TEST_RESULTS.md`.

Validación final: `npm ci` instaló 39 paquetes, auditó 40 y reportó cero vulnerabilidades. `npm run test` pasó 19 pruebas. `npm run build` pasó TypeScript estricto y Vite. `python scripts/verify-originals.py` verificó los 35 recursos originales byte por byte.

La suite de navegador contiene 24 casos. La ejecución completa pasó 23 y falló la espera de inicio del caso de cancelación; tras esperar explícitamente el estado PLAYING, `npx playwright test tests/phase3.spec.ts -g cancelar` pasó ese caso (13,3 s). Por tanto, los 24 casos cuentan con ejecución correcta, distribuidos entre la suite y su repetición focalizada; no se presenta como una ejecución unificada sin fallos.

La ronda REAL de 60 segundos recorrió inscripción, adjudicación, construcción única y resultados. La grabación dura 79,08 s incluyendo carga/presentación y capturas. El catálogo real dura 30,12 s y reproduce 21 clips. Chrome decodificó ambos vídeos y comprobó fotogramas distintos. Las 20 rondas incompletas consecutivas pasaron en 47,7 s de ejecución con reloj virtual. La cancelación regresa al menú, elimina el diagnóstico de la escena y reinicia marcador y puente en cero.

Se corrigió el reloj de la herramienta de pruebas: se detiene entre avances para evitar saltos hacia atrás de performance.now. Este ajuste no modifica el reloj del juego. La espera de inicio se basa en estado, no en una demora fija.

Evidencia real: `docs/phases/evidence/phase-03/` contiene ronda grabada, catálogo de 21 clips, etapas, resultados en cuatro resoluciones, controles táctiles, pausa y medición de FPS. El QA expone únicamente una función de lectura cuando se solicita `?qa=1`; no modifica puntuaciones ni adjudica resultados.

La prueba de desenfoque despacha el evento de aplicación; el navegador automatizado emula foco. Quedan pendientes cambios físicos de ventana, equipo de referencia MOPzania, altavoces, dispositivos táctiles reales y revisión institucional. Las simulaciones con reloj virtual se reportan separadas de la ronda en tiempo real.
