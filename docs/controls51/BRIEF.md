# FASE 5.1 — ADAPTACIÓN MULTIPLATAFORMA Y SISTEMA PROFESIONAL DE CONTROLES

## HORMIGÓN: REGISTRO EN ACCIÓN — MOPZANIA

Actúa como un ingeniero senior de videojuegos especializado en Phaser 3, TypeScript, Vite, arquitectura multiplataforma, interfaces responsive, accesibilidad, controles táctiles y optimización de videojuegos web.

Tu objetivo es adaptar integralmente el videojuego Hormigón: Registro en Acción para que funcione correctamente en computadores, tablets y teléfonos celulares.

Actualmente, el personaje puede controlarse mediante teclado y mouse en computadores, pero los controles no funcionan correctamente en dispositivos móviles.

Se requiere resolver este problema de manera profesional, utilizando una arquitectura compartida y sin desarrollar versiones independientes del videojuego.

## 1. Auditoría inicial

Antes de modificar archivos:

- Revisar AGENTS.md.
- Revisar la arquitectura actual.
- Identificar el sistema de entrada existente.
- Identificar todos los eventos de teclado, mouse y pantalla táctil.
- Identificar cómo se controla el movimiento de Hormigón.
- Revisar el sistema de escalado de Phaser.
- Revisar el canvas y sus contenedores HTML.
- Revisar los estilos CSS.
- Revisar el menú principal.
- Revisar el selector de obras.
- Revisar el tutorial.
- Revisar el HUD.
- Revisar la pausa.
- Revisar la construcción interactiva.
- Revisar las pantallas de victoria.
- Ejecutar el videojuego.
- Reproducir los problemas actuales de control táctil.

No asumir nombres de clases o archivos de fases anteriores.

Trabajar sobre la implementación real del repositorio.

## 2. Alcance

La mejora debe funcionar transversalmente en:

- Puente.
- Aeropuerto.
- Carretera.
- Agua Potable Rural.

No reconstruir las misiones.

No modificar los recursos gráficos aprobados.

No alterar las animaciones completas por fotogramas.

No modificar las construcciones cinematográficas salvo que sea necesario adaptar su presentación a distintos tamaños de pantalla.

No alterar las reglas, puntajes, requisitos ni dificultades.

## 3. Arquitectura de controles

Implementar o refactorizar un sistema centralizado de entradas.

Como referencia arquitectónica, evaluar componentes equivalentes a:

- InputManager.
- DeviceCapabilities.
- KeyboardController.
- TouchController.
- ResponsiveLayoutManager.

Adaptar estos nombres a la arquitectura real.

El sistema debe abstraer las acciones del jugador, independientemente del dispositivo.

Acciones principales:

- MOVE_LEFT.
- MOVE_RIGHT.
- CONFIRM.
- BACK.
- PAUSE.
- RESUME.

El motor de juego debe consumir acciones abstractas, no depender directamente de eventos particulares del teclado o pantalla táctil.

Utilizar una única fuente de verdad para el estado de movimiento.

No duplicar la lógica de desplazamiento.

No implementar sistemas de movimiento diferentes para cada misión.

## 4. Modalidades de control

Implementar dos modalidades principales:

KEYBOARD y TOUCH.

Incorporar una configuración de selección:

- Automática.
- Teclado.
- Táctil.

La modalidad automática debe ser la predeterminada.

Permitir modificar manualmente la modalidad desde la configuración del juego para resolver casos especiales de equipos híbridos.

## 5. Detección del dispositivo

Determinar las capacidades de entrada mediante mecanismos estándar del navegador.

Evaluar:

- matchMedia con pointer: coarse.
- matchMedia con hover: none.
- Capacidades táctiles.
- navigator.maxTouchPoints.
- Tipo real de pointer.
- Cambios de orientación.
- Cambios de tamaño de pantalla.
- Disponibilidad de entradas adicionales.

No utilizar exclusivamente el ancho de pantalla.

No utilizar exclusivamente el user agent.

No asumir que cualquier computador con pantalla táctil es un dispositivo móvil.

Considerar:

- Computadores tradicionales.
- Notebooks.
- Notebooks con pantalla táctil.
- Tablets con teclado externo.
- Celulares.
- iPad con teclado.
- Dispositivos híbridos.

Un computador tradicional debe iniciar en modo teclado.

Una tablet o celular con entrada táctil principal debe iniciar en modo táctil.

No cambiar inesperadamente la modalidad durante una partida.

## 6. Controles para computadores

Durante la partida, Hormigón debe controlarse exclusivamente mediante teclado.

Controles:

- Flecha izquierda: mover a la izquierda.
- Flecha derecha: mover a la derecha.
- A: mover a la izquierda.
- D: mover a la derecha.
- ESC: pausar o reanudar, según el estado.
- Enter: confirmar.
- Espacio: confirmar acciones compatibles.

Eliminar completamente el movimiento del personaje mediante:

- Mousemove.
- Pointermove del mouse.
- Clic sobre el escenario.
- Seguimiento de la posición del cursor.
- Arrastre del mouse.

Mover el cursor sobre el personaje o escenario no debe producir ningún desplazamiento.

Mantener el mouse disponible exclusivamente para los componentes de interfaz:

- Menús.
- Selector de obras.
- Botones.
- Configuración.
- Construcción interactiva.
- Pantalla de resultados.

Permitir también navegar por esos componentes mediante teclado.

No deshabilitar globalmente los eventos del mouse, porque esto podría romper la interfaz.

## 7. Controles para tablets y celulares

Implementar dos botones direccionales táctiles.

Botón izquierdo:

Mover a Hormigón hacia la izquierda mientras permanece presionado.

Botón derecho:

Mover a Hormigón hacia la derecha mientras permanece presionado.

Al levantar el dedo, el personaje debe dejar de recibir la orden de movimiento y aplicar la desaceleración existente.

No utilizar clics sucesivos como mecanismo de desplazamiento.

No utilizar el giroscopio.

No utilizar el acelerómetro.

No implementar un joystick complejo.

El movimiento debe sentirse inmediato, preciso y natural.

## 8. Diseño profesional de los botones táctiles

Los botones deben pertenecer visualmente al mismo videojuego.

Mantener:

- Azul institucional y arcade.
- Detalles celestes o dorados.
- Bordes consistentes.
- Flechas claramente reconocibles.
- Sombras.
- Estados visuales de reposo y pulsación.
- Respuesta visual inmediata.
- Opacidad suficiente para reconocerlos.

Ubicación:

- Botón izquierdo en la esquina inferior izquierda.
- Botón derecho en la esquina inferior derecha.
- Botón de pausa en la zona superior, integrado con el HUD.

Utilizar tamaños adaptativos.

Como referencia, evaluar entre 64 y 96 píxeles CSS para los botones direccionales, según el tamaño del dispositivo.

La superficie táctil debe ser cómoda para los dedos de un niño.

Mantener una separación adecuada respecto de los bordes.

Respetar las áreas seguras del dispositivo.

No ocultar a Hormigón.

No cubrir objetos importantes.

No tapar los requisitos.

No utilizar imágenes genéricas incompatibles con la estética actual.

Preferir componentes existentes o recursos gráficos ligeros y reutilizables.

## 9. Comportamiento de los controles táctiles

Utilizar eventos compatibles con los navegadores modernos.

Evaluar Pointer Events o la implementación equivalente de Phaser, según la arquitectura existente.

Gestionar correctamente:

- pointerdown.
- pointerup.
- pointercancel.
- lostpointercapture.
- Liberación fuera del botón.
- Pérdida de foco.
- Cambio de pestaña.
- Cambio de orientación.
- Pausa.
- Reinicio.
- Cambio de misión.

Si se utilizan controles HTML superpuestos al canvas, evaluar setPointerCapture y su liberación correspondiente.

Si se utilizan controles Phaser, utilizar su sistema de eventos y gestionar la liberación fuera del área interactiva.

No registrar simultáneamente múltiples sistemas de eventos que produzcan órdenes duplicadas.

Asociar cada contacto táctil a su identificador correspondiente.

Implementar soporte multitáctil cuando corresponda.

Si ambos botones direccionales se presionan simultáneamente, utilizar una política determinista de movimiento neutro.

Al liberar uno de ellos, mantener activa la dirección que continúa presionada.

Nunca permitir que Hormigón continúe caminando indefinidamente por una entrada táctil bloqueada.

## 10. Prevención de gestos involuntarios

Durante la interacción con los controles:

- Evitar desplazamiento involuntario de la página.
- Evitar selección de texto.
- Evitar menús contextuales accidentales.
- Evitar que los gestos interrumpan los controles.
- Gestionar correctamente los eventos cancelados.

Evaluar el uso de touch-action: none exclusivamente en las superficies interactivas que lo necesiten.

No deshabilitar globalmente el zoom del navegador.

No bloquear innecesariamente funcionalidades de accesibilidad.

No afectar la navegación normal fuera del área del juego.

## 11. Movimiento de Hormigón

Reutilizar el sistema actual de movimiento.

Mantener:

- Velocidad.
- Aceleración.
- Desaceleración.
- Límites.
- Colisiones.
- Animaciones de reposo.
- Animaciones de carrera.
- Animaciones de captura.
- Transiciones.
- Proporciones.

La entrada táctil debe producir las mismas órdenes que el teclado.

No mover directamente la posición del personaje al presionar un botón.

No teleportar a Hormigón.

No introducir animaciones rígidas.

No utilizar escalado o rotación como sustituto de los fotogramas completos existentes.

## 12. Interfaz responsive

Adaptar toda la experiencia a distintos tamaños de pantalla.

Revisar:

- Menú principal.
- Selector de obras.
- Selector de dificultad.
- Tutorial.
- HUD.
- Pausa.
- Construcción interactiva.
- Cinematográficas.
- Victoria.
- Medallas.
- Resultados.

No limitarse a reducir proporcionalmente toda la interfaz de escritorio.

Los textos y botones deben mantener un tamaño legible y utilizable.

En celulares, reorganizar los elementos cuando sea necesario.

Utilizar variantes compactas del HUD que mantengan exactamente la información necesaria.

Conservar la identidad gráfica del videojuego.

## 13. Escalado del escenario

Revisar la configuración actual de Phaser Scale Manager.

Evaluar el uso de FIT y centrado automático, o una estrategia equivalente compatible con la arquitectura actual.

Mantener la relación de aspecto de las ilustraciones.

No estirar los escenarios.

No deformar los personajes.

No alterar la perspectiva.

No recortar información esencial.

El escalado visual debe mantener correctamente:

- Coordenadas de juego.
- Colisiones.
- Posiciones.
- Trayectorias.
- Interacciones.
- Zonas táctiles.

Adaptar los controles a coordenadas de pantalla cuando corresponda.

El redimensionamiento no debe reiniciar la partida.

## 14. Orientación horizontal

El videojuego debe priorizar la orientación horizontal.

En dispositivos móviles con orientación vertical, mostrar una pantalla profesional que invite a girar el dispositivo.

Incluir:

- Hormigón utilizando una animación completa existente.
- Iconografía clara de rotación.
- Mensaje breve.
- Diseño coherente con el videojuego.

Texto:

«¡Gira tu dispositivo para comenzar la aventura!»

No forzar la orientación mediante mecanismos incompatibles con determinados navegadores.

Si el dispositivo gira durante una partida:

- Pausar el juego.
- Limpiar las entradas activas.
- Conservar el progreso.
- Mostrar la indicación de orientación.
- Restaurar el escenario al volver a horizontal.
- Permitir continuar mediante una acción explícita.

No perder puntajes, tiempo, requisitos ni estado de construcción.

## 15. Compatibilidad con áreas seguras

Considerar dispositivos que incluyen:

- Notch.
- Dynamic Island.
- Bordes redondeados.
- Barras de navegación.
- Indicadores de inicio.
- Barras dinámicas del navegador.

Evaluar el uso de:

- env(safe-area-inset-top).
- env(safe-area-inset-bottom).
- env(safe-area-inset-left).
- env(safe-area-inset-right).
- Unidades dinámicas de viewport.
- viewport-fit=cover cuando corresponda.

Incorporar alternativas compatibles para navegadores que no admitan alguna funcionalidad.

Ningún botón debe quedar oculto debajo de elementos del sistema operativo.

## 16. Tutorial adaptativo

El tutorial debe detectar la modalidad de control seleccionada.

En computador:

«¡Usa las flechas del teclado para mover a Hormigón!»

Mostrar las teclas izquierda y derecha.

En tablets y celulares:

«¡Mantén presionadas las flechas para mover a Hormigón!»

Mostrar los mismos botones utilizados durante la partida.

Incorporar una breve práctica interactiva utilizando el sistema real de control.

No mostrar instrucciones de teclado a jugadores que utilizan pantalla táctil.

Mantener los iconos y las explicaciones educativas existentes.

## 17. Pausa y pérdida de foco

Al pausar el videojuego:

- Limpiar las entradas activas.
- Detener las órdenes de movimiento.
- Congelar el temporizador.
- Congelar las animaciones que correspondan.
- Gestionar el audio.
- Deshabilitar los controles de movimiento.

Cuando el navegador pierde el foco:

- Limpiar el estado del teclado.
- Limpiar el estado táctil.
- Pausar la partida cuando corresponda.

Al reanudar, no recuperar entradas antiguas.

El jugador deberá volver a presionar el control correspondiente.

Aplicar el mismo comportamiento durante cambios de orientación y suspensión de la aplicación por el sistema operativo.

## 18. Construcción interactiva

Adaptar los botones de construcción a todas las plataformas.

En computador:

- Clic.
- Enter.
- Espacio.

En dispositivos móviles:

- Pulsación táctil.

Mantener todas las animaciones completas existentes.

No modificar la narrativa.

No alterar los hitos de construcción.

No permitir activaciones múltiples por pulsaciones rápidas.

Ocultar los controles direccionales durante la construcción.

## 19. Pantalla de victoria

Adaptar la pantalla de victoria a tablets y celulares.

Mantener visibles:

- Hormigón.
- Obra terminada.
- Animación de celebración.
- Medalla.
- Puntaje.
- Récord.
- Requisitos completados.
- Botones.

No permitir que el panel de resultados tape completamente las animaciones de victoria.

No recortar personajes.

No reemplazar las animaciones por imágenes estáticas.

No modificar los fotogramas aprobados.

Los botones deben funcionar correctamente mediante teclado, mouse en la interfaz de escritorio y pulsaciones táctiles.

## 20. Pantalla completa

Mantener la posibilidad de utilizar pantalla completa cuando el navegador lo permita.

Utilizar detección de capacidades.

No asumir que la API de pantalla completa funciona de la misma manera en Android, iPadOS e iOS.

Si no se encuentra disponible, el videojuego debe continuar funcionando correctamente dentro de la ventana del navegador.

No exigir la instalación de una aplicación.

No desarrollar una aplicación Android o iOS independiente.

## 21. Audio en dispositivos móviles

Revisar las restricciones de reproducción automática.

Activar o desbloquear el contexto de audio mediante una interacción válida del usuario cuando corresponda.

Mantener:

- Música.
- Efectos sonoros.
- Configuración de volumen.
- Silencio.
- Pausa.

No iniciar múltiples pistas al tocar repetidamente un botón.

No permitir sonidos residuales al regresar al menú principal.

Comprobar especialmente Safari en iPhone y iPad.

## 22. Rendimiento móvil

Mantener la calidad artística existente.

No eliminar fotogramas para reducir arbitrariamente el consumo de memoria.

Optimizar:

- Carga diferida por misión.
- Texturas.
- Atlas.
- Memoria.
- Renderizado.
- Resolución interna, cuando corresponda.
- Densidad de píxeles.
- Precarga cinematográfica.
- Liberación de recursos.
- Eventos de entrada.

Evitar cargar simultáneamente los recursos exclusivos de las cuatro misiones.

Evaluar una configuración adaptativa de rendimiento sin modificar las reglas del juego.

El objetivo es mantener una experiencia fluida, idealmente cercana a 60 FPS en dispositivos adecuados.

Medir el rendimiento real.

No declarar resultados sin pruebas.

## 23. Pruebas obligatorias por plataforma

Validar mediante navegadores reales cuando estén disponibles.

Computadores:

- Chrome.
- Edge.
- Firefox.

Dispositivos móviles:

- Chrome en Android.
- Safari en iPhone.
- Safari en iPad.
- Tablets Android.

Complementar las pruebas mediante Playwright y emulación móvil.

No presentar pruebas de emulación como si fueran pruebas realizadas en dispositivos físicos.

Registrar explícitamente qué dispositivos y navegadores fueron realmente utilizados.

## 24. Resoluciones de validación

Probar como mínimo los siguientes tamaños de viewport de referencia:

- 1920 × 1080.
- 1366 × 768.
- 1280 × 720.
- 1024 × 768.
- 1180 × 820.
- 844 × 390.
- 932 × 430.
- 667 × 375.
- 390 × 844 para validar la pantalla de orientación.

Comprobar que ningún elemento esencial quede recortado.

## 25. Pruebas funcionales de controles

Comprobar que:

- En PC, mover el mouse no mueve a Hormigón.
- En PC, hacer clic sobre el escenario no mueve a Hormigón.
- Las flechas del teclado funcionan correctamente.
- A y D funcionan correctamente.
- Los controles táctiles aparecen únicamente en la modalidad correspondiente.
- Mantener presionado un botón mueve continuamente al personaje.
- Soltar el botón detiene la orden de movimiento.
- Soltar fuera del botón no bloquea el movimiento.
- Presionar ambos botones funciona según la política definida.
- Cambiar de orientación conserva la partida.
- Cambiar de pestaña limpia las entradas.
- Pausar y reanudar no genera movimientos involuntarios.
- Los botones funcionan en construcción y victoria.
- El audio se activa correctamente.
- Los menús permanecen operativos.
- No existen eventos duplicados.

Ejecutar estas pruebas en las cuatro misiones.

## 26. Pruebas de regresión

Completar partidas de:

- Puente.
- Aeropuerto.
- Carretera.
- Agua Potable Rural.

Validar con ambas modalidades de control.

Comprobar:

- Requisitos.
- Puntajes.
- Dificultades.
- Colisiones.
- Animaciones.
- Construcción.
- Victoria.
- Medallas.
- Récords.
- Progreso local.

Realizar reinicios consecutivos y cambios de misión.

Comprobar que no existan fugas de eventos, entradas bloqueadas, temporizadores activos o sonidos residuales.

## 27. Validación técnica

Ejecutar los comandos disponibles en package.json.

Cuando estén definidos:

npm run typecheck

npm run build

npm test

npm run test:e2e

npm run dev

npm run preview

Agregar pruebas automatizadas específicas para las modalidades de control y los cambios de orientación.

Revisar la consola del navegador.

No modificar pruebas existentes para ocultar errores.

No declarar pruebas exitosas si no fueron ejecutadas.

## 28. Restricciones del repositorio

Trabajar directamente sobre el repositorio existente.

No generar archivos ZIP.

No generar respaldos completos.

No duplicar recursos gráficos.

No duplicar el motor de juego.

No instalar dependencias innecesarias.

No crear una segunda aplicación.

No cambiar el sistema de publicación.

No realizar commits, push ni despliegues sin autorización.

Respetar AGENTS.md.

## 29. Orden de implementación

Bloque A: Auditoría del sistema de entrada y diagnóstico de controles móviles.

Bloque B: Sistema centralizado de entradas y control exclusivo mediante teclado durante la partida en computadores.

Bloque C: Controles táctiles profesionales y gestión de eventos.

Bloque D: Adaptación responsive, orientación y áreas seguras.

Bloque E: Adaptación del tutorial, pausa, construcción y victoria.

Bloque F: Pruebas multiplataforma, optimización y correcciones.

Mantener el videojuego ejecutable durante todo el proceso.

Resolver las regresiones antes de declarar terminada la fase.

## 30. Criterios de aceptación

La fase estará terminada únicamente cuando:

- El videojuego funcione correctamente mediante teclado en computadores.
- El mouse no controle el movimiento de Hormigón.
- Los menús continúen funcionando.
- Los controles táctiles permitan jugar correctamente en tablets y celulares.
- La modalidad de control se seleccione automáticamente y pueda configurarse.
- Las cuatro misiones utilicen el mismo sistema de entrada.
- La interfaz se adapte a pantallas pequeñas.
- La orientación pueda cambiar sin perder la partida.
- No existan movimientos bloqueados.
- La construcción interactiva funcione.
- Las animaciones completas se mantengan.
- La victoria se visualice correctamente.
- Las medallas y récords se conserven.
- No existan regresiones funcionales.
- Las pruebas técnicas disponibles sean satisfactorias.

## 31. Entrega final

Entregar la implementación efectiva dentro del repositorio.

Informar:

- Causa identificada de los problemas táctiles originales.
- Solución implementada.
- Archivos modificados.
- Archivos nuevos.
- Archivos eliminados.
- Resultados reales de pruebas.
- Navegadores utilizados.
- Dispositivos físicos utilizados, si existen.
- Resultados de emulación.
- Limitaciones pendientes.
- Mediciones de rendimiento.
- URL local para realizar pruebas.

Mostrar evidencia del videojuego funcionando en modo computador y modo móvil.

No generar respaldos ZIP ni grabaciones pesadas dentro del repositorio.

Comienza ahora con la auditoría del sistema actual e implementa la solución completa.

El objetivo es que cualquier niño pueda acceder a Hormigón: Registro en Acción desde la misma URL pública y disfrutar de una experiencia profesional, independientemente de si utiliza un computador, una tablet o un celular.