# Bloque B — presencia, HUD y pausa

Implementado y verificado. El panel es una ilustración original azul y dorada generada con ImageGen; fuentes, prompt y optimización se conservan. El pergamino anterior no se carga ni se utiliza. Las cuatro misiones comparten los cinco controles de pausa, sin créditos en el panel.

Hormigón usa sus fotogramas corporales completos existentes y una escala uniforme constante de 1,25. Se transforman conjuntamente pivote, coordenadas y dimensiones de la boca del canasto; se ajustaron sombra y radio de captura. La altura visible está entre 271 y 335 píxeles según la pose: aproximadamente 25–31 % de 1080, con el extremo superior en antenas durante carrera. Reposo: aproximadamente 28 %. Los pies se mantienen en y=1020 con una variación máxima de 1,25 píxeles debida al dibujo original.

Velocidad y aceleración permanecen tras revisar límites, distancia de frenado y alcance de carriles. Todos los fotogramas quedan dentro de pantalla en ambos límites. Los objetos muestran unos 90 píxeles visibles. La práctica comparte la misma geometría.

El HUD incluye nombre infantil, ilustración canónica, contador y marca de categoría completa. Ocupa menos del 10 % superior. La pausa ofrece seguir, música, efectos, pantalla completa e inicio. Las preferencias de música y efectos son independientes, persisten y se aplican también al menú. Las atribuciones de Nano Hoedown se trasladaron a los créditos de audio del menú.

Verificación:

- `npm run typecheck` y `npm run build`: correctos. Permanece únicamente la advertencia de tamaño del paquete Phaser.
- `npm test`: 58/58 pruebas en ocho archivos, incluida geometría de todos los fotogramas y colisión barrida.
- Chrome: seis regresiones dirigidas correctas: HUD/resize, congelación del mundo, movimiento reducido, captura real, regreso al menú, independencia de audio y pausa nueva.
- Pausa nueva: cuenta regresiva y partida detenidas; personaje, objetos, mundo y reloj idénticos durante la espera. Cambio de audio no reanuda el mundo. Pantalla completa, regreso, foco y tres tamaños probados. El primer intento leyó el encuadre antes de recibirse el evento resize; se corrigió la prueba para esperar el ajuste real y se conservó el registro del intento.
- Tutorial tras compartir geometría: dos casos correctos.
- `node scripts/check-education42b1.mjs --dir=docs/reconstruction/bridge-4-2b-1/evidence/block-b`: ronda real de 60 000 ms, requisitos completos, 6750 puntos, las cuatro explicaciones observadas, resultados con iconos canónicos y errores vacíos. El bot utilizó entradas de ratón; no modificó puntos, colisiones ni reloj.

Capturas reales y JSON están en `evidence/block-b/`. Se inspeccionó el panel a 1280×720: textos separados, cinco botones alineados, sin pergamino ni créditos. La valoración artística personal sigue pendiente. Los defectos ambientales y de construcción aún corresponden a los bloques C–E, no se dan por aprobados.
