# Retiro selectivo de Carretera 4.4

Retiro ejecutado después de una victoria real del reemplazo: 45 escenas y 24 poses de tránsito dibujadas, tres acciones pulsadas y ningún error de navegador. La constancia de los ocho archivos, sus tamaños, SHA-256 y motivos está en `RETIRED.json`. Este documento conserva el alcance y las comprobaciones previas; el script de retiro no debe ejecutarse de nuevo.

Se comprobaron cargadores, ART/phase4-art, MissionSystem, factory, RuralWorld, RoadWorld, RoadMachinery, layouts, generadores de arte/audio/inventario y referencias documentales indirectas. Los registros de fases pasadas y snapshots de auditoría son históricos; sus menciones no son dependencias de ejecución ni deben falsificarse.

Se sustituyeron los seis medios exclusivos `road-landscape`, `road-kit` y `road-machinery`, PNG/WebP: 8.789.643 bytes. La pista `game-road.wav`, de 365.010 bytes, se retiró al conectar la música profesional común. Los registros se escribieron antes de borrar en `RETIRED.json` y `docs/audit/deletion-plan.json`. El generador de inventario excluye sus IDs al fusionar inventarios anteriores.

Se retiraron `RoadMachinery` y `roadLayout`; `RoadWorld` usa el adaptador ilustrado común. `RuralWorld` perdió únicamente las referencias exclusivas a `RoadMachinery`. Agua conserva `RuralWorld`, `ModularView`, `MachinerySystem`, `EnvironmentAnimationSystem`, `SecondaryCast` y `waterLayout`.

Conservar los atlas compartidos de Hormigón,122poses del puente,270poses del inspector/agua, objetos, trabajadores, ambiente, máquinas completas, medallas legacy compartidas, menú, fuentes/licencias, audio común, calibraciones, originales oficiales e historial Git. Conservar todas las45 escenas del puente y aeropuerto y20poses del avión.

La medalla de carretera antigua permanece dentro de recognitions4 compartido con otras obras. Solo cambia la selección de medalla para una victoria de carretera. Ningún recurso incierto se elimina por apariencia similar.
