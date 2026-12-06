# Carretera 4.4 — dirección y límites

Autoridad: `BRIEF.md`, `AGENTS.md`, puente y aeropuerto vigentes en HEAD `eb520ae`. Auditoría inicial con árbol limpio. Antes de modificar fuentes se completaron dos partidas reales: puente6750 puntos/45 escenas/3 acciones; aeropuerto8000 puntos/45 escenas/20 poses/3 acciones. Ambas sin errores; registros regenerables ignorados en `docs/evidencias/road44/baseline/`.

Se conserva el selector profesional aprobado, el personaje de122 poses,13 objetos, HUD, pausa, audio profesional, controles, dificultad, reglas y progreso. Agua continúa usando `RuralWorld`; no se retira esa base. No se generan ZIP, respaldos, commits, push ni despliegues.

Se fijó primero una pintura maestra terminada: valle chileno con Andes, dos localidades identificables, una carretera continua de dos sentidos y curvas suaves que desciende hacia el centro y asciende a la localidad opuesta. Bermas, marcas, accesos y señalización comparten perspectiva. Se reserva el tercio inferior para Hormigón y objetos; no se pinta el protagonista ni la interfaz dentro del escenario.

La cámara, las localidades y el trazado del maestro gobiernan45 escenas completas, etapas0–7. La maquinaria de construcción está dibujada completa en cada escena. Los actores y máquinas completos compatibles del puente se reutilizan en el terreno inicial. No se reutilizan carrocerías sin ruedas ni el antiguo kit vial.

La inauguración reutiliza tres acciones comunes: preparar/nivelar, pavimentar/terminar, inaugurar/primer recorrido. El tránsito empieza tras dibujarse la carretera completa. Ambos carriles y los apoyos están calibrados contra la pintura real. Los vehículos utilizan12 poses enteras por modelo y traslación continua, sin ruedas separadas, deformaciones ni cambios de escala para fingir animación. La vista general de resultados aplica una transformación uniforme del conjunto y no simula movimiento.

Los recursos exclusivos se cargan por misión y se liberan al cambiar de obra. El reproductor común admite el namespace de carretera y mantiene los contratos de45 escenas del puente y el vuelo de20 poses del aeropuerto. La victoria exige película efectivamente dibujada y primeros recorridos completos; el cronograma lógico por sí solo no habilita la medalla.

Retiro ejecutado después del reemplazo probado: `road-landscape`, `road-kit`, `road-machinery`(PNG/WebP:8789643 bytes), `RoadMachinery`, `roadLayout` y referencias exclusivas. La música antigua se retiró después de conectar la música profesional común. Se actualizaron cargadores, manifiestos, generadores, pruebas y registros de bajas antes de borrar. Los recursos compartidos de agua y otras obras se conservan. Ver `RETIRED.json`.

Estado: implementación integrada; pruebas y límites se documentan en `VALIDACION.md`. La validación técnica no equivale a aprobación artística, institucional o de un piloto con niños. El detalle nativo de las pinturas es1671–1672×941; la presentación fija1920×1080 no añade detalle. Quedan pendientes las muestras viales especializadas y la aprobación personal del usuario.
