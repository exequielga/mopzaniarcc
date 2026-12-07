# Etapa 05-A — Pulido de presentación con arte existente

Base revisada: master de GitHub, árbol ecdf5196af4bd1b378c36a8925d9c953d6ab6569; requiere corrección 01 y conserva las modificaciones 02–04. Este bloque no pretende completar la producción de nuevas ilustraciones A.2 ni certificar visualmente todos los dibujos.

## Cambios

- Puente y aeropuerto: reutilizan el mismo encuadre panorámico del dibujo final que carretera y agua. No se alteran cinematográficas, trayectoria de aeronave, orden de etapas ni POST_RENDER. El encuadre no es una animación de escala del personaje.
- En el resultado de las obras, los trabajadores se registran una vez en la composición de resultados. El caminante C reproduce su clip original de reposo de cuatro dibujos, no una marcha en el sitio. Sus sombras mantienen el punto de apoyo. A/B conservan los gestos existentes, o una pose estática con movimiento reducido.
- Hormigón: la celebración de 16 dibujos se reproduce una vez y mantiene el último dibujo completo. Si la ronda está incompleta, conserva el reposo en lugar de celebrar. Con movimiento reducido se selecciona la pose final o inicial correspondiente sin iniciar la animación. No se altera la visibilidad del actor, de modo que la ceremonia de Agua conserva su actor propio. No se modifican el canasto, la geometría, la temporización de captura, ni la progresión.
- Herramienta de hojas de contacto: `node scripts/review-artistic05.mjs` genera `docs/evidencias/artistic05/revision.html` usando archivos originales locales, sin duplicar imágenes. Abrir con el navegador. Permite revisar las poses compartidas, 195 escenas, ceremonia de agua y vehículos. No equivale a reproducción visual real ni aprobación artística.

## Validación local

Ejecutar `npm run typecheck`, `npm test`, `npm run build`, `npm run test:e2e`. Revisar cada obra mediante controles reales. Comprobar que la panorámica no se corta, que no tapa los botones, que no hay trabajadores caminando en el sitio, que los 117 dibujos de Agua y los 195 cuadros cinematográficos permanecen intactos, que una ronda fallida no otorga medalla y que la Gran Victoria aparece una vez. Comprobar también pantalla horizontal, movimiento reducido y reinicios. Mantener pruebas de integridad existentes. Revisar diferencias con `git diff` antes de cualquier commit.

## Pendiente de producción artística

No se han generado nuevos dibujos: los saltos/baile reales, anatomía y fotogramas intermedios de maquinaria y cinematográficas requieren revisar las hojas de contacto y la ejecución del juego. No simularlos con piezas, escalado, interpolación o fotogramas repetidos. No se ha ejecutado el proyecto completo con Phaser en el entorno de preparación; las comprobaciones aisladas no son aprobación visual.
