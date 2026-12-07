# FASE 5.2-A — PULIDO PROFESIONAL DE ANIMACIONES Y FLUIDEZ CINEMATOGRÁFICA

## HORMIGÓN: REGISTRO EN ACCIÓN

Actúa como un director de animación 2D, director artístico, ingeniero senior de videojuegos especializado en Phaser 3 y TypeScript, y especialista en rendimiento multiplataforma.

Tu objetivo es mejorar significativamente la fluidez artística y técnica de las animaciones existentes del videojuego, sin reconstruir las misiones ni modificar su identidad visual.

El proyecto actualmente se encuentra en la versión 0.5.1 y dispone de cuatro misiones: Puente, Aeropuerto, Carretera y Agua Potable Rural.

La mejora debe aplicarse transversalmente, comenzando con Agua Potable Rural como misión piloto, especialmente en su secuencia de victoria.

## 1. Principio fundamental

Todas las animaciones protagonistas deben continuar utilizando dibujos completos por fotograma.

Queda estrictamente prohibido:

- Ensamblar personajes mediante extremidades independientes.
- Ensamblar maquinaria mediante piezas.
- Simular movimiento corporal mediante escalado.
- Rotar imágenes rígidas como sustituto de animaciones.
- Deformar dibujos mediante interpolación automática.
- Reemplazar cinematográficas por elementos geométricos.
- Acelerar arbitrariamente las secuencias existentes.
- Duplicar fotogramas para declarar una frecuencia artística superior.
- Introducir movimientos pélvicos inapropiados.
- Modificar el diseño oficial de Hormigón.

Se permite trasladar objetos completos mediante código cuando corresponda a un desplazamiento natural sobre una trayectoria.

El código debe reproducir el arte, no sustituirlo.

## 2. Auditoría inicial

Revisar AGENTS.md y el estado actual del repositorio.

Ejecutar las cuatro misiones y registrar su comportamiento antes de realizar modificaciones.

Identificar:

- Cantidad de dibujos únicos por animación.
- Duración nominal.
- Duración efectiva.
- FPS artísticos configurados.
- FPS artísticos realmente observados.
- FPS del motor.
- Tiempo de permanencia de cada dibujo.
- Fotogramas repetidos.
- Saltos visuales.
- Interrupciones por decodificación.
- Pérdidas acumulativas de tiempo.
- Consumo de memoria.
- Coste de carga.
- Sincronización sonora.
- Calidad de las transiciones.

Revisar especialmente:

- src/bridge42b/CinemaClock.ts
- src/bridge42b/WholeSceneCinema.ts
- src/animation/WholePoseActor.ts
- src/water45/CeremonyModel.ts
- src/water45/CeremonyDirector.ts
- src/animation/HormigonAnimationController.ts
- src/airport43/AircraftFlight.ts
- src/road44/RoadTraffic.ts

Verificar que estos componentes continúen vigentes y revisar todos sus consumidores.

Utilizar los informes de validación existentes como antecedentes históricos, no como resultados de esta nueva fase.

## 3. Estándar de animación

Establecer frecuencias artísticas configurables por acción.

Objetivos orientativos:

- Motor del juego: 60 FPS en hardware adecuado.
- Reposo: 8–12 FPS.
- Gestos y expresiones: 12–18 FPS.
- Carrera: 18–24 FPS.
- Captura: 18–24 FPS.
- Saltos: 18–24 FPS.
- Celebraciones: 18–24 FPS.
- Trabajadores: 12–18 FPS.
- Maquinaria: 12–18 FPS.
- Construcción cinematográfica: 12–15 FPS durante acciones continuas.
- Agua: 18–24 FPS cuando el movimiento lo requiera.

Utilizar permanencias narrativas intencionadas en poses de expectación, presentación y reconocimiento.

No imponer una frecuencia uniforme a todas las animaciones.

## 4. Mejorar CinemaClock

Auditar el reloj cinematográfico existente.

Actualmente la permanencia acumulada se limita al tiempo requerido por el fotograma y se reinicia al confirmar el siguiente dibujo.

Evaluar cómo esta estrategia afecta la duración efectiva de las secuencias.

Implementar una temporización más precisa mediante acumulación temporal y planificación de presentación.

Requisitos:

- Evitar deriva temporal acumulativa.
- Diferenciar tiempo activo, pausa, espera de recursos y permanencia narrativa.
- Mantener confirmación real de dibujo mediante POST_RENDER.
- No saltar fotogramas obligatorios.
- No adelantar hitos interactivos.
- No conceder victoria antes del último fotograma.
- No recuperar mediante saltos el tiempo perdido durante una pausa.
- No producir eventos duplicados.
- Conservar la sincronización de audio.
- Limitar y documentar el tratamiento de deltas grandes.

Diseñar una política que contemple la cuantización propia del renderizado.

Cuando un dispositivo no pueda presentar todos los dibujos a la frecuencia prevista, preservar el orden y la continuidad, registrar la ralentización real y evitar una acumulación descontrolada de retrasos.

No eliminar las garantías de integridad existentes para conseguir mejores cifras.

## 5. Revisar validadores y manifiestos

El validador cinematográfico actual limita la cantidad de escenas y establece una permanencia mínima de 50 ms.

El modelo de ceremonia de agua también establece límites de permanencia, cantidad de poses y páginas de atlas.

Revisar estos límites para admitir secuencias profesionales de mayor frecuencia.

Permitir aproximadamente 41,67 ms para las acciones configuradas a 24 FPS.

Actualizar los límites de fotogramas únicamente cuando la nueva producción lo requiera.

Conservar restricciones de:

- Dimensiones.
- Rutas locales.
- Integridad SHA-256.
- Orden.
- Unicidad.
- Etapas.
- Finalización.
- Identidad de actores.
- Duraciones válidas.
- Presupuesto de memoria.

No eliminar indiscriminadamente los validadores.

Actualizar las pruebas correspondientes.

## 6. Producción artística de poses intermedias

Reutilizar los dibujos existentes como poses clave.

Crear nuevos dibujos completos entre las poses que presenten saltos visuales.

Mantener:

- Silueta.
- Proporciones.
- Casco.
- Dos antenas.
- Chaleco.
- Colores.
- Expresiones.
- Iluminación.
- Punto de anclaje.
- Contacto con el suelo.
- Dirección del movimiento.

Aplicar principios profesionales de animación:

- Anticipación.
- Acción principal.
- Aceleración.
- Desaceleración.
- Arcos de movimiento.
- Movimiento secundario.
- Recuperación.
- Continuidad.

No utilizar interpolación óptica generativa sin revisión artística individual.

No aceptar dibujos con extremidades deformadas, cambios de identidad o variaciones de perspectiva involuntarias.

## 7. Movimiento de Hormigón durante la partida

Revisar las animaciones de:

- Reposo.
- Inicio de carrera.
- Carrera.
- Cambio de dirección.
- Frenado.
- Captura.
- Impacto.
- Recuperación.
- Celebración.

Mejorar las transiciones entre estados.

Evitar que el personaje cambie de pose abruptamente al presionar o liberar una tecla o botón táctil.

Mantener:

- Velocidad.
- Aceleración.
- Desaceleración.
- Colisiones.
- Canasto.
- Hitbox.
- Sombras.
- Controles de PC.
- Controles táctiles.

No alterar las reglas del juego.

Sincronizar el ciclo de carrera con la velocidad efectiva para evitar que los pies parezcan deslizarse sobre el suelo.

## 8. Prioridad máxima: victoria de Hormigón

Comenzar con la misión Agua Potable Rural.

Revisar los 84 dibujos existentes de Hormigón, los 21 dibujos del niño y los 12 dibujos de celebración comunitaria, comprobando las cantidades reales del repositorio.

Mejorar especialmente:

- Expectación.
- Apertura de la llave.
- Sorpresa al aparecer el agua.
- Observación del beneficio.
- Cierre de la llave.
- Preparación del salto.
- Impulso.
- Ascenso.
- Pose aérea.
- Descenso.
- Aterrizaje.
- Recuperación.
- Aplausos.
- Baile.
- Presentación de medalla.

Generar únicamente los dibujos adicionales necesarios.

La celebración debe sentirse como una animación profesional y no como una sucesión de imágenes rígidas.

Evitar cambios de escala, parpadeos y movimientos corporales incoherentes.

La apertura de la llave, aparición del agua y presentación de la medalla deben conservar sus eventos únicos.

## 9. Celebraciones comunitarias

Mejorar las animaciones de los personajes secundarios.

Cada personaje debe conservar su identidad y vestimenta.

Crear movimientos completos de aplausos, saludos y alegría cuando corresponda.

Utilizar ritmos diferenciados.

Evitar que todos los habitantes repitan exactamente la misma pose al mismo tiempo.

Mantener contacto con el suelo.

No superponer trabajadores animados sobre duplicados presentes en el fondo.

## 10. Construcciones cinematográficas

Revisar las cuatro secuencias existentes.

Como referencia histórica:

- Puente: 45 escenas completas.
- Aeropuerto: 45 escenas completas.
- Carretera: 45 escenas completas.
- Agua Potable Rural: 60 escenas completas.

Confirmar las cantidades actuales antes de modificar.

Conservar las composiciones maestras y todas las escenas aprobadas que puedan reutilizarse.

Identificar segmentos con movimientos abruptos.

Generar escenas intermedias completas para:

- Excavación.
- Movimiento de tierra.
- Instalación de estructuras.
- Desplazamiento de maquinaria.
- Pavimentación.
- Instalación de tuberías.
- Montaje de infraestructura.
- Terminaciones.
- Inauguración.

Mantener exactamente la cámara, horizonte, paisaje, geometría, iluminación y perspectiva durante cada secuencia.

Las construcciones no deben experimentar cambios arbitrarios entre fotogramas.

No generar todas las escenas nuevamente.

No convertir las construcciones en presentaciones estáticas con fundidos.

Evaluar aproximadamente 100–140 escenas para Puente, Aeropuerto y Carretera, y 120–160 para Agua Potable Rural, únicamente si las mejoras visuales y el presupuesto de recursos lo justifican.

Mantener una duración apropiada para MOPzania.

## 11. Maquinaria y vehículos

Mejorar únicamente los movimientos que presenten discontinuidades.

Mantener maquinaria ilustrada mediante dibujos completos.

Verificar:

- Contacto de ruedas y orugas.
- Orientación.
- Sombras.
- Coherencia mecánica.
- Profundidad.
- Oclusiones.
- Continuidad de trayectorias.

Los desplazamientos de vehículos completos deben ser continuos e independientes de la frecuencia de sus poses artísticas.

No volver a ensamblar ruedas, brazos, palas, cabinas o estructuras.

No permitir vehículos flotantes.

La implementación de nuevas funcionalidades, como el tráfico final pendiente del puente, debe quedar separada del pulido de animaciones.

## 12. Optimización de WholeSceneCinema

Revisar la estrategia actual de carga, verificación y decodificación.

El sistema mantiene recursos comprimidos en caché y utiliza una superficie de canvas para presentar las escenas.

Conservar esta arquitectura cuando sea adecuada.

Evaluar una ventana de precarga y decodificación anticipada de los próximos 2–4 fotogramas, ajustable según rendimiento y memoria.

Garantizar:

- Fotograma siguiente disponible antes de su presentación.
- Ausencia de interrupciones por decodificación.
- Liberación de bitmaps que ya no se utilizarán.
- Cancelación segura al abandonar una misión.
- Limpieza completa al reiniciar.
- Ausencia de acumulaciones de memoria.

No cargar todas las escenas como texturas GPU simultáneas.

Evaluar el coste de actualización de la textura de canvas.

Medir las mejoras en lugar de asumir que cualquier precarga adicional mejora el rendimiento.

## 13. Optimización de WholePoseActor

Mejorar la reproducción de actores completos.

Mantener:

- Pivotes calibrados.
- Cajas visibles.
- Escalas aprobadas.
- Confirmación POST_RENDER.
- Trayectorias.
- Sombras.
- Estados.
- Pausa.
- Eventos narrativos.

Evitar cambios de textura redundantes cuando el dibujo solicitado no haya cambiado.

Separar la actualización de posición de la actualización de la pose artística cuando corresponda.

El desplazamiento debe aprovechar la frecuencia del motor, mientras los dibujos respetan su propia frecuencia artística.

## 14. Rendimiento y almacenamiento

Antes de incorporar nuevos fotogramas, medir el presupuesto actual de recursos.

El repositorio contiene una cantidad considerable de recursos públicos y fuentes de autoría.

No volver a aumentar su tamaño sin control.

Evaluar:

- WebP optimizado.
- Compresión visualmente equivalente.
- Atlas eficientes.
- Reutilización de ciclos existentes.
- Eliminación de versiones descartadas verificadas.
- Carga diferida.
- Liberación de memoria.
- Resolución de presentación adaptativa.

Conservar las fuentes canónicas necesarias para mantenimiento y regeneración.

No reducir indiscriminadamente la resolución.

No eliminar dibujos aprobados para maquillar las cifras.

Informar el incremento de almacenamiento por misión y el coste real de memoria durante la reproducción.

## 15. Sincronización audiovisual

Mantener la música existente durante esta fase.

Sincronizar los efectos con:

- Capturas.
- Saltos.
- Aterrizajes.
- Contactos.
- Apertura de llave.
- Flujo de agua.
- Inauguraciones.
- Presentación de medallas.

No permitir sonidos duplicados por cambios en la frecuencia artística.

No permitir sonidos fuera de tiempo.

No iniciar una nueva fase de producción musical durante este trabajo.

## 16. Pantallas y controles

Conservar la adaptación multiplataforma de la fase 5.1.

Verificar las animaciones en:

- Computadores.
- Tablets.
- Celulares.
- Orientación horizontal.
- Pantalla completa.
- Movimiento reducido.

No modificar el sistema de control salvo para corregir una regresión causada por los cambios.

Mantener el funcionamiento mediante teclado en PC y botones táctiles en móviles.

## 17. Implementación por bloques

### Bloque 5.2-A.1 — Auditoría y reproductor

Medir comportamiento actual.

Mejorar CinemaClock, validadores, reproducción y decodificación.

Validar con los dibujos existentes.

No regenerar arte todavía.

### Bloque 5.2-A.2 — Victoria piloto de Agua Potable Rural

Producir poses intermedias profesionales.

Mejorar Hormigón, agua y celebración comunitaria.

Integrar la reproducción.

Validar la ceremonia completa.

### Bloque 5.2-A.3 — Animaciones compartidas de partida

Mejorar carrera, captura, frenado y transiciones de Hormigón.

Validar en las cuatro misiones.

### Bloque 5.2-A.4 — Construcciones cinematográficas

Mejorar progresivamente:

1. Agua Potable Rural.
2. Puente.
3. Aeropuerto.
4. Carretera.

Trabajar una misión a la vez.

Preservar las composiciones aprobadas.

### Bloque 5.2-A.5 — Inauguraciones y victorias restantes

Aplicar el estándar artístico validado a las otras celebraciones.

Reutilizar animaciones compartidas cuando sea posible.

### Bloque 5.2-A.6 — Optimización y validación final

Medir rendimiento, memoria, almacenamiento y estabilidad.

Ejecutar regresiones.

Eliminar exclusivamente los recursos reemplazados cuya ausencia de referencias haya sido comprobada.

No avanzar al siguiente bloque si el anterior presenta problemas críticos.

## 18. Validación visual

Preparar hojas de contacto temporales con las poses clave y los nuevos dibujos intermedios.

Revisar las secuencias:

- A velocidad normal.
- A media velocidad.
- Fotograma por fotograma.

Comparar el comportamiento anterior y el nuevo.

Comprobar:

- Ausencia de parpadeos.
- Ausencia de deformaciones.
- Continuidad de silueta.
- Contacto con el suelo.
- Identidad de Hormigón.
- Estabilidad de escala.
- Consistencia de iluminación.
- Transiciones naturales.
- Fluidez de la victoria.
- Calidad cinematográfica.

No considerar suficiente que compile.

La evidencia debe provenir del videojuego ejecutado.

## 19. Mediciones obligatorias

Registrar antes y después:

- FPS del motor.
- FPS artísticos nominales.
- Dibujos únicos realmente presentados por segundo.
- Duración prevista y efectiva.
- Distribución de tiempos entre dibujos.
- Percentil 95 del tiempo entre fotogramas.
- Interrupciones por decodificación.
- Tiempo de preparación.
- Consumo de memoria.
- Tamaño de recursos.
- Tiempo de carga.
- Eventos duplicados.
- Fotogramas omitidos.

Distinguir las permanencias narrativas intencionadas de las interrupciones involuntarias.

No contabilizar renderizados repetidos del mismo dibujo como nuevos fotogramas artísticos.

No declarar mejoras sin mediciones.

## 20. Pruebas funcionales

Ejecutar:

npm run typecheck

npm test

npm run build

npm run test:e2e

Validar también desarrollo y preview.

Agregar pruebas para:

- Precisión temporal.
- Frecuencias de 12, 15, 18 y 24 FPS.
- Deltas variables.
- Pausa y reanudación.
- Decodificación lenta.
- Cambios de orientación.
- Cambios de misión.
- Confirmación real de fotogramas.
- Entrega única de medallas.
- Eventos narrativos.
- Liberación de recursos.
- Reinicios consecutivos.

Completar las cuatro misiones mediante controles reales.

No inyectar puntuaciones ni estados para conseguir victorias.

No modificar pruebas para ocultar regresiones.

## 21. Criterios de aceptación

La mejora se considerará satisfactoria cuando:

- Las animaciones sean perceptiblemente más fluidas.
- Los movimientos corporales se encuentren realmente dibujados.
- Las celebraciones mantengan continuidad.
- La construcción conserve escenas completas.
- Las transiciones no presenten saltos involuntarios.
- La cadencia efectiva se aproxime a la frecuencia configurada dentro de los límites del dispositivo.
- No existan fotogramas obligatorios omitidos.
- No existan medallas duplicadas.
- No se pierda la sincronización sonora.
- Los controles móviles continúen funcionando.
- No existan regresiones en las cuatro misiones.
- El coste de recursos sea medido y justificado.

Si las herramientas disponibles no permiten producir dibujos profesionales consistentes, informar el bloqueo artístico.

No reemplazar el trabajo artístico por gráficos improvisados.

## 22. Restricciones y entrega

Trabajar directamente sobre el repositorio.

No generar ZIP.

No generar respaldos completos.

No duplicar recursos.

No acumular grabaciones pesadas.

No realizar commits, push o despliegues sin autorización.

No modificar otras funcionalidades fuera de este alcance.

Entregar:

- Implementación funcional.
- URL local.
- Comparación antes y después.
- Resumen de archivos modificados.
- Cantidad de nuevos dibujos completos.
- Mediciones reales de fluidez.
- Mediciones de memoria.
- Impacto en almacenamiento.
- Resultados de pruebas.
- Limitaciones pendientes.

Comienza exclusivamente por el bloque 5.2-A.1.

Después de verificar el reproductor, utiliza Agua Potable Rural como piloto artístico, priorizando su victoria.

No extiendas los cambios artísticos al resto de las misiones hasta comprobar que la solución realmente mejora la fluidez y conserva la calidad visual.

El objetivo no es conseguir más FPS como una cifra aislada.

El objetivo es conseguir animaciones profesionales, naturales, entretenidas y coherentes mediante dibujos completos.