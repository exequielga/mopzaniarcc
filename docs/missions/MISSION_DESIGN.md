# Sistema de misiones

Un único GameScene gestiona controles, reloj, captura, puntuación, poderes y eventos. MissionWorld y su factory componen BridgeWorld, RoadWorld, WaterWorld y AirportWorld. La interfaz expone vista, sombra, actualización, construcción, diagnóstico y limpieza. ModularView comparte montaje por componentes; los layouts y entornos son distintos.

MissionConfig declara ID, presentación, recursos, capas, paleta, animaciones, maquinaria, componentes, timeline, sonidos, celebración, mensaje, objetivos y duraciones. MissionValidator rechaza recursos ausentes, objetivos incoherentes y etapas fuera del tiempo de construcción. available filtra enabled y validación; preview permite inspección interna de candidatos completos. Las tarjetas públicas solo usan available. La selección automática recorre las disponibles sin repetir inmediatamente; con una sola misión permite repetir.

Las cuatro obras exigen 3 profesionales, 3 experiencias, 3 recursos y 3 documentos, sin vincular poderes a aprobación. MissionFlow conserva los catorce estados de Fase 3. Tras 60 segundos activos se congela el resultado: revisión → sello → inscripción simulada → adjudicación independiente → construcción única → celebración → resultados. Una ronda incompleta muestra faltantes y nunca aprueba ni construye. La inscripción no adjudica contratos.

Duraciones de construcción: puente 7500 ms, carretera 8000, agua 7800 y aeropuerto 8000. Cada una usa su timeline y dependencias; ConstructionSystem comprueba que el resultado corresponde a la misión. Volver al menú cancela secuencias, tweens, audio, controles y diagnóstico. Repetir conserva misión/dificultad; otra obra abre las tarjetas. No hay desbloqueos obligatorios ni controles adicionales para poderes.
