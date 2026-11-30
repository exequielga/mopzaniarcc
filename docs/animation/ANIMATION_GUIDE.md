# Guía de animación · estado técnico 0.4.1

270 dibujos distintos en 29 clips, conservando las fuentes existentes. Lienzo común 640×640, pivote (.5,1), suelo620 y escala de partida .88. Los diez atlas usan recortes con offsets lógicos; no se cargan PNG individuales en la partida. La normalización aplica una sola transformación uniforme a toda la pose y a sus metadatos.

| Clip | Frames | FPS base | Ciclo |
|---|---:|---:|---|
| idle | 8 | 8 | Sí |
| blink | 4 | 12 | No |
| run-start | 5 | 15 | No |
| run | 12 | 16 | Sí |
| run-stop | 5 | 15 | No |
| turn | 6 | 16 | No |
| catch | 8 | 18 | No |
| bonus | 10 | 18 | No |
| hit | 10 | 15 | No |
| recover | 6 | 12 | No |
| celebrate | 12 | 16 | No |
| wave | 8 | 10 | No |
| victory | 16 | 16 | Sí |
| encourage | 8 | 10 | No |
| review-documents | 12 | 12 | No |
| approval-stamp | 12 | 12 | No |
| start-construction | 10 | 10 | No |
| watch-construction | 8 | 8 | Sí |
| clap | 12 | 12 | No |
| victory-jump | 12 | 12 | No |
| trophy | 10 | 10 | No |
| powerup-activate | 8 | 14 | No |
| magnet-catch | 10 | 16 | No |
| shield-impact | 8 | 16 | No |
| super-combo | 10 | 16 | No |
| star-catch | 8 | 16 | No |
| record-celebration | 12 | 12 | No |
| mission-complete | 12 | 12 | No |
| tired-idle | 8 | 10 | No |

La máquina de estados conserva prioridades y rechaza reiniciar el mismo estado, incluso con force. HIT pasa a RECOVER; al completar una reacción vuelve a locomoción según velocidad. RUN adapta su cadencia a velocidad, sin alterar escala. Las acciones institucionales y de construcción no se superponen a la captura. Las poses sin canasto llevan basket nulo y ancla de acción.

El canasto sigue la abertura dibujada; posición, orientación y escala aplican la misma transformación que la imagen. Las seis calibraciones manuales se mantienen ligadas al hash de la pose anterior y se transportan con la matriz de normalización. El parche del casco usa píxeles del mismo atlas y conserva el orden azul-rojo al girar.

La pausa de partida corresponde a WorldPauseSystem: suspende los pasos completos de la escena, sonidos propios y animaciones web del mundo. El método local del controlador se conserva para el inspector, no como autoridad de pausa de partida. No se acumula tiempo suspendido al reanudar.

Inspección interna: ?dev=animations permite elegir clips, detener, avanzar un frame y orientar. Las hojas contact-*.jpg y la auditoría docs/reconstruction/ANIMATION_AUDIT.md permiten revisar poses. Los cuatro vídeos íntegros de estabilización están en docs/reconstruction/evidence/after/. La aprobación artística y la futura reconstrucción no se sustituyen por estas verificaciones.
