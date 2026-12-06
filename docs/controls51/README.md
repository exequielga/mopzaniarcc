# Controles multiplataforma5.1

La fase conserva una aplicación, un movimiento y las cuatro misiones. El encargo recibido está en [BRIEF.md](BRIEF.md). Arte, audio y fuentes anteriores quedan protegidos por [ART_BASELINE.json](ART_BASELINE.json), usado por la prueba de integridad; no es un inventario para cargar imágenes adicionales.

## Diagnóstico y decisión

El sistema anterior mezclaba seguimiento del mouse, arrastre y una sola variable táctil. En la auditoría de Chrome, el mouse movía al personaje sin una tecla; las flechas del teléfono844×390 medían aproximadamente36×33px CSS y dos dedos no neutralizaban la dirección. El ensayo original de liberación individual tenía una limitación del driver CDP y no se usa como prueba de ese defecto. La falta de IDs de contacto sí se comprobó en la implementación.

La interfaz completa se reducía mediante una transformación de1920×1080. Ahora el mundo mantiene esas coordenadas y FIT, mientras la interfaz compacta utiliza píxeles CSS y reorganiza requisitos, acciones y resultados. El espacio de las flechas se reserva antes de medir de nuevo el contenedor de Phaser; refrescarlo sin actualizar sus límites recortaba el escenario. El tutorial compacto elimina expresamente su transformación heredada.

## Implementación

- `src/input/InputState.ts`: única fuente de dirección; teclado y contactos por ID, neutro con direcciones opuestas y limpieza al suspender.
- `DeviceCapabilities.ts`: capacidades estándar, modalidad automática inicial y selección manual para híbridos. La modalidad queda estable durante la sesión hasta que el usuario la cambia.
- `InputManager.ts`: un controlador global y una sesión activa; acciones comunes, confirmación, pausa, foco y ciclo de vida. `TouchController.ts` usa captura real y libera por contacto.
- `ControlSettings.ts`: configuración persistente anónima y pantalla completa por capacidad.
- `ResponsiveLayoutManager.ts`: interfaz compacta, áreas seguras, franja táctil y aviso de giro con dibujos completos existentes. El progreso se conserva y la vuelta a horizontal requiere continuar.
- `TutorialPractice.ts`: misma entrada y `MovementSystem`; sin seguimiento del mouse ni otro motor de desplazamiento.
- `audioCapabilities.ts`: Web Audio estándar/prefijado y modo silencioso explícito cuando no existe. Los recursos sonoros originales no se transforman ni sustituyen.

El juego usa flechas/A/D; ESC pausa/reanuda. Enter/Espacio y navegación de foco sirven la interfaz. En táctil se mantienen las flechas presionadas. Mouse y pulsaciones siguen disponibles para menús, selección, construcción y resultados; el escenario no sigue el cursor ni el arrastre.

## Validación y límites

`tests/controls51.spec.ts` cubre modalidades, pausa, contactos, giro, pantallas y ausencia de Web Audio. Los drivers de `scripts/player-controls.mjs` envían teclas o contactos reales y leen los diagnósticos; no escriben posición, puntuación ni tiempo. Las victorias conservan sus tres acciones y todas las aserciones de fotogramas.

Las pruebas históricas que exigían movimiento por mouse y una interfaz siempre escalada se adaptaron al contrato explícito5.1. Las aserciones de construcción, puntuación, integridad y escenas siguen vigentes. El fixture anterior de fuente de `WorldPauseSystem` tiene una excepción documentada para centralizar el teclado; todos los medios continúan protegidos por SHA-256. Los clips de decodificación se regeneran brevemente en cada prueba, sin depender de entregables anteriores.

Resultados y capturas locales regenerables: [informe](../evidencias/controls51/VALIDACION.md). Están ignorados en Git. Una emulación de Windows no acredita Safari/Chrome en equipos físicos ni permite prometer su rendimiento. La aprobación artística y la prueba personal siguen correspondiendo al usuario.

No hay cambios de mecánicas, publicación, recursos gráficos ni historial Git. No se generan archivos ZIP.
