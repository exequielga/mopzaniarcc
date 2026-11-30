# PROYECTO MOPZANIA
# HORMIGÓN: REGISTRO EN ACCIÓN

## FASE 4.1 — ESTABILIZACIÓN TÉCNICA Y CORRECCIÓN DEL MOTOR DE ANIMACIONES

## 1. Contexto

La versión actual del videojuego ha sido revisada mediante una grabación real y no cumple el estándar profesional solicitado.

Se ha decidido suspender el desarrollo de nuevas funcionalidades y dividir la reconstrucción en etapas independientes.

Esta fase tiene un alcance exclusivamente técnico.

No realizar todavía una reconstrucción artística completa.

No avanzar a la fase 4.2.

## 2. Rol profesional

Actúa como un desarrollador senior de videojuegos especializado en Phaser 3, TypeScript, motores de animación 2D, máquinas de estados, gestión de escenas, renderizado, físicas, rendimiento y pruebas automatizadas.

Trabaja directamente sobre el proyecto existente.

No reconstruyas el motor desde cero.

## 3. Auditoría inicial

Inspecciona íntegramente el código fuente y los recursos existentes.

Identifica los archivos responsables de:

- Renderizado de Hormigón.
- Controlador de animaciones.
- Spritesheets y atlas.
- Escalado.
- Movimiento.
- Colisiones.
- Sistema de pausa.
- Temporizadores.
- Tweens.
- Partículas.
- Animaciones ambientales.
- Maquinaria.
- Audio.
- Gestión de escenas.
- Reinicio de partidas.

Ejecuta el videojuego antes de modificarlo.

Reproduce los errores observados.

Genera evidencias de la versión inicial.

No inventes causas ni resultados.

## 4. Problema crítico: Hormigón cambia constantemente de tamaño

Actualmente Hormigón presenta un comportamiento visual en el que se agranda y achica repetidamente, incluso cuando el videojuego está pausado.

Identificar la causa exacta.

Investigar:

- setScale().
- scaleX.
- scaleY.
- displayWidth.
- displayHeight.
- Tweens de escala.
- Tweens con yoyo.
- Escalado de contenedores.
- Transformaciones acumulativas.
- Animaciones de respiración.
- Cambios de tamaño entre fotogramas.
- Dimensiones de spritesheets.
- Metadatos de atlas.
- Pivotes.
- Orígenes.
- Transformaciones ejecutadas desde update().
- Animaciones CSS.
- requestAnimationFrame.
- Temporizadores externos.

Documentar el archivo, método y mecanismo que provoca el comportamiento.

No aplicar parches superficiales que oculten el problema sin resolver su origen.

## 5. Escala estable del personaje

Establecer una única escala visual base para Hormigón.

Garantizar que:

- El personaje no aumenta ni disminuye constantemente de tamaño.
- Su cabeza mantiene proporciones consistentes.
- El casco mantiene dimensiones coherentes.
- Las extremidades no se estiran arbitrariamente.
- El canasto no cambia de tamaño independientemente.
- La sombra mantiene coherencia con el personaje.
- La caja de colisión no cambia injustificadamente.

Eliminar los efectos de escalado global utilizados como sustituto de animación corporal.

No utilizar pulsaciones, rebotes o deformaciones repetitivas para simular que Hormigón está vivo.

Conservar las animaciones corporales reales existentes cuando sean técnicamente correctas.

## 6. Normalización técnica de fotogramas

Auditar todos los fotogramas actuales de Hormigón.

Verificar:

- Dimensiones lógicas.
- Dimensiones originales.
- Recortes.
- Transparencias.
- Pivotes.
- Orígenes.
- Línea base de los pies.
- Posición relativa de la cabeza.
- Posición del canasto.
- Metadatos de atlas.

Corregir inconsistencias técnicas que provoquen saltos visuales.

No estirar individualmente los fotogramas para llenar un rectángulo.

No recortar automáticamente las imágenes sin preservar su posición lógica original.

Mantener los cambios naturales de silueta derivados de una pose corporal.

Generar hojas de contacto de las animaciones existentes.

Identificar aquellas que deberán reconstruirse artísticamente en la fase 4.2.

No generar todavía nuevos recursos definitivos.

## 7. Máquina de estados de animación

Revisar las transiciones entre:

- Reposo.
- Inicio de movimiento.
- Carrera.
- Frenado.
- Cambio de dirección.
- Recolección.
- Impacto.
- Recuperación.
- Celebración.
- Pausa.

Corregir:

- Reinicios constantes de animaciones.
- Conflictos entre estados.
- Reproducciones simultáneas incompatibles.
- Cambios injustificados de escala.
- Saltos de posición.
- Eventos duplicados.
- Transiciones abruptas provocadas por errores técnicos.

No reiniciar una animación en cada fotograma del método update().

Establecer prioridades explícitas entre estados.

## 8. Corrección integral del sistema de pausa

Implementar una autoridad central para gestionar la pausa.

Cuando el videojuego esté pausado deberán detenerse completamente:

- Movimiento de Hormigón.
- Animaciones corporales.
- Animaciones faciales.
- Cambios de fotograma.
- Tweens del mundo.
- Objetos en caída.
- Físicas.
- Colisiones.
- Generación de objetos.
- Temporizador principal.
- Potenciadores.
- Eventos.
- Partículas.
- Maquinaria.
- Vehículos.
- Animaciones ambientales.
- Construcción.
- Audio del mundo.

Únicamente podrá permanecer activa la interfaz independiente del menú de pausa.

Revisar todos los mecanismos de actualización que puedan ejecutarse fuera de la escena principal.

No permitir que existan animaciones del mundo funcionando durante la pausa.

## 9. Reanudación correcta

Al reanudar la partida:

- Continuar desde el mismo fotograma.
- Mantener la posición del personaje.
- Mantener su escala.
- Mantener la posición de los objetos.
- Mantener los tiempos restantes.
- Mantener el estado de los potenciadores.
- Mantener la puntuación.
- Mantener los requisitos.
- Mantener el combo.
- Continuar las animaciones correspondientes.

No generar saltos temporales.

No recuperar de golpe el tiempo transcurrido durante la pausa.

No duplicar objetos ni eventos.

## 10. Estabilidad del movimiento

Verificar el desplazamiento de Hormigón hacia ambos lados.

Revisar:

- Aceleración.
- Desaceleración.
- Velocidad.
- Límites del escenario.
- Cambio de dirección.
- Posición del sprite.
- Posición de la sombra.
- Posición del canasto.
- Caja de colisión.

Corregir desplazamientos visuales involuntarios.

No modificar todavía el diseño general de la jugabilidad.

## 11. Limpieza del ciclo de vida

Verificar que al reiniciar o abandonar una partida se liberen correctamente:

- Listeners.
- Tweens.
- Temporizadores.
- Emisores de partículas.
- Objetos temporales.
- Eventos pendientes.
- Recursos específicos de escenas.
- Controladores de animación.

Evitar acumulaciones que puedan provocar comportamientos anómalos después de varias partidas.

Ejecutar al menos 20 reinicios consecutivos y comprobar la estabilidad.

## 12. Pruebas automatizadas

Conservar las pruebas existentes.

Agregar pruebas específicas para:

- Escala constante de Hormigón.
- Ausencia de transformaciones acumulativas.
- Estabilidad de pivotes.
- Transiciones de animación.
- Pausa.
- Reanudación.
- Temporizadores.
- Potenciadores.
- Reinicio de partidas.
- Liberación de recursos.

Crear una prueba Playwright que capture el estado de Hormigón inmediatamente después de pausar.

Registrar:

- Posición X.
- Posición Y.
- Escala X.
- Escala Y.
- Rotación.
- Fotograma.
- Estado de animación.
- Tiempo restante.
- Puntuación.

Esperar cinco segundos reales.

Capturar nuevamente los mismos valores.

Todos deberán permanecer invariantes durante la pausa.

Reanudar y verificar que la partida continúa correctamente.

## 13. Evidencias audiovisuales obligatorias

Generar grabaciones reales del videojuego en ejecución.

### VIDEO 01 — REPOSO

Duración mínima: 10 segundos.

Hormigón permanece sin desplazarse.

Debe demostrar que no se agranda ni achica constantemente.

### VIDEO 02 — MOVIMIENTO

Duración mínima: 15 segundos.

Mostrar desplazamiento hacia ambos lados, frenado y cambios de dirección.

### VIDEO 03 — PAUSA

Duración mínima: 15 segundos.

Mostrar una partida activa, pausar durante cinco segundos y posteriormente reanudar.

Durante la pausa el mundo deberá permanecer completamente congelado.

### VIDEO 04 — PARTIDA COMPLETA

Mostrar una partida real de principio a fin.

No utilizar imágenes conceptuales.

No sustituir grabaciones por capturas estáticas.

No ocultar errores mediante edición de video.

## 14. Acceso directo al videojuego

Mantener disponible el videojuego mediante:

npm run dev

Verificar la URL real del servidor.

Crear o corregir:

INICIAR_JUEGO.bat

El archivo deberá permitir ejecutar el proyecto en Windows mediante doble clic.

Deberá verificar Node.js, instalar dependencias cuando falten, iniciar el servidor y abrir el navegador cuando esté disponible.

No cerrar el servidor mientras el usuario está jugando.

## 15. Restricciones estrictas

Durante esta fase NO realizar:

- Nuevos escenarios.
- Nuevos personajes.
- Nuevos potenciadores.
- Nuevas misiones.
- Rediseño completo del HUD.
- Reconstrucción artística del fondo.
- Nuevos sistemas de progresión.
- Modo quiosco.
- Narración.
- Nuevas mecánicas.
- Publicación en producción.

No intentar compensar los errores existentes agregando funcionalidades.

El alcance de esta fase es estabilizar la base técnica.

## 16. Criterios de aceptación

La fase podrá considerarse técnicamente terminada cuando:

1. Hormigón no cambie injustificadamente de tamaño.
2. No existan transformaciones acumulativas.
3. Los pivotes sean consistentes.
4. Las animaciones no se reinicien continuamente.
5. La pausa congele completamente el mundo.
6. La reanudación continúe correctamente.
7. No existan errores de consola.
8. Los reinicios sean estables.
9. Las pruebas automatizadas sean satisfactorias.
10. Existan grabaciones reales verificables.
11. El usuario pueda abrir y jugar el videojuego.

La calidad artística definitiva de Hormigón será evaluada en la siguiente fase.

## 17. Documentación

Crear:

docs/reconstruction/FASE_04_1.md

docs/reconstruction/ROOT_CAUSE_ANALYSIS.md

docs/reconstruction/ANIMATION_AUDIT.md

docs/reconstruction/PAUSE_VALIDATION.md

docs/reconstruction/TEST_RESULTS.md

docs/reconstruction/evidence/

Documentar:

- Problemas detectados.
- Causas exactas.
- Archivos modificados.
- Soluciones implementadas.
- Pruebas ejecutadas.
- Resultados reales.
- Limitaciones.
- Problemas artísticos pendientes.

No inventar resultados.

## 18. Entregables

Entregar:

- Proyecto completo acumulativo.
- Código fuente corregido.
- Recursos existentes.
- Pruebas automatizadas.
- Hojas de contacto.
- Grabaciones.
- Documentación.
- Versión compilada.
- INICIAR_JUEGO.bat.

Generar el archivo:

RCC.Mopzania_Fase_04_1_Estabilizacion.zip

Excluir node_modules, credenciales, secretos y archivos temporales.

Verificar que el ZIP pueda extraerse y ejecutarse correctamente.

## 19. Instrucción final

Ejecuta esta fase directamente sobre el proyecto actual.

No entregues únicamente recomendaciones o pseudocódigo.

Corrige los errores técnicos.

Ejecuta pruebas reales.

Genera las grabaciones solicitadas.

Permite que el usuario pueda ejecutar y revisar personalmente el videojuego.

No avances automáticamente a la fase 4.2.

No realices commits, push ni despliegues sin autorización.

Detén el desarrollo al finalizar esta etapa y espera la aprobación del usuario.