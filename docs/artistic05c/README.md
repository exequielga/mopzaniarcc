# 05-C.1 — Registro anatómico y revisión selectiva

Corrección acotada de apoyo visual en las doce poses `hero-072` a `hero-083` de Agua Potable Rural. Se inspeccionaron las páginas hero-13 y hero-14: el personaje está de pie, junto a la llave, con el borde inferior de los pies en la coordenada 488 de la celda. El pivote de la llave se sitúa entre 452 y 456. El código anterior empleaba el pivote como altura de sombra, causando una separación aproximada de 29–32 px lógicos. Se corrige solo la sombra existente. No se altera el atlas, la llave, el personaje, la animación, sus eventos, tiempos o lógica de victoria. El salto y las poses no revisadas mantienen su anclaje original.

Se reutiliza la integración `positionShadow` del parche 01, incluidos sus ciclos de victoria. Se protege la corrección previa de las cuatro poses del niño: el informe valida las ocho huellas registradas en CORRECTIONS.json. No se vuelve a retocar esas imágenes.

## Revisión local

`node scripts/review-anatomy05c.mjs` genera `docs/evidencias/artistic05c/revision.html`. Abrir desde el explorador; marcar cada pose como pendiente, conforme o corregir y escribir el detalle. Exportar JSON antes de cerrar; la herramienta no persiste formularios ni guarda información personal. Usa los recursos locales sin duplicarlos. Si alguna huella no coincide, investigar la diferencia antes de editar. No sustituye a una revisión visual ni certifica anatomía por algoritmos.

## Verificación

Ejecutar `npm run typecheck`, `npm test`, `npm run build` y `npm run test:e2e`. Repetir victoria de Agua, revisar el apoyo de Hormigón durante la presentación de la medalla y el ciclo final. Confirmar que todos los dibujos se presentan, que no hay cambios de posición en la llave y que la pausa funciona. Pendientes: revisión de todos los dibujos actuales en ejecución, redibujo de defectos identificados y producción artística nueva 05-B.2. No se declara el 05-C cerrado.
