# Agua Potable Rural

ID MISSION_WATER. `WaterWorld` adapta `IllustratedWaterWorld`; configuración en `src/missions/MissionSystem.ts`. Tres unidades de cada una de las cuatro categorías, con60 segundos activos y el mismo motor de las otras misiones.

Construcción:60 pinturas de escenas completas, ocho etapas0–7,11.040ms nominales: terreno, preparación, captación, tuberías, tratamiento/estanque, conexiones, revisión y sistema terminado. Conserva el cronograma lógico7800ms; ese plazo nunca concede victoria por sí solo. Las tres acciones comunes son ¡A trabajar!, ¡Construir! y ¡Abrir la llave!; la tercera solo aparece después del último dibujo de infraestructura. Autoavance12s y pausa comunes. Sin montaje geométrico de tuberías, estanque ni maquinaria.

La inauguración muestra84 dibujos de Hormigón abriendo, observando el beneficio, cerrando, saltando, celebrando y presentando su medalla. El niño completa21 dibujos con niveles crecientes del vaso y cierre de llave; una pareja celebra en12 dibujos completos. El cierre del protagonista espera el beneficio. Los actores usan el mismo `CinemaClock` y confirmaciones POST_RENDER que el avión y los vehículos; no un segundo motor. Los seis eventos narrativos se emiten una sola vez. El ambiente de agua comienza con las primeras gotas y termina al cerrarse la llave, con pausa y controles de sonido comunes.

La victoria requiere las60 escenas y los117 dibujos efectivamente presentados, sus tiempos de permanencia y las tres acciones. Solo entonces se registra progreso, récord y medalla Guardián del Agua. Los resultados conservan el conjunto de interfaz, muestran la comunidad y mantienen ciclos de dibujos completos de Hormigón y pareja. Una misión incompleta no construye ni entrega esta medalla.

Fuentes/manifiestos/calibración en `art-source/water45/`, `public/assets/water45/` y `docs/water45/`. Evidencia de partidas reales en `docs/evidencias/water45/`; validación y límites en `docs/water45/VALIDACION.md`. Los contactos de autoría no se presentan como juego. La representación es educativa y simplificada, sin certificación sanitaria o institucional implícita.
