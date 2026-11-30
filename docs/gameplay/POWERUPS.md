# Potenciadores

Se capturan con el mismo canasto y colisión barrida que los objetos. Una activación no da puntos ni requisitos. Hay un único efecto activo: una nueva captura reemplaza el anterior y reinicia únicamente la duración del nuevo; no se acumulan. El sistema también soporta una política explícita ignore, no usada en la partida. IDs de colisión impiden doble activación.

| Poder | Duración activa | Efecto |
|---|---:|---|
| Imán | 5 s | Atrae solo requisitos dentro de 220 px; movimiento exponencial limitado a 180 px/s, sin teletransporte. |
| Tiempo lento | 5 s | Caída y calendario de aparición a .6; conserva 60 s del reloj principal y velocidad de Hormigón. |
| Puntos dobles | 6 s | Duplica únicamente puntos positivos; no duplica requisitos ni penalizaciones. |
| Escudo | 10 s o un golpe | Consume el siguiente distractor sin puntos negativos, error ni ruptura del combo; no protege requisitos perdidos. |

Dos oportunidades para semilla par, tres para impar, alrededor de 22/35/47 s. Se sustituye un distractor cercano; si falta uno se agrega un objeto físico en el mismo carril de una llegada existente, sin quitar requisitos. No aparecen en los primeros segundos. El HUD muestra icono, nombre y segundos; partículas y aura no cubren la cara.

Los relojes de poder usan tiempo activo, se congelan con pausa y se limpian al finalizar o salir. Tiempo lento integra exactamente el tramo hasta expiración, incluso si un fotograma cruza ese límite. Las llegadas de QA se convierten al reloj principal para diagnóstico. Las estadísticas se congelan en el resultado antes de limpiar los efectos.
