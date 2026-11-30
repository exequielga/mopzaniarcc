# Caminos que conectan

ID MISSION_ROAD. RoadWorld / ModularView; configuración en src/missions/MissionSystem.ts. Tres unidades de cada una de las cuatro categorías, con 60 segundos activos.

Montaje: subrasante, base, asfalto, demarcación, barandas y señal. Duración 8000 ms; etapa final 8. Dependencias, coordenadas y tiempos de cada pieza en src/world/BridgeView.ts o mission-layouts.ts y docs/construction/. Ambiente: huertas, niveladora, pavimentadora y tráfico. La construcción solo comienza tras resultado completo, inscripción simulada y adjudicación independiente.

Capturas y vídeo de ejecución: docs/phases/evidence/phase-04/. Validación, mediciones y límites en docs/testing/FASE_04_TEST_RESULTS.md. No se presenta la simulación como especificación técnica ni certificación del Registro.
