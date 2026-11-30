# Validación de pausa y reanudación

La captura inicial está en `evidence/before/pause-five-seconds.json` y su WebM. La figura principal permaneció detenida, pero no los secundarios ni el reloj de la escena. Ese hallazgo demuestra que la regresión antigua, que comprobaba solo el temporizador, no bastaba.

La prueba específica registra inmediatamente después de pausar: X/Y, escala X/Y, rotación, origen, tamaño lógico, fotograma, estado de animación, contador de inicios, canasto, tiempo restante, puntuación, combo y requisitos. También captura objetos y contenedores del mundo, fotogramas de secundarios, partículas vivas, desplazamiento de texturas, tweens, reloj de escena y audio. Espera al menos cinco segundos reales y compara diez muestras. No usa reloj virtual en esa espera.

La partida completa realiza otras dos pausas reales: con un poder activo y durante construcción. Comprueba los mismos valores, que los sonidos del mundo no estén reproduciéndose y que la reanudación no consuma el intervalo suspendido. El reloj principal sigue cerrando exactamente a los 60000 ms activos y la construcción ocurre una sola vez.

El sistema pausa la escena, no el render global ni la interfaz de reanudación. Todos los sprites y emisores de esa escena dejan de recibir sus pasos de actualización. No hay físicas de Arcade activadas en esta versión: movimiento, caída y colisión barrida son propios del juego y también quedan detenidos. Resize/FIT sigue adaptando el viewport deliberadamente; la prueba de invariancia mantiene fijo el tamaño de ventana.

La evidencia final incluye `03-pause.webm`, `pause-five-seconds.json`, dos PNG de pausa y las pausas de `04-complete-round.webm`. Los datos exactos se resumen en TEST_RESULTS; no se confunde una captura estática con prueba de animación. La interfaz de pausa puede recibir clics y controles de volumen; el mundo solo vuelve a avanzar tras reanudar.
