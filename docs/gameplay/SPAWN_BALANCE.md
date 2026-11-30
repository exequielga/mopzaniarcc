# Equilibrio de aparición

El plan se calcula por tiempos de llegada, no por sorteos independientes por fotograma. Siete carriles de 240 a 1680 con separación 240; salto de carril acotado por velocidad disponible y margen .6. Se garantizan las primeras dieciséis oportunidades correctas, cuatro por categoría, antes de permitir el peso ordinario de distractores/estrellas. Los objetos tardíos no adelantan llegadas anteriores.

Poderes no sustituyen requisitos. Los añadidos comparten carril con su ancla y separan llegada 120 ms; eventos mantienen esa propiedad. Se validan 3000 planes base ampliados (1000 semillas × 3 perfiles), conteo suficiente y desplazamiento alcanzable con margen .82. El pool fijo de 28 elementos se conserva; las partidas de navegador registran ocupación real.

Tiempo lento usa un reloj de caída continuo: spawn, trayectoria y colisión consultan ese mismo tiempo. El cierre filtra llegadas que ya no podrían alcanzar el canasto antes del final. La justicia matemática del plan no garantiza que cualquier trayectoria humana o pérdida de requisitos permita terminar: el resultado incompleto forma parte del juego.
