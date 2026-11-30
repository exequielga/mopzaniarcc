# Fase 02 — motor arcade, animación y mundo dinámico

## Entrega acumulativa

Partida de **60 segundos activos** sobre la reconstrucción visual de Fase 1. El proyecto permanece en el repositorio activo. Se implementaron controles, animación articulada por fotogramas, objetos, captura por boca de canasto, puntuación, combos, requisitos, pausa, finalización, reintento y récord anónimo. No se hicieron commits, push ni despliegues.

La instrucción de Fase 2 llegó durante la integración artística y autorizó expresamente continuar. Las imágenes originales del personaje y los recursos aportados se conservaron. El informe histórico inicial y sus capturas no se presentan como el aspecto actual.

## Funcionamiento

Tras ¡JUGAR!, una cuenta 3–2–1 inicia reloj y generación. Flechas/A-D, ratón, arrastre relativo y botones laterales controlan aceleración, frenado y límites. El arrastre no coloca al personaje directamente bajo el punto del primer toque. Los objetos tienen movimiento decorativo separado de su avance de caída.

Un pool fijo de 28 objetos evita altas/bajas constantes. Las llegadas se planifican antes de calcular la aparición: siete carriles, semilla, distancia entre llegadas alcanzable según velocidad y oportunidades de las cuatro categorías. En cien semillas de prueba se verificó un mínimo de cuatro oportunidades por grupo.

La abertura del canasto tiene coordenadas por fotograma. La detección barrida considera la trayectoria del objeto y el movimiento relativo de la boca. Cada ID se consume una vez y el objeto se devuelve al pool. Un registro de diagnóstico de solo lectura permite verificar IDs únicos y la suma de deltas de puntuación, sin fabricar capturas ni modificar el juego.

Reglas configuradas en `public/data/gameplay.json`: correcto 100×combo, distractor −50 con mínimo cero, estrella 300, umbrales 3/6/10/15 y objetivos 2/2 por grupo. La estrella no añade requisitos. El archivo `game.json` original permanece intacto para trazabilidad.

La pausa detiene reloj, objetos, personaje, ambiente y efectos. Al perder foco/visibilidad se exige reanudación explícita. Las flechas quedan disponibles para manejar con teclado los sliders de audio durante pausa. La preferencia de sonido y movimiento reducido y el récord usan claves locales propias; no se solicitan datos personales.

## Animación y mundo

Se generaron 118 poses diferentes para los catorce clips pedidos y se empaquetaron en ocho atlas. Carrera, inicio, frenado, giro, captura, bonus, golpe, recuperación, saludo y celebración tienen poses reales. La máquina de estados evita reinicios por frame, respeta prioridades y permite seguir desplazándose durante reacciones. La cadencia de carrera se adapta a velocidad.

El canasto está dibujado sujeto por las manos. El distintivo del casco se sincroniza desde el propio atlas para mantener la disposición de sus colores al mirar a izquierda. La herramienta `?dev=animations` permite comprobarlo y revisar frame a frame, velocidad, pivote, baseline e hitboxes. Ver [guía](../animation/ANIMATION_GUIDE.md) y [producción](../animation/ASSET_PRODUCTION.md).

El escenario compone cielo, cordillera, bosque, agua, componentes de obra, maquinaria, terreno y primer plano. Hay corriente/reflejos desplazados, parallax moderado, vegetación, camión y brazo/cable-gancho de grúa con pivotes separados. El modo reducido desactiva movimiento ambiental y emisiones decorativas. El motor reutiliza partículas y doce rótulos flotantes con límites.

## Representación institucional

Se distinguen objetos lúdicos, antecedentes y roles institucionales. La inscripción no equivale a adjudicación. El HUD refleja progreso independiente; al completar los cuatro grupos emite un evento de integración una sola vez.

**Durante toda la ronda el puente permanece en estado 0.** No se muestran sello de inscripción, contrato, adjudicación ni construcción efectiva. Esas secuencias corresponden a Fase 3 y no se han iniciado. La estructura terminada que aparece en el menú representa el objetivo ilustrado de la experiencia.

## Validación y evidencias

Los comandos y resultados finales están en [FASE_02_TEST_RESULTS.md](../testing/FASE_02_TEST_RESULTS.md). Se verificó producción en `/mopzania/`, carga local, ausencia de solicitudes externas en los recorridos protegidos, errores/reintento, resize, teclado, ratón, táctil por protocolo real de Chrome, foco, pausa, audio y diez reinicios sin crecimiento de listeners.

Se grabó una ronda completa en tiempo real, sin acelerar el reloj ni inyectar aciertos. Un conductor E2E movió el ratón hacia los objetos realmente visibles. Se verificaron 60.000 ms activos, cuatro grupos 2/2, puntuación positiva, IDs de captura únicos y reinicio a cero. El rendimiento observado está en [performance.json](evidence/phase-02/performance.json); no es una certificación del equipo físico de MOPzania.

Evidencia del build real:

- [Partida completa](evidence/phase-02/full-round.webm).
- [Catálogo animado](evidence/phase-02/animation-catalog.webm).
- [Partida y HUD](evidence/phase-02/gameplay-1280x720.png).
- [Pausa](evidence/phase-02/pause.png), [táctil horizontal](evidence/phase-02/touch-844x390.png), [final](evidence/phase-02/round-finished.png).
- [Inspector](evidence/phase-02/animation-lab.png) y [distintivo mirando a izquierda](evidence/phase-02/left-helmet.png).
- Muestras decodificadas de los vídeos en `evidence/video-review/`, con cambios reales de fotograma.

## Cambios principales

`src/gameplay/`, `src/animation/`, `src/entities/`, `src/systems/`, `src/components/GameHUD.ts`, `src/scenes/GameScene.ts`, `Preload.ts` y `AnimationLab.ts` incorporan el motor y sus herramientas. `Menu`, `Boot`, `BridgeWorld`, la interfaz y estilos se adaptaron al juego. `public/data/gameplay.json`, `animations.json` y `asset-manifest.json` documentan configuración y recursos. Se añadieron pruebas Vitest/Playwright, scripts reproducibles, documentación y evidencias. `CHANGELOG.md` detalla la evolución.

## Límites y revisión pendiente

- El arte generado está integrado como candidato, con origen y estado documentados. La fidelidad oficial y el acabado comercial requieren revisión artística e institucional; no se autodeclaran aprobados.
- No se realizó piloto presencial con niños ni verificación de comprensión en cinco segundos. Tampoco se certificaron altavoces físicos, equipo de quiosco, Safari o Firefox. El táctil probado fue emulado mediante eventos reales de Chrome, no un dispositivo físico.
- La música y SFX se verificaron técnicamente; su valoración auditiva con público permanece pendiente.
- Los nuevos recursos de reloj, escudo e imán no tienen mecánica activa en Fase 2. No se introducen como poderes funcionales.
- El aviso Vite del tamaño del chunk Phaser se conserva; el build pasa. Las fuentes PNG y frames de producción se mantienen para esta entrega acumulativa, aunque no se descargan durante la partida.

Entregar para revisión del usuario y detenerse antes de Fase 3 o publicación.
