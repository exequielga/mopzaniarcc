# Rendimiento · medición local

La ronda real de Fase 3 produjo 496 muestras: media 60,05 FPS, mediana 60,15 y percentil 10 de 59,63. Entorno: Windows, Chrome automatizado, salida 1280 × 720 y resolución lógica 1920 × 1080. Fuente: `docs/phases/evidence/phase-03/performance.json`. Son mediciones del equipo de desarrollo, no del equipo de referencia del evento.

El motor usa un pool de 28 objetos, emisores limitados, doce etiquetas reutilizables y un listener de puntero del mundo además del de entrada. Los nuevos clips suman 194 fotogramas en trece páginas WebP sin pérdida; no se cargan los PNG individuales como animación. El tamaño comprimido de esos atlas es aproximadamente 16,49 MB. La memoria RGBA decodificada es considerable y debe medirse en dispositivos físicos durante la optimización de Fase 4.

Vite advierte que el chunk de Phaser supera 500 kB; está separado del código del juego. No es un error de compilación. La carga y el tamaño final se verificarán con el manifiesto y la distribución acumulativa. No se declara probado rendimiento en móviles reales, Safari, Firefox o altavoces del evento.
