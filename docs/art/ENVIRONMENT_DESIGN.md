# Diseño de entornos

Puente: once capas, dos orillas, río desplazable, bosque, espuma de cuatro dibujos, aves, reflejos enmascarados y montaje de cimentaciones, pilares, vigas, tablero, pavimento y seguridad. Es el estándar compartido de luz y contorno, no una plantilla recoloreada.

Carretera: paisaje original de huertas y caseríos, explanada continua y cinco tramos. Subrasante → nivelación → base granular → asfalto → compactación → demarcación → barreras/señal → apertura al tráfico. Motoniveladora y pavimentadora tienen cuchilla, ruedas/orugas y tolva independientes; el rodillo compacta y los vehículos usan ruedas separadas.

Agua rural: viviendas, huertas y vegetación propias; cinco tuberías, base, soportes, plataforma, estanque, bomba, conexión vertical, tee y válvula. Grúa por encima del estanque con cable, gancho y eslingas calculadas sobre la pieza real, no una viga del puente. Al concluir circulan indicadores de agua y se mueve la válvula. Es una representación simplificada, no un plano hidráulico de ingeniería.

Aeropuerto: meseta ocre, pista y demarcaciones propias, luces, terminal, torre y manga de viento. Se prepara y pavimenta antes de inaugurar. Aeronave formada por fuselaje, ala, cola, hélice y trenes independientes; rueda en pista, acelera, despega y retrae el tren. El tráfico de carretera se excluye de la pista.

Los paisajes son imágenes independientes con transparencia superior; se usa el frame __BASE completo para evitar que Phaser elija el primer subframe recortado. El paisaje se solapa con el terreno frontal para evitar una rendija azul del cielo. Las escenas se capturan con y sin UI en `../phases/evidence/phase-04/`.

La carga selectiva conserva los recursos comunes y el puente del menú; elimina las texturas y música específicas de otra misión antes de abrir la siguiente. No se cargan simultáneamente los tres paisajes nuevos durante una partida.
