# Fase 4.1 · estabilización técnica

Encargo vigente: `phase-4-1-brief.md`, recibido del usuario. Esta entrega corrige la base existente; no crea escenarios, personajes, poderes, progresión ni arte definitivo. La reconstrucción artística de Fase 4.2 y la Fase 5 no se iniciaron. No se hicieron commits, push o despliegues.

Se conserva el juego completo con cuatro obras, sesenta segundos activos, captura mediante canasto, puntuación, requisitos, poderes existentes, inscripción simulada, adjudicación independiente y construcción. Se normalizaron los dibujos actuales y se centralizó la pausa del mundo. La versión es 0.4.1; la aprobación artística e institucional permanece pendiente.

Abrir **http://127.0.0.1:5173/** mientras esté activo Vite, o ejecutar `INICIAR_JUEGO.bat` desde la raíz. El iniciador comprueba Node ≥22.12 y las versiones instaladas; instala dependencias faltantes, espera respuesta del servidor y abre el navegador. Conserva la consola del servidor mientras se juega. También se puede usar `npm install` y `npm run dev`. La compilación está en `dist/` y debe servirse por HTTP, no abrirse mediante file://.

Resultados técnicos y límites: `TEST_RESULTS.md`. Causas y solución: `ROOT_CAUSE_ANALYSIS.md`. Auditoría de los 270 fotogramas: `ANIMATION_AUDIT.md`. Prueba de pausa: `PAUSE_VALIDATION.md`. Los vídeos íntegros y estados medidos están en `evidence/after/`; la versión inicial y sus dibujos permanecen en `evidence/before/`.

Las obras disponibles son Un puente para Chile, Caminos que conectan, Agua para todos y Chile desde el aire. Las cuatro se habían grabado con éxito en Fase 4 antes de esta estabilización. La regresión actual diferencia esas pruebas históricas de las nuevas rondas y reinicios; no se atribuye a la corrección técnica una aprobación del acabado comercial.

Archivos de motor modificados: GameScene, HormigonAnimationController (diagnóstico), manifest, AudioSystem y BridgeWorld. Nuevos módulos: WorldPauseSystem y worldSnapshot. Producción técnica: pack-animations, animation_geometry, audit-animation, annotate-badges y calibrate-baskets; atlas, frames, contactos y manifiestos regenerados. Se ampliaron las pruebas de estabilización, reproducción de vídeo y conteo de listeners, además del empaquetador y el iniciador. Las fuentes de ilustración y referencias originales se conservaron.

Al concluir la verificación se detiene el desarrollo y se espera la revisión del usuario. Esta entrega no autoriza la siguiente etapa.
