# Fase 1: Identidad y base técnica

# Reglas comunes para Codex
Trabaja sobre el repositorio activo, no sobre una copia paralela. Lee docs/GDD.md, docs/ASSETS.md, docs/ACEPTACION.md, public/data/game.json y las referencias. Conserva cambios aprobados y no sobrescribas archivos existentes sin comparar. El prompt maestro original es referencia de alcance global, NO una orden de implementar todas las fases ahora. Solo ejecuta la fase indicada. No hagas push, deploy ni commits automáticos sin autorización. No uses CDN, APIs externas ni datos personales. Ejecuta pruebas reales, reporta comandos y resultados, corrige fallos y entrega resumen de archivos modificados, capturas reales cuando corresponda y pendientes. No declares aprobado lo que no se probó. Detente al finalizar la fase y espera revisión. Los recursos gráficos son provisionales; las imágenes originales de Hormigón prevalecen. La lámina de arte es referencia, no atlas listo para producción.

## Alcance exclusivo
Crea proyecto Phaser 3.90, TypeScript estricto y Vite, lockfile, menú y escena de previsualización de assets. Usa las referencias originales como autoridad. Previsualiza personaje, objetos y fondo por separado; no uses el mockup como fondo. Establece resolución 1280×720 FIT, rutas relativas, inventario y pantalla de error. No implementes todavía la partida.

## Criterios de aceptación
npm ci; npm run build; verificar menú, resize y carga local de todos los assets.

## Entrada
Esta es la fase inicial; crea el proyecto ejecutable.
