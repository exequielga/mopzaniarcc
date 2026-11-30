# Causas comprobadas

## Tamaño aparente variable

En `scripts/pack-animations.py`, el bloque de extracción calculaba `head_width` usando la distancia entre el primer y último píxel naranja de una fila. Esos píxeles podían pertenecer al rostro, manos o accesorios separados. Después aplicaba una escala por pose con `182/head_width` y límites por tamaño de recorte. Una mano alejada podía aumentar el ancho medido y reducir toda la figura. El problema quedaba horneado en los PNG y atlas; fijar setScale en el renderer no podía corregirlo.

La medición comparable final usa la envolvente del mayor componente naranja conectado de la cara, con límites sobre la zona superior dibujada. Antes: reposo 161–184 px, carrera 166–183 y trofeo 113–184. Después: los 270 dibujos quedan entre 180 y 183 px. Una medición exploratoria anterior por fila dio otros intervalos; los JSON finales usan el mismo método antes y después y verifican el hash de los píxeles medidos.

Había además dos lienzos lógicos: 320×512 y 480×600. Aunque el sprite mantuviera escala .88, displayWidth/displayHeight cambiaban al alternar clips. Ahora todo frame tiene lienzo 640×640, pivote (.5,1), suelo 620 y veinte píxeles inferiores de margen. `manifest.ts` rechaza dimensiones, pivotes o suelo discordantes antes de iniciar la escena.

`animation_geometry.py` identifica la cara sin sumar accesorios desconectados. Se usa su envolvente, porque una línea negra de nariz puede partir una fila y falsear una medida por barrido. El empaquetador aplica una transformación uniforme a la pose completa, sin escalar cabeza o extremidades por separado. Conserva el suelo y registra escala, desplazamiento, límites y hash de entrada. La abertura calibrada del canasto se transforma con la misma matriz. El trim del atlas conserva la posición lógica mediante Frame.setTrim.

En `HormigonAnimationController` no se encontró un tween de escala ni un yoyo del personaje. setScale se aplica una vez al crearlo; update ajusta únicamente la cadencia del ciclo de carrera. Se mantiene base .88 en partida. El menú y el inspector conservan escalas de presentación explícitas y estáticas; ninguna depende del fotograma. No se añadió un reescalado por update para esconder la causa.

## Pausa parcial

`GameScene.setPaused` solo activaba un booleano para retornar desde GameScene.update, pausaba el sprite principal, algunos emisores y tweens. Phaser seguía ejecutando PRE_UPDATE de otros objetos. Se reprodujeron cambios de `engineer-review-1` a `engineer-review-3` y de `worker-walk-1` a `worker-walk-3` durante la pausa. En esa reproducción el protagonista sí permaneció invariante; no se afirma haber reproducido un cambio suyo durante la pausa.

Los auxiliares anteriores tampoco cubrían confeti, fragmentos de escudo, polvo de maquinaria, sonidos en curso o música en fundido. Además, el reloj propio de TweenManager usa Date.now: detener actualizaciones sin rebasarlo podía consumir tiempo suspendido al reanudar.

`WorldPauseSystem` es ahora la autoridad: suspende y reanuda los sistemas de la escena completa, deteniendo PRE_UPDATE y UPDATE. Pausa las Web Animations existentes de la interfaz del mundo y todos los sonidos propios que estaban reproduciéndose. Al reanudar descarta el intervalo de pausa del reloj del TweenManager y restablece el timestamp del reloj de partida, sin reiniciar los clips. El menú HTML de pausa permanece operativo; P/Escape reanuda mediante un listener de captura que se elimina al salir.

La pausa durante construcción es ortogonal al flujo institucional: conserva CONSTRUCTION y no vuelve a solicitar adjudicación ni incrementar el contador. Una ronda incompleta sigue sin construir. Se conserva la prioridad explícita de AnimationStateMachine y su rechazo a reiniciar el mismo estado, incluso con force.

## Ciclo de vida y movimiento

BridgeWorld creaba un Graphics para una máscara mediante scene.make sin añadirlo al display list. Ahora guarda, desacopla y destruye explícitamente la máscara y su Graphics, con limpieza idempotente. Los reinicios comprueban también el listener DOM añadido para reanudar.

Se detectó que la sombra se sincronizaba antes de mover al protagonista, con un fotograma de retraso. Se sincroniza nuevamente después del movimiento y de actualizar la pose. El diagnóstico permite contrastar ambas posiciones en la prueba de movimiento. No se cambiaron velocidad, aceleración, frenado, límites, reglas de puntuación o duración.
