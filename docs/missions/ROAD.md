# Carretera

ID `MISSION_ROAD`. «¡Abre nuevos caminos y conecta a las familias de Chile!». Reutiliza el personaje de122 poses,13 objetos, HUD, controles, reglas, audio profesional y dificultad del puente/aeropuerto. Tres requisitos por categoría y60 segundos activos.

`IllustratedRoadWorld` configura el mundo ilustrado común. `assets/road44/manifest.json`:45 pinturas completas/9600 ms, etapas0–7; no piezas de carretera ni transiciones de opacidad. La escuela y el mercado conservan ubicación y trazado. Las acciones «¡A trabajar!», «¡Pavimentar!» y «¡Inaugurar!» detienen la película en sus hitos; autoavance común de12 segundos, suspendido en pausa.

El cronograma lógico conserva8000 ms y el resultado queda congelado al terminar la ronda. La victoria espera, además, todos los dibujos reales de la película y los dos primeros recorridos: minibús y vehículo familiar,12 poses enteras por modelo y6500 ms por viaje. Usan el mismo `CinemaClock` y `WholePoseActor` del avión, traslación continua y escala fija. Los vehículos permanecen visibles al llegar. Las señales se ocluyen con píxeles del fotograma final reutilizados mediante máscaras calibradas, sin nuevos archivos ni piezas de vehículos.

Solo después de película, acciones y llegadas se registra progreso y medalla «Constructor de caminos». Una ronda incompleta conserva el terreno inicial, no construye y no entrega esa medalla. La inscripción y la selección del equipo son estados distintos. La construcción es una representación educativa simplificada.

Carga local diferida en `src/road44/assets.ts`; al cambiar de misión se liberan película comprimida, dos atlas y manifiestos exclusivos. Fuentes y procedencia: `art-source/road44/`, `docs/road44/FRAME_SOURCES.json`, `TRAFFIC_SOURCES.json`, `TRAFFIC_CALIBRATION.json` y `GEN_*.json`. Retiro de los exclusivos anteriores en `docs/road44/RETIRED.json`; Agua mantiene sus sistemas compartidos.

Evidencias regenerables ignoradas: `docs/evidencias/road44/`. Estado comprobado, comandos, límites y mediciones en el informe de validación4.4. La aprobación personal, institucional y el piloto infantil permanecen separados de las pruebas técnicas.
