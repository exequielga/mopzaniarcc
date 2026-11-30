# Línea base de Fase 2

Ejecución anterior a los cambios de Fase 3: `npm ci`, `npm run build`, `npm run test:unit` (11 pruebas) y `npm run test:e2e` (21 pruebas, 2,6 minutos) correctos. Auditoría npm: cero vulnerabilidades en las dependencias instaladas.

El navegador Chrome ejecutó una ronda real de 60 segundos, entrada por teclado, ratón y eventos táctiles, pausa y reanudación, controles separados de volumen, carga local bajo `/mopzania/`, errores recuperables, reinicios e inspector de 118 fotogramas. Las grabaciones WebM se decodificaron en Chrome y se comprobaron fotogramas distintos. Evidencia: `docs/phases/evidence/phase-02/` y `video-review/`.

El desenfoque se probó despachando el evento `blur`: Chrome automatizado habilita emulación de foco. No equivale a probar cambios físicos de ventana. El rendimiento medido corresponde al equipo de desarrollo; no certifica un quiosco. La calidad artística y la revisión institucional siguen pendientes.

Esta línea base conserva las reglas de Fase 2 (dos requisitos por categoría y sin construcción posterior). Fase 3 modifica expresamente ese alcance.
