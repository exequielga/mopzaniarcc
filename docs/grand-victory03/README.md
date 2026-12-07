# Gran victoria de Chile · etapa 03

Requiere los parches 01 y 02. Se recomienda aplicar también la corrección 02.1 y verificar las pruebas antes de publicar. El instalador conserva modificaciones ajenas y comprueba las anclas exactas de integración; no cambia el historial ni las referencias históricas del menú.

## Comportamiento
- Después de la victoria real, cuando `ProgressionSystem.record` desbloquea por primera vez `guardian` y están completadas las cuatro obras, aparece un diálogo con cuatro capítulos de aproximadamente 3 segundos de exposición activa cada uno. La medalla de la misión y los resultados normales permanecen debajo.
- La secuencia se puede pausar, avanzar, retroceder, seleccionar por capítulo o saltar al reconocimiento final. El tiempo de carga de una imagen no cuenta como exposición; los fallos de imagen no bloquean el acceso manual. En movimiento reducido se inicia directamente en la medalla general; la animación del personaje queda estática.
- Se reutilizan los cuatro fondos terminados, las medallas existentes y las doce poses completas de celebración de Hormigón del menú A.1 (10 FPS, una sola reproducción, último dibujo mantenido). No hay imágenes nuevas, interpolación de cuerpo, ni nueva película de construcción. La música es la que ya reproduce la escena anfitriona, sin pistas adicionales.
- Desde Mis medallas, `VER GRAN VICTORIA` permite repetirla después de completar las cuatro obras. Cerrar devuelve al pasaporte; no escribe almacenamiento, no concede reconocimientos ni modifica récords. Cerrar desde una victoria devuelve a resultados. Se limpian RAF, eventos, diálogo y carga del atlas al salir de escena; el atlas se solicita solo al llegar al final.
- Las ilustraciones se referencian por rutas verificadas en la rama master ecdf5196. No se duplican recursos ni se alteran los dibujos.

## Comprobaciones locales
`npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e -- tests/grand-victory03.spec.ts` y `npm run test:e2e -- tests/airport43.spec.ts` (esta última incluye ocho victorias reales y puede ser larga). Ejecutar todas las E2E antes de publicar. Probar también en un teléfono/tablet físico. Las pruebas del pasaporte con fixtures solo verifican lectura y presentación, no representan victorias reales. La prueba de ocho rondas verifica el desbloqueo automático en una victoria auténtica y que no se repita en las siguientes.
