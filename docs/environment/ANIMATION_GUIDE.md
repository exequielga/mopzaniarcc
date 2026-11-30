# Ambiente animado

`EnvironmentLayerSystem` compone las capas; `EnvironmentAnimationSystem` administra espuma a 5 FPS, banderas a 5 FPS, aves a 3 FPS, desplazamientos y follaje. `BridgeWorld` mantiene una instancia por escena y retira su listener de puntero al salir. No hay temporizadores globales para el ambiente.

Los componentes del puente no siguen el puntero. Las banderas y los vehículos aparecen únicamente con la obra terminada. El río se mueve lentamente y no modifica las colisiones de los objetos. La pausa suspende la actualización del mundo durante la partida.

Con movimiento reducido se mantiene una pose ambiental estable y se eliminan ráfagas, sacudidas y desplazamientos decorativos. El montaje conserva sus pasos para comunicar cómo se arma la obra.
