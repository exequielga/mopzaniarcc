# Agua Potable Rural · dirección de fase4.5

Autoridad: BRIEF.md, AGENTS.md y originales oficiales de Hormigón. Estado inicial: HEAD eb520ae con cambios4.4 existentes, que se conservan. Antes de modificar fuentes se completaron Puente, Aeropuerto y Carretera con7000puntos cada una,45escenas y tres acciones reales; Aeropuerto20poses de vuelo y Carretera24poses de tránsito. Sin errores. AUDIT.json registra estas rondas y las huellas del arte existente.

## Composición

Paisaje chileno luminoso de la misma colección: Andes, colinas verdes, escuela y viviendas identificables. Un abastecimiento protegido alimenta una instalación de tratamiento simplificada, un estanque elevado y una red enterrada hacia la comunidad. Infraestructura legible, caminos y superficies recuperadas; no un estanque aislado ni tubos flotantes. El tercio inferior queda libre para los requisitos y el protagonista. El maestro terminado gobierna todas las etapas; no será el fondo de la ronda sin construir.

La pintura maestra se produce antes de las secuencias. Cámara, horizonte, edificios, trazado, iluminación y apoyo permanecen fijos. Se revisará el tamaño nativo real; nunca se atribuirá al reescalado detalle que no existe. La aprobación artística personal/institucional sigue separada de la revisión interna.

## Dirección y alcance implementados; revisión final en curso

- Evaluar60 escenas completas para preparación, abastecimiento, zanjas/red, tratamiento/estanque, conexiones, pruebas y terminación. Se reproduce con WholeSceneCinema y CinemaClock; no hay montaje de infraestructura por piezas ni fundidos que sustituyan dibujos.
- Reutilizar BridgePlayer,122poses,13objetos, HUD, controles, música, reglas60s, progresión y carga por misión. No cambiar las otras aventuras salvo adaptaciones comunes imprescindibles y probadas.
- Tres hitos comunes: ¡A trabajar!, ¡Construir!, ¡Abrir la llave! La tercera acción autoriza la inauguración únicamente después de dibujarse la infraestructura terminada.
- Producir dibujos completos específicos: Hormigón con llave y agua integradas en cada pose; sorpresa, cierre, salto con anticipación/aterrizaje, celebración y presentación de medalla. Referencia ajustada84poses,18FPS durante movimiento, con descansos narrativos explícitos. Cantidad y tiempos definitivos dependerán de la revisión de fluidez, no de alcanzar cuotas.
- Beneficio ciudadano: secuencia completa de niña/niño llenando un vaso, subiendo el nivel, cerrando y sonriendo. Celebración comunitaria con cuerpos completos y ritmos distintos. Ninguna línea azul estirada o brazo separado. Agua y medalla se habilitan mediante eventos de dibujo únicos; todos los reproductores se pausan y liberan con la escena.
- La ceremonia será configurable sobre el reloj y actor completos comunes; no un segundo motor de juego. Guardas de victoria exigirán los dibujos y acciones efectivamente presentados. En resultados, comunidad visible y reposo alegre completo; sin pulsaciones de escala.
- Medalla Guardián del Agua, recurso completo de la misma colección. Audio compartido sincronizado; declarar las muestras especializadas ausentes en lugar de crear tonos básicos.

## Retiro condicionado

Después de probar el reemplazo: water-landscape y water-kit PNG/WebP y game-water.wav,6807168bytes. Actualizar primero claves, manifiestos, cargadores, rutas interpoladas, generadores, pruebas y referencias. RuralWorld/ModularView/mission-layouts pueden quedar sin consumidor; comprobarlo antes de retirar. Conservar MachinerySystem, EnvironmentAnimationSystem, SecondaryCast, recognitions4 y270poses legacy por sus consumidores activos de fallback/diagnóstico. No borrar recursos inciertos, historial ni cambios4.4. No ejecutar de nuevo el retiro no idempotente de Carretera.

## Validación pendiente

npm ci, typecheck,78unitarias actuales más pruebas específicas, build y E2E bajo /mopzania/, desarrollo y preview. Rondas alternadas de las cuatro misiones con tres botones por victoria ilustrada; ausencia de falsa victoria, pausa/sonido/controles/táctil/movimiento reducido y todos los dibujos. Comparación real de cuatro aventuras; vídeo completo de Agua con audio, revisión normal y lenta, descartes/evidencias redundantes retirados. Medir cargas, preparación, FPS por fase, respuesta de controles, estimación de texturas antes/durante/después y cinco categorías de almacenamiento. Sin ZIP, commits, push ni despliegue.

Corrección solicitada por el usuario: casco frontal, centrado y nivelado como el original; mantenerlo así al accionar la llave. Se corrigieron las hojas hero-01/02/06 antes de integrarlas y se retiró una expectativa redundante con casco girado (AUTHORING_REJECTIONS.json). Las nuevas hojas usarán hero-02 corregida como referencia, nunca las descartadas.

## Estado de implementación5dic

Se seleccionaron60escenas completas y117dibujos de actores(84/21/12), publicados sin pérdida y verificados en una partida real completa. Los verbos de planificación de esta dirección describen la intención original; el estado probado y sus límites prevalecen en VALIDACION.md. Todas las nuevas poses seleccionadas mantienen el casco frontal; la propuesta de casco lateral y el salto con pose de pie intercalada fueron reemplazados, conservando solo hashes/motivos de rechazo. No se concede aprobación personal o institucional por esta revisión interna.
