# Auditoría de animación existente

270 dibujos distintos,29 clips. Se conservaron las fuentes PNG; no se generó arte nuevo. Cada entrada final de FRAME_MANIFEST incluye normalización uniforme, hash de entrada, trim, pivote, suelo, abertura del canasto o ancla de acción. Los hashes de fuentes se verifican en las pruebas y el auditor contrasta los píxeles de cada PNG con el manifiesto.

| Clip | Fotogramas | Rostro antes (px) | Rostro después (px) |
|---|---:|---:|---:|
| idle | 8 | 161–184 | 180–182 |
| blink | 4 | 182–183 | 182–182 |
| run-start | 5 | 182–184 | 182–182 |
| run | 12 | 166–183 | 182–182 |
| run-stop | 5 | 178–183 | 182–182 |
| turn | 6 | 183–184 | 182–182 |
| catch | 8 | 182–185 | 182–182 |
| bonus | 10 | 182–185 | 182–182 |
| hit | 10 | 168–178 | 181–182 |
| recover | 6 | 174–178 | 181–182 |
| celebrate | 12 | 180–185 | 182–182 |
| wave | 8 | 182–184 | 182–182 |
| victory | 16 | 149–173 | 181–183 |
| encourage | 8 | 182–185 | 182–182 |
| review-documents | 12 | 175–183 | 182–182 |
| approval-stamp | 12 | 161–177 | 182–183 |
| start-construction | 10 | 141–184 | 181–182 |
| watch-construction | 8 | 157–184 | 181–183 |
| clap | 12 | 149–184 | 182–182 |
| victory-jump | 12 | 139–184 | 182–183 |
| trophy | 10 | 113–184 | 181–183 |
| powerup-activate | 8 | 182–184 | 182–182 |
| magnet-catch | 10 | 182–184 | 182–182 |
| shield-impact | 8 | 182–184 | 182–182 |
| super-combo | 10 | 182–184 | 182–182 |
| star-catch | 8 | 183–197 | 182–182 |
| record-celebration | 12 | 182–185 | 182–182 |
| mission-complete | 12 | 182–184 | 182–182 |
| tired-idle | 8 | 182–184 | 182–182 |

Medida: envolvente del mayor componente naranja conectado en el sector superior de los límites alfa, en píxeles lógicos. Es una comprobación técnica de escala, no una medida anatómica ni un dictamen de calidad artística. La variación residual 180–183 px procede del remuestreo y del borde del dibujo.

Encuadre anterior:320×512/suelo 492 y 480×600/suelo 580. Encuadre común actual:640×640/suelo 620, pivote(.5,1). Los recortes guardan sus offsets lógicos y no estiran piezas del cuerpo. Los movimientos naturales de piernas, manos, canasto y saltos se conservan en las poses. No se usa pulsación de escala para simular vida.

Hojas actuales: docs/animation/contact-*.jpg. Dibujos anteriores: evidence/before/frames/. Comparación: evidence/contact-scale-comparison.png. Referencias oficiales: referencias/hormigon_frontal.png y hormigon_pala.png. Los atlas son recursos técnicos derivados; las ilustraciones fuente permanecen intactas.

Revisión artística futura, sin ejecutarla ahora: prioridades en trophy, start-construction, watch-construction, victory/victory-jump y las reacciones nuevas. La normalización corrige tamaño/origen, pero no redibuja rostros, manos, ropa, perspectiva o actuación. Todos los clips conservan su estado de candidato a revisión humana.
