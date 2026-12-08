# 05-G — Game Feel & Juice

**Base inspeccionada:** `exequielga/mopzaniarcc`, rama `master`, commit `8f6664acc87afe086a7454464fc309654df0ae87` (versión `0.5.2-a.1`). Compatible por anclas con cambios independientes, incluido el parche de aeropuerto, siempre que no hayan modificado los archivos/anclas requeridos.

## Diseño y alcance

- Los siete perfiles de captura distinguen requisito, extra, estrella, combo, error, potenciador y escudo. El color por categoría es complementario; se conserva el texto y la iconografía existente. No se emiten estrellas ni destellos de premio para un error. El escudo se reconoce como protección, no como penalización.
- Intensidad de combo en los hitos reales 3, 6, 10 y 15. La puntuación y el multiplicador siguen viniendo de `ScoreSystem` y `GameplayConfig`; no se cambian reglas ni sonidos.
- Indicador discreto del potenciador a la altura del suelo, detrás de Hormigón en las cuatro obras ilustradas; se mantiene el dibujo completo del personaje. Los potenciadores conservan la duración y funcionamiento existentes. El HUD muestra color por potenciador y énfasis estático al quedar dos segundos.
- Últimos diez segundos: barra existente, énfasis cromático adicional durante los últimos tres, sin destellos rápidos. Avisos, récord y objetivos siguen gestionados por Arcade04.
- El motor de captura usa dos objetos Graphics permanentes y seis ranuras de ráfagas (máximo 16 partículas conceptuales por ráfaga, 96 simultáneas), con 12 etiquetas reutilizadas y tres carriles de texto para reducir solapamientos. No usa el RNG de partida ni genera texturas nuevas.
- Si hay menos de 42 FPS sostenidos durante 1,4 segundos visuales, se limitan las ráfagas a tres y siete partículas por ráfaga. Se recupera la calidad después de 3 segundos visuales a 55 FPS o más. Esto es un límite de trabajo, no una promesa de FPS.
- Movimiento reducido: sin ráfagas ni desplazamiento de etiquetas; indicador de suelo estático. Alto contraste y pausa global existentes. Los efectos de ceremonia y construcción originales permanecen; se limpian los efectos de captura al cerrar la ronda.
- Las cuatro misiones ilustradas no exponen salto/doble salto en `BridgePlayer`; no se introducen saltos, física ficticia, disfraces ni modificaciones del arte. Se conserva el polvo de pasos sincronizado con la animación, con menor densidad en modo económico.

## Pruebas de aceptación (en el repositorio local)

1. Ejecutar `npm run typecheck`, `npm run test:unit` y `npm run build`.
2. Ejecutar `npm run test:e2e -- tests/juice05g.spec.ts tests/arcade04.spec.ts` con Chrome instalado y el servidor de pruebas configurado. Son partidas reales de 60 s; no se inyecta puntuación ni estado. El test E2E comprueba presupuesto, pausa, estado reducido, mezcla de audio y limpieza al finalizar.
3. Jugar una partida de cada obra y verificar: requisitos con destello breve, estrellas doradas, objetos negativos sin premio visual, escudo claramente positivo, combos en hitos reales, barra de poder y aviso de dos segundos, últimos diez/tres segundos sin parpadeos. La lectura de requisitos y objetos en caída debe seguir clara.
4. Revisar escritorio 1920×1080 / 1280×720 y móvil horizontal 844×390. Activar/desactivar movimiento reducido y alto contraste, pausar durante una ráfaga, cambiar volumen sólo mediante opciones, reiniciar la partida y verificar ausencia de efectos residuales.
5. Completar aeropuerto y otra obra: la secuencia cinematográfica y medallas deben permanecer intactas. Revisar `git diff` antes de confirmar cambios.

## Evidencia y límites

El instalador se prueba con la copia exacta de EffectsSystem y ArcadeFeedback obtenida del repositorio, y un fixture de anclas reales de GameScene. La política visual y los límites se comprueban localmente sin dependencias; la compilación integral con Phaser y las partidas reales en navegador necesitan el árbol completo, dependencias npm y recursos multimedia del proyecto. No se afirma aprobación visual ni rendimiento medido de la partida completa.
