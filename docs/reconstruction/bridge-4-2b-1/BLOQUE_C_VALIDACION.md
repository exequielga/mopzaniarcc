# Bloque C — trabajadores y apoyo ambiental

Implementado y verificado en ejecución. Los profesionales A y B conservan sus doce poses completas, revisadas una por una: casco blanco, chaleco reflectante, rostro, manos, pantalones y botas presentes. Representan revisión de planos, reposo, conversación y señalización. Sus rostros y vestimentas son diferentes.

Se retiró de la carga activa la caminante anterior que aparecía sin casco. El nuevo C tiene rostro propio, barba, complexión más robusta, casco azul, chaleco verde reflectante y ropa azul marino. Sus 34 poses completas incluyen cuatro de reposo, doce de caminata a cada lado y seis de giro corporal. No usa inversión horizontal ni extremidades ensambladas.

Las fuentes PNG se conservan en `art-source/bridge42b1/`; los cuatro atlas, sus JSON y el manifiesto están en `public/assets/bridge42b1/`. `prepare-bridge42b1-crew.py` registra cada figura completa por cadera y suelo, con escala uniforme por secuencia. Verifica casco, chaleco y botas además de la revisión visual. Las hojas de contacto preparadas se inspeccionaron antes de integrar las secuencias.

Se corrigió la plataforma de trabajo mediante ImageGen sobre el paisaje vacío. El fondo completo nuevo conserva la composición y deja una zona amplia de tierra compactada bajo orugas y trabajadores; no contiene personajes incorporados que puedan duplicarse. La excavadora mantiene sus doce fotogramas de máquina completa y ahora se ancla en la base real de las orugas, con sombra. La tierra que cae se reproduce hacia delante, sin invertirla. El camión permanece estacionado: no hay circulación previa a la construcción.

El recorrido de C está delimitado en tierra, separado de maquinaria, agua y profesionales. Se detiene para girar con dibujos corporales completos. Los pies y sombras comparten la referencia de suelo. La práctica utiliza el mismo paisaje nuevo.

Pruebas:

- `npm run typecheck`: correcto.
- `npm run build`: correcto; advertencia de tamaño de Phaser, sin errores.
- `npm test`: 60/60 pruebas en nueve archivos.
- Chrome: 3/3 casos dirigidos correctos. Se observaron los 34 dibujos de C, ambas caminatas, reposo y giro, y los doce fotogramas de la excavadora. Se verificaron identidad de atlas, recurso local, apoyo numérico de orugas, trayectoria, camión estacionado y congelación completa por pausa. Se volvió a comprobar la pausa y el movimiento reducido.

Evidencia: `evidence/block-c/crew-machine-proof.json`, `REGRESSION_FINAL.json` y captura real `grounded-worksite.png`. La captura se inspeccionó: las orugas apoyan sobre tierra continua y los tres trabajadores llevan casco. No se declara aprobación artística definitiva; esa revisión corresponde al usuario. La construcción del puente aún no está corregida en este bloque y se aborda a continuación.
