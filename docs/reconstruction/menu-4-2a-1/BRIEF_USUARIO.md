# HORMIGÓN: REGISTRO EN ACCIÓN
# FASE 4.2-A.1 — CORRECCIÓN DE PROTAGONISMO, PERSPECTIVA Y TRAYECTORIAS DEL MENÚ PRINCIPAL

## 1. CONTEXTO

Se ha revisado una grabación real de la pantalla inicial actualizada.

La dirección artística general ha mejorado considerablemente. Sin embargo, persisten errores de composición, escala y desplazamiento de entidades.

Problemas principales:

- Hormigón es demasiado pequeño.
- El protagonista pierde importancia visual.
- Los trabajadores parecen más grandes que Hormigón, pese a encontrarse en un plano posterior.
- El camión abandona el puente y continúa desplazándose sobre zonas donde no existe carretera.
- El camión produce la sensación de estar volando.
- La trayectoria del vehículo no respeta la perspectiva ni la geometría del escenario.

Corregir estos problemas directamente sobre la implementación existente.

## 2. ALCANCE ESTRICTO

Modificar exclusivamente la pantalla inicial.

Conservar:

- Fondo artístico actual.
- Cordillera.
- Puente.
- Río.
- Vegetación.
- Título.
- Diseño de botones.
- Navegación.
- Dirección artística.
- Funcionalidades existentes.
- Recursos correctamente implementados.
- Jugabilidad.
- Sistema de pausa.
- Correcciones de fases anteriores.

No reconstruir nuevamente todo el menú.

No modificar la partida.

No avanzar a otras fases.

## 3. AUDITORÍA DEL MENÚ

Identificar los archivos y métodos responsables de:

- Escala de Hormigón.
- Posición de Hormigón.
- Pivote.
- Animaciones.
- Sombra.
- Profundidad.
- Trayectoria del camión.
- Velocidad del camión.
- Orientación.
- Escala del vehículo.
- Capas de renderizado.
- Entrada y salida del vehículo.
- Reinicio de su recorrido.

Ejecutar el videojuego y reproducir los problemas antes de modificar el código.

Determinar las causas exactas.

No asumir que el problema se resuelve únicamente cambiando coordenadas arbitrarias.

## 4. HORMIGÓN ES EL PROTAGONISTA

Actualmente Hormigón parece un personaje secundario.

Corregir su jerarquía visual.

Debe ser el elemento animado más importante del menú.

Utilizar como referencia la composición maestra V3 y las imágenes oficiales del personaje.

Establecer una altura visible objetivo de aproximadamente el 35 % al 38 % del área efectiva del escenario, incluyendo antenas.

Este rango es una referencia compositiva y deberá ajustarse según el resultado visual.

Medir la caja delimitadora real de los píxeles visibles.

No calcular la altura utilizando únicamente las dimensiones del archivo, ya que puede contener márgenes transparentes.

Como referencia, para una resolución lógica de 1920 × 1080, buscar inicialmente una altura visible de aproximadamente 378 a 410 píxeles.

No aplicar este tamaño si genera superposiciones o perjudica la composición.

## 5. POSICIONAMIENTO DE HORMIGÓN

Mantener a Hormigón en el sector inferior izquierdo.

Aprovechar el espacio disponible junto al botón Jugar.

El personaje deberá:

- Tener presencia visual.
- Ser fácilmente reconocible.
- Mantener una posición natural.
- Estar apoyado sobre el terreno.
- Respetar la perspectiva.
- Invitar al jugador a comenzar.
- Mantener una relación visual coherente con los botones.

No permitir que:

- Tape el título.
- Tape el botón Jugar.
- Cubra los controles.
- Interfiera con el puente.
- Flote sobre el suelo.
- Quede parcialmente fuera de pantalla.

Ajustar el posicionamiento mediante una composición visual real, no únicamente mediante cálculos matemáticos.

## 6. ESCALA Y PROPORCIONES

Mantener las proporciones originales de Hormigón.

Aplicar un escalado uniforme.

No modificar independientemente scaleX y scaleY para ajustar el personaje.

No estirar la cabeza.

No deformar las extremidades.

No alterar la identidad facial.

No aumentar artificialmente el tamaño de las antenas.

Si los recursos actuales no poseen suficiente resolución para el nuevo tamaño, regenerar los fotogramas completos utilizando ImageGen y las referencias oficiales.

No utilizar imágenes pixeladas o borrosas.

## 7. ANIMACIONES DE HORMIGÓN

Conservar exclusivamente animaciones completas que cumplan el estándar.

Verificar:

- Reposo.
- Parpadeo.
- Saludo.
- Invitación a jugar.
- Expresiones.

Todas las animaciones deberán utilizar fotogramas completos del personaje.

No ensamblar extremidades.

No aplicar escalado global repetitivo.

No provocar movimientos pélvicos inapropiados.

No desplazar verticalmente una imagen rígida para simular movimiento corporal.

La nueva escala deberá permanecer estable durante todas las secuencias.

Los pies deberán mantener una línea base coherente.

## 8. SOMBRA DE CONTACTO

Ajustar la sombra de Hormigón según su nuevo tamaño.

La sombra deberá:

- Permanecer bajo los pies.
- Respetar la dirección de iluminación.
- Integrarse con el terreno.
- Tener opacidad natural.
- Mantener una proporción coherente.

No utilizar una sombra excesivamente oscura.

No dejar al personaje visualmente flotando.

## 9. CORRECCIÓN CRÍTICA DEL CAMIÓN

Actualmente el camión cruza el puente y continúa desplazándose sobre zonas donde no existe carretera.

Eliminar la trayectoria incorrecta.

No utilizar un tween horizontal que atraviese toda la pantalla independientemente del paisaje.

El vehículo debe circular exclusivamente por superficies viales visibles.

Analizar la imagen real del escenario.

Identificar:

- Entrada derecha.
- Carretera de acceso.
- Tablero del puente.
- Salida izquierda.
- Curvatura del camino.
- Cambios de altura.
- Zonas ocultas por vegetación.
- Límites reales de la carretera.

## 10. TRAYECTORIA VIAL REAL

Crear una trayectoria específica para el camión.

Utilizar una curva o conjunto de puntos de control ajustados a la geometría de la carretera.

Se permite utilizar:

- Phaser.Curves.Path.
- Curvas Bézier.
- Splines.
- Waypoints interpolados.
- Otro sistema equivalente correctamente implementado.

La trayectoria deberá definirse en coordenadas lógicas del escenario.

No utilizar coordenadas dependientes de la resolución física del navegador.

El punto de referencia del camión deberá corresponder al contacto de las ruedas con el suelo.

No utilizar el centro geométrico del sprite como referencia vial sin compensar su altura.

La trayectoria deberá mantener permanentemente las ruedas sobre el camino.

## 11. PUNTOS DEL RECORRIDO

Definir las siguientes etapas:

1. Aparición desde el acceso derecho.
2. Aproximación al puente.
3. Entrada sobre el tablero.
4. Circulación por el puente.
5. Salida del puente.
6. Continuación por el camino izquierdo.
7. Ocultación natural detrás de la vegetación o salida por una zona vial válida.

No continuar el recorrido si el camino deja de ser visible.

No permitir que el vehículo atraviese árboles, agua, rocas o praderas.

No permitir que el vehículo salga volando por los extremos.

## 12. PERSPECTIVA DEL CAMIÓN

Ajustar la representación del camión según su posición en la carretera.

Cuando corresponda:

- Ajustar moderadamente la escala por profundidad.
- Mantener las ruedas en contacto con la superficie.
- Adaptar la orientación a la dirección de circulación.
- Utilizar fotogramas completos correspondientes a diferentes perspectivas.

No aplicar rotaciones arbitrarias al vehículo completo para simular curvas.

No deformar el camión.

No ensamblar ruedas, cabina y tolva mediante imágenes independientes.

Si se necesitan diferentes orientaciones, generar fotogramas completos del vehículo.

## 13. ANIMACIÓN DEL CAMIÓN

El desplazamiento por la trayectoria representa el movimiento físico del vehículo.

La animación de conducción deberá utilizar fotogramas completos cuando corresponda.

Mantener:

- Cabina.
- Tolva.
- Ruedas.
- Chasis.
- Sombras.
- Identidad.
- Perspectiva.

No simular conducción mediante una imagen rígida cuando las ruedas permanecen visiblemente inmóviles.

No generar movimientos verticales artificiales.

La velocidad deberá ser constante respecto de la distancia recorrida, salvo aceleraciones justificadas.

Evitar aceleraciones involuntarias causadas por la interpolación de curvas.

## 14. OCLUSIÓN Y PROFUNDIDAD

Corregir las capas de renderizado.

El camión deberá integrarse naturalmente con:

- Barandas.
- Puente.
- Vegetación.
- Árboles.
- Terreno.

Cuando circule por el puente, las barandas cercanas deberán ocultar correctamente las partes del vehículo que corresponda según la perspectiva.

Cuando abandone el puente, la vegetación podrá ocultarlo progresivamente.

Generar recursos de oclusión coherentes con la composición maestra cuando sean necesarios.

La separación de elementos ambientales completos está autorizada para resolver la profundidad.

No utilizar máscaras rectangulares visibles.

No utilizar fundidos arbitrarios en medio de una carretera despejada.

No recortar partes del vehículo incorrectamente.

## 15. SALIDA Y REINICIO DEL RECORRIDO

El camión deberá desaparecer únicamente cuando:

- Abandone una zona vial válida fuera de pantalla.
- Quede completamente oculto detrás de vegetación.
- Alcance un punto de salida natural.

Si el fondo actual no contiene una carretera continua hasta el extremo izquierdo, finalizar el recorrido detrás de un elemento ambiental adecuado.

No prolongar artificialmente la trayectoria.

Reiniciar el vehículo únicamente mientras permanezca oculto.

Incorporar un intervalo razonable antes de una nueva aparición.

No permitir teletransportaciones visibles.

No invertir instantáneamente la dirección.

## 16. DEPURACIÓN VISUAL DE LA TRAYECTORIA

Implementar temporalmente una herramienta de diagnóstico que permita visualizar:

- Curva de desplazamiento.
- Puntos de control.
- Punto de contacto de las ruedas.
- Zonas de entrada.
- Zonas de salida.
- Límites de la carretera.
- Zonas de oclusión.

La herramienta deberá permitir comprobar la trayectoria sobre el fondo real.

Desactivarla por defecto.

No mostrar líneas de diagnóstico en el menú normal.

## 17. VALIDACIÓN DE LOS DEMÁS ELEMENTOS

Revisar que las correcciones no afecten:

- Excavadora.
- Trabajadores.
- Agua.
- Puente.
- Título.
- Botones.
- Música.
- Efectos.
- Navegación.

No modificar estos recursos salvo que exista una incompatibilidad directamente causada por las correcciones.

Verificar especialmente que ningún elemento ambiental presente desplazamientos similares al camión fuera de su superficie correspondiente.

## 18. PRUEBAS VISUALES

Ejecutar el videojuego en el navegador.

Comprobar el menú en:

- 1920 × 1080.
- 1366 × 768.
- 1280 × 720.

Verificar que la escala relativa de Hormigón se mantenga correctamente.

Verificar que la trayectoria del camión conserve su posición respecto del fondo.

No permitir que el redimensionamiento del navegador desplace la carretera respecto del vehículo.

## 19. EVIDENCIAS OBLIGATORIAS

Generar una captura real del menú corregido.

Generar una grabación continua de al menos 60 segundos.

La grabación deberá mostrar:

- Hormigón con su nueva escala.
- Animaciones completas.
- Contacto con el terreno.
- Saludo.
- Invitación a jugar.
- Recorrido completo del camión.
- Entrada al puente.
- Circulación.
- Salida del puente.
- Ocultación natural.
- Nueva aparición.

Mostrar al menos dos recorridos completos del vehículo, extendiendo la duración de la grabación cuando sea necesario.

No utilizar imágenes conceptuales.

No ocultar defectos mediante edición de video.

## 20. CRITERIOS DE RECHAZO

La implementación será rechazada si:

- Hormigón continúa pareciendo una miniatura.
- Hormigón vuelve a parecer un gigante.
- El personaje pierde sus proporciones oficiales.
- El personaje cambia constantemente de tamaño.
- Los pies no están apoyados sobre el terreno.
- El camión abandona la carretera.
- El camión parece volar.
- El camión atraviesa vegetación sin oclusión.
- El camión atraviesa las barandas.
- El camión desaparece abruptamente.
- El camión se teletransporta visiblemente.
- Se utilizan piezas ensambladas para reconstruir personajes o vehículos.
- Se deteriora la calidad artística actual.
- Se modifica innecesariamente la partida.

## 21. EJECUCIÓN Y ENTREGA

Ejecutar:

npm run typecheck

npm run build

npm run dev

Ejecutar las pruebas existentes y las pruebas específicas incorporadas.

Mantener el videojuego accesible mediante su URL normal.

Entregar:

- Código corregido.
- Recursos actualizados cuando corresponda.
- Captura real.
- Grabación real.
- Informe breve de causas y soluciones.
- Proyecto acumulativo.

Nombre del ZIP:

RCC.Mopzania_Fase_04_2A_1_CorreccionesMenu.zip

## 22. INSTRUCCIÓN FINAL

No entregar otra propuesta conceptual.

Implementar directamente las correcciones.

No reconstruir innecesariamente el menú.

No modificar la partida.

No avanzar a nuevas fases.

No realizar commits, push ni despliegues sin autorización.

Hormigón debe recuperar su protagonismo visual.

El camión debe circular sobre la carretera, respetar la perspectiva y desaparecer naturalmente.

Todos los elementos deben comportarse como parte de un mismo mundo ilustrado.

La aprobación definitiva se realizará sobre el videojuego funcionando.