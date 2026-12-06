# FASE 4.4 — RECONSTRUCCIÓN PROFESIONAL DE LA MISIÓN CARRETERA

## HORMIGÓN: REGISTRO EN ACCIÓN — MOPZANIA

Actúa como un equipo senior de desarrollo de videojuegos compuesto por:

- Director artístico de videojuegos 2D.
- Ilustrador profesional de escenarios y personajes.
- Animador especializado en secuencias de fotogramas completos.
- Diseñador de niveles.
- Diseñador de experiencia de usuario infantil.
- Especialista en diseño audiovisual.
- Ingeniero de software especializado en Phaser 3, TypeScript y Vite.
- Especialista en optimización y aseguramiento de calidad.

Tu objetivo es reconstruir integralmente la misión Carretera del videojuego Hormigón: Registro en Acción, utilizando como referencia obligatoria las versiones actuales de las misiones Puente y Aeropuerto.

La misión debe quedar completamente integrada, funcional, visualmente profesional y preparada para su utilización durante MOPzania.

No se solicita una propuesta conceptual. Se requiere implementar efectivamente la nueva misión dentro del videojuego existente.

---

# 1. CONTINUIDAD ARTÍSTICA Y FUNCIONAL

La misión Carretera debe percibirse como una continuación natural de las misiones Puente y Aeropuerto.

Un niño que haya completado cualquiera de las misiones anteriores debe reconocer inmediatamente que continúa jugando el mismo videojuego.

Mantener exactamente el lenguaje visual establecido:

- Estilo cartoon 2D profesional.
- Colores vibrantes.
- Iluminación alegre.
- Paisajes chilenos.
- Profundidad visual.
- Proporciones de personajes.
- Diseño oficial de Hormigón.
- Animaciones completas por fotogramas.
- Tipografías.
- Botones.
- Interfaz arcade.
- Iconografía.
- Música.
- Efectos sonoros.
- Construcción interactiva.
- Pantalla de victoria.
- Sistema de medallas.
- Narrativa infantil.

No crear una nueva identidad gráfica.

No desarrollar un videojuego independiente.

No introducir estilos artísticos incompatibles con las misiones anteriores.

La diferencia debe estar en la obra pública, el paisaje, la maquinaria, la construcción y la celebración final.

# 2. AUDITORÍA OBLIGATORIA DEL PROYECTO ACTUAL

Antes de modificar cualquier archivo:

1. Revisar AGENTS.md.
2. Revisar el estado actual de Git.
3. Identificar la arquitectura vigente.
4. Ejecutar el videojuego.
5. Completar una partida del puente.
6. Completar una partida del aeropuerto.
7. Revisar el selector de obras recientemente actualizado.
8. Identificar los sistemas compartidos.
9. Revisar la implementación actual de Carretera.
10. Identificar recursos obsoletos que deberán reemplazarse.

Analizar especialmente:

- Motor de juego.
- Configuración de misiones.
- Carga de recursos.
- Animaciones de Hormigón.
- Catálogo de objetos.
- HUD.
- Tutorial.
- Menú de pausa.
- Reproductor cinematográfico.
- Construcción interactiva.
- Sistema de medallas.
- Pantalla de victoria.
- Almacenamiento local.
- Sistema de sonido.
- Configuración de accesibilidad.
- Selector de dificultad.
- Selector de obras.

No asumir que los nombres de archivos, clases o componentes de fases anteriores continúan vigentes.

Trabajar sobre la implementación real del repositorio.

# 3. ALCANCE Y RESTRICCIONES

Esta fase se concentra exclusivamente en la misión Carretera.

Queda prohibido:

- Reconstruir innecesariamente el menú principal.
- Rediseñar el selector de obras nuevamente.
- Modificar las misiones Puente y Aeropuerto sin justificación técnica.
- Cambiar las reglas generales del videojuego.
- Duplicar el motor de juego.
- Crear sistemas paralelos innecesarios.
- Reemplazar recursos gráficos aprobados.
- Modificar arbitrariamente la dificultad.
- Desarrollar la misión Agua Potable durante esta fase.
- Generar respaldos ZIP.
- Generar copias completas del repositorio.
- Acumular versiones descartadas de recursos.
- Realizar commits, push o despliegues sin autorización.

Mantener todas las funcionalidades existentes.

# 4. CONCEPTO DE LA MISIÓN

Nombre:

Carretera.

Concepto narrativo:

Hormigón debe ayudar a una empresa a reunir los requisitos necesarios para participar en la construcción de una carretera que conectará dos localidades de Chile.

Una vez completados los requisitos, el jugador participará en la construcción de la carretera y finalmente celebrará su inauguración.

La misión debe transmitir el beneficio de las obras públicas:

- Conectar localidades.
- Facilitar los viajes.
- Acercar a las familias.
- Mejorar el acceso a servicios.
- Facilitar el transporte de alimentos.
- Permitir que las personas lleguen a escuelas, hospitales y lugares de trabajo.

El contenido debe ser comprensible para niños de 8 a 14 años.

No convertir la misión en una explicación técnica o administrativa.

# 5. DIRECCIÓN ARTÍSTICA

Crear un paisaje chileno de gran calidad visual, utilizando como referencia artística las misiones Puente y Aeropuerto.

La carretera debe atravesar un entorno natural atractivo.

Elementos sugeridos:

- Cordillera de los Andes.
- Montañas de diferentes profundidades.
- Colinas verdes.
- Vegetación nativa estilizada.
- Árboles.
- Campos agrícolas.
- Dos localidades rurales.
- Casas de colores.
- Caminos existentes.
- Terreno destinado a la nueva carretera.
- Trabajadores.
- Maquinaria vial.
- Señalización.
- Cielo azul luminoso.
- Nubes ilustradas profesionalmente.
- Elementos ambientales animados.

El paisaje debe sentirse vivo, alegre y reconocible.

Evitar:

- Fondos planos.
- Montañas geométricas genéricas.
- Árboles construidos mediante círculos y rectángulos.
- Caminos sin perspectiva.
- Paisajes vacíos.
- Colores apagados.
- Elementos sin relación espacial.
- Exceso de decoración que dificulte la jugabilidad.

La obra debe ser la protagonista del escenario.

# 6. COMPOSICIÓN MAESTRA DE LA CARRETERA TERMINADA

Antes de generar animaciones, crear una composición maestra completa de la carretera terminada.

Esta composición será la referencia definitiva de todas las etapas.

Utilizar la resolución lógica actual del videojuego, tomando como referencia una composición panorámica de 1920 × 1080 o superior cuando corresponda.

La composición debe incluir:

- Carretera pavimentada continua.
- Dos sentidos de circulación.
- Demarcación vial coherente.
- Bermas.
- Señalización.
- Barreras de seguridad donde corresponda.
- Conexiones con ambas localidades.
- Caminos de acceso.
- Paisaje natural.
- Vehículos correctamente proporcionados.
- Espacios para trabajadores.
- Iluminación consistente.

La carretera debe tener un recorrido visual atractivo, con curvas suaves y profundidad.

Debe conectar lugares reconocibles dentro de la composición.

No construir una carretera que simplemente aparezca como una franja horizontal de asfalto.

No generar caminos que terminen abruptamente.

No permitir que la carretera desaparezca detrás de elementos sin una continuidad espacial lógica.

Definir desde esta composición:

- Cámara.
- Horizonte.
- Perspectiva.
- Geometría del terreno.
- Trazado definitivo.
- Puntos de conexión.
- Carriles.
- Trayectorias de vehículos.
- Escalas.
- Sombras.
- Oclusiones.
- Espacio reservado para la interfaz.

Mantener estas referencias durante toda la producción artística.

# 7. REGLA FUNDAMENTAL: FOTOGRAMAS COMPLETOS

Esta condición es obligatoria y no negociable.

Todas las animaciones de personajes, maquinaria y vehículos deben utilizar fotogramas completos.

La construcción cinematográfica de la carretera debe utilizar fotogramas de escenas completas.

Queda prohibido representar maquinaria mediante ensamblajes de:

- Ruedas independientes.
- Cabinas independientes.
- Brazos independientes.
- Palas independientes.
- Cuchillas independientes.
- Tolvas independientes.
- Rodillos independientes.
- Componentes rotados mediante código.

Queda prohibido construir la carretera visualmente mediante:

- Rectángulos de asfalto superpuestos.
- Segmentos que aparecen de manera independiente.
- Líneas dibujadas progresivamente mediante código como sustituto del arte.
- Piezas que se desplazan para formar la carretera.
- Texturas estiradas artificialmente.
- Capas improvisadas que generan espacios vacíos.

Cada fotograma debe representar un objeto completo o una escena completa, según corresponda.

Las animaciones deben mostrar movimientos reales dibujados dentro de los fotogramas.

Se permite utilizar código para reproducir secuencias, controlar trayectorias, gestionar estados, profundidad, colisiones y tiempos.

No utilizar rotaciones, deformaciones o pulsaciones de escala como sustituto de una animación profesional.

Los sistemas de construcción por piezas existentes en versiones anteriores de Carretera deberán eliminarse cuando se compruebe que ya no tienen dependencias activas.

# 8. ESCENARIO INICIAL DE LA PARTIDA

Diseñar el escenario donde Hormigón recogerá los requisitos.

Debe representar el terreno donde se construirá la futura carretera.

Incluir:

- Localidades que necesitan una mejor conexión.
- Caminos rurales existentes.
- Terreno natural.
- Trabajadores revisando el proyecto.
- Profesionales con planos.
- Maquinaria preparada para trabajar.
- Señalización de futura construcción.
- Paisaje natural animado.

La carretera definitiva no debe aparecer terminada durante la partida.

El jugador debe comprender que está preparando a su empresa para realizar una nueva obra.

Mantener una superficie de juego clara y amplia.

Los objetos recolectables deben destacar respecto del fondo.

No incorporar elementos decorativos que puedan confundirse con los objetos del juego.

# 9. PROFUNDIDAD Y PERSPECTIVA

Todos los elementos deben respetar una perspectiva común.

Mantener coherencia entre:

- Hormigón.
- Trabajadores.
- Maquinaria.
- Vehículos.
- Casas.
- Árboles.
- Carretera.
- Montañas.

Los personajes del fondo deben tener un tamaño que permita reconocer sus acciones.

No incorporar personas excesivamente pequeñas.

Las máquinas deben mantener contacto con el terreno.

Las sombras deben corresponder a la posición real de los objetos.

Los vehículos deben seguir las superficies existentes.

No permitir maquinaria flotando, atravesando piedras o desplazándose sobre vegetación.

No modificar arbitrariamente la escala de los elementos para simular profundidad.

# 10. HORMIGÓN

Reutilizar el personaje y las animaciones aprobadas de las misiones anteriores.

Mantener exactamente:

- Diseño.
- Casco.
- Dos antenas.
- Chaleco.
- Colores.
- Proporciones.
- Expresiones.
- Silueta.
- Personalidad.

No generar una versión diferente de Hormigón.

No modificar arbitrariamente su tamaño.

No duplicar los recursos compartidos.

Reutilizar las animaciones existentes de:

- Reposo.
- Movimiento.
- Captura.
- Colisión.
- Celebración.
- Revisión de requisitos.
- Construcción.
- Victoria.

Si se necesitan animaciones específicas de Carretera, generarlas mediante fotogramas completos.

Ejemplos:

- Hormigón señalando el camino.
- Hormigón observando la pavimentación.
- Hormigón sosteniendo una señal de inauguración.
- Hormigón saludando a los primeros vehículos.

No utilizar movimientos pélvicos inapropiados.

No utilizar cambios de escala para simular respiración, saltos o celebraciones.

# 11. TRABAJADORES Y PERSONAJES SECUNDARIOS

Incorporar personajes relacionados con la construcción vial.

Ejemplos:

- Ingeniero revisando planos.
- Topógrafo realizando mediciones.
- Trabajador instalando señalización.
- Operador de maquinaria.
- Trabajador supervisando la pavimentación.
- Habitantes de las localidades.

Cada personaje debe tener una identidad visual diferenciada.

No duplicar exactamente el mismo trabajador en distintas posiciones.

No incorporar personajes estáticos en el fondo y superponer posteriormente sus duplicados animados.

Las animaciones deben conservar:

- Casco.
- Chaleco.
- Herramientas.
- Extremidades.
- Proporciones.
- Vestimenta.
- Sombras.

Utilizar secuencias completas para caminatas, gestos y acciones.

No permitir que desaparezcan elementos de seguridad entre fotogramas.

# 12. MAQUINARIA VIAL PROFESIONAL

La maquinaria debe ser reconocible y coherente con sus funciones.

Incorporar, según las necesidades de la escena:

## Excavadora

Utilizada para retirar material y preparar el terreno.

Debe mostrar movimientos completos y coherentes del brazo y la pala dentro de cada fotograma.

## Motoniveladora

Utilizada para nivelar y perfilar el terreno.

Debe tener una estructura reconocible, ruedas correctamente ubicadas y cuchilla integrada en cada fotograma.

## Camión tolva

Utilizado para transportar materiales.

Debe mostrar una secuencia completa de descarga, manteniendo estabilidad y contacto con el suelo.

## Pavimentadora

Utilizada para extender el asfalto.

Debe representar correctamente el avance de la máquina y la superficie pavimentada detrás de ella.

## Rodillo compactador

Utilizado para compactar las capas de la carretera.

Debe desplazarse sobre la superficie correspondiente.

## Camión de señalización

Utilizado durante las terminaciones.

Puede incorporar una secuencia de trabajadores instalando señales.

Toda maquinaria debe estar ilustrada como un objeto completo.

No utilizar piezas mecánicas independientes.

No crear máquinas mediante formas geométricas básicas.

No representar movimientos mecánicamente imposibles.

# 13. ANIMACIONES DE MAQUINARIA

Generar secuencias profesionales según las necesidades reales de cada máquina.

Como referencia inicial:

| Animación | Fotogramas orientativos |
|---|---:|
| Excavadora trabajando | 16–24 |
| Motoniveladora avanzando | 12–16 |
| Camión descargando | 16–24 |
| Pavimentadora trabajando | 12–20 |
| Rodillo compactando | 8–12 |
| Trabajador caminando | 12–16 |
| Instalación de señalización | 12–20 |

Estas cantidades son orientativas.

No generar fotogramas redundantes únicamente para alcanzar una cantidad.

Priorizar la calidad, continuidad y fluidez.

Cada secuencia debe mantener:

- Diseño.
- Dimensiones.
- Orientación.
- Iluminación.
- Punto de anclaje.
- Contacto con el terreno.
- Continuidad del movimiento.

Revisar individualmente los fotogramas críticos.

Si una acción está incorporada directamente en la secuencia cinematográfica completa, no duplicar innecesariamente sus recursos como animaciones independientes.

# 14. ANIMACIÓN AMBIENTAL

El escenario debe sentirse vivo.

Incorporar animaciones ambientales coherentes con las misiones anteriores:

- Nubes desplazándose suavemente.
- Vegetación movida por el viento.
- Aves en la distancia.
- Trabajadores realizando actividades.
- Vehículos circulando por caminos existentes.
- Polvo controlado durante trabajos de terreno.
- Movimiento ambiental de maquinaria.

No utilizar partículas excesivas.

No dificultar la identificación de los objetos recolectables.

No introducir animaciones que distraigan constantemente al jugador.

La cámara debe permanecer estable durante la partida, salvo que la arquitectura actual contemple transiciones controladas.

# 15. OBJETOS RECOLECTABLES Y DISTRACTORES

Reutilizar exactamente el catálogo de objetos existente.

Mantener las cuatro categorías educativas:

- Profesionales.
- Experiencia.
- Recursos económicos.
- Documentos.

Utilizar los mismos iconos que aparecen en:

- Tutorial.
- HUD.
- Partida.
- Resultados.

Mantener los mismos distractores y reglas existentes.

No crear iconos nuevos para representar los mismos requisitos.

No introducir materiales de construcción como sustitutos de los requisitos del Registro.

El jugador debe comprender que necesita preparar a su empresa, independientemente del tipo de obra pública.

Los materiales y máquinas pueden aparecer durante la construcción, pero no deben confundirse con los requisitos que se recogen durante la partida.

# 16. JUGABILIDAD

Reutilizar el motor de juego existente.

Mantener:

- Controles.
- Movimiento.
- Captura de objetos.
- Colisiones.
- Distractores.
- Bonificaciones.
- Combos.
- Puntajes.
- Temporizador.
- Dificultades.
- Pausa.
- Récords.
- Configuración de sonido.

No modificar las reglas generales.

No implementar un segundo sistema de generación de objetos.

No duplicar sistemas de colisión.

No cambiar arbitrariamente la duración de la partida.

La misión debe integrarse mediante la configuración correspondiente.

El niño debe poder cambiar de Puente a Aeropuerto y Carretera sin aprender nuevos controles.

# 17. INTERFAZ DE USUARIO

Reutilizar exactamente la interfaz profesional de las misiones anteriores.

Mantener:

- Estilo arcade.
- Colores.
- Tipografías.
- Distribución.
- Tamaños.
- Indicadores.
- Animaciones.
- Botones.
- Menú de pausa.
- Configuración de sonido.
- Controles táctiles.

Adaptar exclusivamente los elementos relacionados con la misión.

No aumentar el tamaño del HUD.

No cubrir innecesariamente el escenario.

No incorporar paneles administrativos.

No utilizar hojas de papel, pergaminos u otros fondos incompatibles con el diseño actual.

# 18. NARRATIVA INFANTIL

Utilizar mensajes cortos, positivos y entretenidos.

Introducción:

«¡Hoy construiremos una carretera para conectar a más personas!»

Objetivo:

«¡Ayuda a Hormigón a preparar su equipo!»

Durante la partida:

«¡Un gran equipo necesita personas que sepan construir!»

«¡La experiencia nos ayuda a hacer grandes obras!»

«¡Ya casi tenemos todo listo!»

Requisitos completados:

«¡Excelente! ¡Tu equipo está preparado!»

Revisión:

«¡Revisemos que esté todo listo!»

Inscripción:

«¡Tu empresa ya está inscrita!»

Inicio de la obra:

«¡Tu equipo ganó el desafío! ¡Vamos a construir nuestra carretera!»

Construcción:

«¡Manos a la obra!»

Finalización:

«¡Nuestra carretera está lista!»

Celebración:

«¡Ahora las familias estarán más cerca!»

Evitar expresiones jurídicas, administrativas o advertencias innecesarias para niños.

No utilizar frases como «esta aprobación no tiene validez real».

Mantener la precisión educativa sin transformar el videojuego en una capacitación normativa.

La inscripción en el Registro no debe presentarse como una garantía automática de adjudicación.

# 19. CONSTRUCCIÓN CINEMATOGRÁFICA DE LA CARRETERA

Esta es la sección más importante de la misión.

Reutilizar el sistema cinematográfico de escenas completas implementado en las misiones anteriores.

La carretera debe construirse mediante una secuencia de fotogramas completos que muestre la transformación del paisaje.

No utilizar el sistema anterior de construcción por partes.

Todos los fotogramas deben compartir:

- Cámara.
- Horizonte.
- Perspectiva.
- Montañas.
- Vegetación.
- Ubicación de localidades.
- Trazado de la carretera.
- Dirección de iluminación.
- Escalas.
- Proporciones.
- Continuidad espacial.

La carretera debe mantener exactamente el mismo trazado desde el inicio hasta su finalización.

No permitir que las curvas cambien de posición.

No permitir que aparezcan caminos desconectados.

No permitir que las localidades cambien de ubicación.

No permitir que el paisaje se transforme arbitrariamente entre fotogramas.

La secuencia debe mostrar una evolución visual progresiva y comprensible.

# 20. ETAPAS DE CONSTRUCCIÓN

## Etapa 0 — El camino por construir

Mostrar el terreno natural y las localidades que necesitan conectarse.

El futuro trazado debe ser reconocible.

No mostrar la carretera terminada.

## Etapa 1 — Preparación del terreno

Mostrar:

- Excavadoras.
- Retiro de material.
- Trabajos iniciales.
- Preparación del trazado.
- Movimiento de tierra.

La maquinaria debe estar correctamente apoyada sobre el terreno.

## Etapa 2 — Nivelación y bases

Mostrar:

- Motoniveladoras.
- Camiones transportando materiales.
- Preparación de la superficie.
- Extendido de material granular.
- Compactación.

La base de la carretera debe seguir el trazado definitivo.

## Etapa 3 — Pavimentación

Mostrar:

- Pavimentadora avanzando.
- Camiones suministrando material.
- Superficie de asfalto desarrollándose progresivamente.
- Rodillos compactadores.

El avance del pavimento debe estar dibujado dentro de cada fotograma completo.

No simularlo mediante rectángulos negros que se expanden.

## Etapa 4 — Terminaciones

Mostrar:

- Demarcación vial.
- Señalización.
- Bermas.
- Barreras de seguridad donde corresponda.
- Conexiones con los caminos de acceso.

No permitir elementos flotantes o mal alineados.

## Etapa 5 — Carretera terminada

Mostrar la carretera completamente construida.

Debe existir continuidad entre las localidades.

La superficie debe estar terminada, sin espacios vacíos ni interrupciones.

## Etapa 6 — Inauguración

Mostrar a Hormigón y los trabajadores celebrando.

Representar la apertura de la carretera.

## Etapa 7 — Primer recorrido

Mostrar vehículos circulando por la nueva carretera y llegando a sus destinos.

La obra debe transmitir claramente su beneficio para las personas.

Estas etapas son una representación educativa simplificada de una obra vial, no una reproducción exhaustiva de un procedimiento constructivo real.

# 21. PRODUCCIÓN DE FOTOGRAMAS CINEMATOGRÁFICOS

Generar primero la composición maestra final.

A partir de ella, desarrollar las etapas anteriores utilizando referencias visuales consistentes.

Producir fotogramas intermedios que permitan observar:

- Desplazamiento de maquinaria.
- Evolución del terreno.
- Avance de la pavimentación.
- Compactación.
- Terminaciones.
- Inauguración.
- Circulación de vehículos.

Tomar como referencia la cantidad de fotogramas y duración efectiva de las misiones Puente y Aeropuerto.

Evaluar inicialmente una secuencia de entre 45 y 90 fotogramas completos, ajustando la cantidad según calidad, continuidad y rendimiento.

No utilizar ocho imágenes estáticas con transiciones de opacidad como sustituto de una animación completa.

No utilizar interpolaciones que deformen máquinas, edificios o caminos.

No generar cientos de imágenes innecesarias.

Si las herramientas disponibles no permiten generar secuencias con continuidad suficiente, informar el bloqueo.

No sustituir arte profesional por gráficos improvisados.

# 22. CONSTRUCCIÓN INTERACTIVA

Reutilizar el sistema de construcción interactiva existente.

Adaptar únicamente los textos, hitos y secuencias de Carretera.

## Interacción 1 — ¡Preparemos el camino!

Texto:

«¡Necesitamos una base firme para nuestra carretera!»

Botón:

«¡A trabajar!»

Acción:

Reproducir las etapas de preparación del terreno y nivelación.

## Interacción 2 — ¡Construyamos la carretera!

Texto:

«¡Vamos a pavimentar el camino que unirá a las familias!»

Botón:

«¡Pavimentar!»

Acción:

Reproducir la construcción del pavimento, compactación y terminaciones.

## Interacción 3 — ¡Abramos el camino!

Texto:

«¡Nuestra carretera está lista! ¡Que comience la aventura!»

Botón:

«¡Inaugurar!»

Acción:

Reproducir la inauguración y el primer recorrido de los vehículos.

Mantener:

- Estilo visual de los paneles.
- Animaciones.
- Indicadores de progreso.
- Controles.
- Avance automático por inactividad, si existe.
- Compatibilidad táctil.
- Pausa.
- Accesibilidad.

No crear un sistema independiente para estas interacciones.

No prolongar innecesariamente la experiencia durante MOPzania.

# 23. INAUGURACIÓN DE LA CARRETERA

La inauguración debe ser un momento emocionante.

Mostrar:

- Hormigón celebrando.
- Trabajadores orgullosos.
- Señalización terminada.
- Apertura del camino.
- Confeti moderado.
- Música de celebración.
- Primeros vehículos circulando.

Si se incorpora una cinta inaugural, utilizar una animación completa y coherente.

La cinta debe desaparecer mediante una acción visual comprensible.

No dejar elementos de inauguración flotando sobre la carretera.

No iniciar el tránsito antes de que la obra esté completamente terminada.

# 24. VEHÍCULOS Y BENEFICIO CIUDADANO

Incorporar vehículos que permitan comprender la utilidad de la carretera.

Ejemplos:

## Bus escolar

Representa que los niños pueden llegar más fácilmente a sus escuelas.

## Ambulancia

Representa una mejor conexión con centros de salud.

No utilizar sirenas estridentes ni situaciones de emergencia que puedan asustar a los jugadores.

## Camión de alimentos

Representa el transporte de productos hacia las localidades.

## Automóvil familiar

Representa la posibilidad de viajar y visitar a otras personas.

## Bus de pasajeros

Representa una mejor conexión entre localidades.

Cada vehículo debe ser una ilustración completa.

Mantener el estilo de los vehículos existentes en Puente y Aeropuerto.

Reutilizar recursos compatibles cuando corresponda.

No generar versiones duplicadas sin necesidad.

# 25. ANIMACIÓN DE LOS VEHÍCULOS

Los vehículos deben circular de manera convincente.

Utilizar fotogramas completos para:

- Movimiento de ruedas.
- Cambios de orientación.
- Cambios de perspectiva.
- Giros.
- Detenciones.
- Arranque.

Se permite trasladar el vehículo completo mediante código sobre una trayectoria previamente definida.

No utilizar ruedas independientes superpuestas.

No rotar arbitrariamente vehículos para adaptarlos a las curvas.

No permitir que los vehículos:

- Floten.
- Salgan de la carretera.
- Atraviesen casas.
- Circulen sobre vegetación.
- Desaparezcan repentinamente.
- Cambien de tamaño sin justificación.
- Se superpongan entre sí.
- Circulen por segmentos sin terminar.

Mantener una velocidad visual coherente con el entorno.

# 26. TRAYECTORIAS Y CIRCULACIÓN

Definir las trayectorias utilizando la composición maestra de la carretera terminada.

Cada trayectoria debe considerar:

- Sentido de circulación.
- Carril correspondiente.
- Curvas.
- Puntos de contacto con el suelo.
- Profundidad.
- Perspectiva.
- Oclusiones.
- Entrada.
- Salida.

Utilizar puntos de control o curvas de trayectoria cuando sea necesario.

La trayectoria debe seguir la superficie real dibujada en el escenario.

No utilizar desplazamientos horizontales genéricos.

Mantener circulación por el lado derecho correspondiente al sentido de avance.

Validar que los vehículos puedan completar el recorrido sin abandonar la carretera.

Cuando un vehículo desaparezca detrás de árboles, casas o montañas, debe hacerlo mediante una oclusión natural.

Utilizar herramientas de depuración para visualizar las trayectorias durante el desarrollo.

No incluir estas herramientas en la experiencia final.

# 27. ESCENA FINAL Y CELEBRACIÓN

La escena final debe mostrar claramente las dos localidades conectadas.

La carretera debe estar completamente terminada.

Mostrar vehículos llegando a sus destinos.

Incorporar personas saludando y celebrando cuando corresponda.

Hormigón debe mantener el protagonismo.

Narrativa sugerida:

«¡Lo conseguimos!»

«¡Ahora los niños podrán llegar a sus escuelas, las familias podrán viajar y los alimentos llegarán a más lugares!»

«¡Construimos una carretera que conecta a Chile!»

La celebración debe transmitir alegría y satisfacción.

No utilizar animaciones exageradas que deformen a Hormigón.

No utilizar pulsaciones de escala como sustituto de una celebración real.

# 28. PANTALLA DE VICTORIA

Reutilizar la pantalla de victoria de las misiones anteriores.

Mantener exactamente:

- Diseño.
- Distribución.
- Estilo arcade.
- Tipografía.
- Animaciones.
- Puntaje.
- Mejor racha.
- Récord.
- Requisitos completados.
- Botones.
- Accesibilidad.

Adaptar los textos de la misión.

Título:

«¡MISIÓN COMPLETADA!»

Mensaje:

«¡Construiste una carretera que conecta a Chile!»

Reconocimiento:

«¡Constructor de caminos!»

La carretera terminada debe permanecer visible de manera coherente con la pantalla de resultados.

Mostrar exclusivamente los resultados reales de la partida.

No inventar puntajes, récords o medallas.

# 29. MEDALLA DE CARRETERA

Diseñar una medalla específica para esta misión.

Debe pertenecer visualmente a la misma colección que las medallas de Puente y Aeropuerto.

Mantener:

- Forma general.
- Borde.
- Material visual.
- Iluminación.
- Sombras.
- Proporciones.
- Colores.
- Calidad gráfica.
- Animación de presentación.

El símbolo central debe representar una carretera que se extiende hacia el horizonte, preferentemente con montañas y una demarcación vial reconocible.

Nombre:

Constructor de caminos.

No utilizar emojis como sustitutos del arte.

No utilizar medallas genéricas descargadas de internet.

Integrar la medalla con el sistema de progreso existente.

No crear otro sistema de almacenamiento.

Entregarla únicamente cuando se cumplan las condiciones reales de victoria.

# 30. MÚSICA Y EFECTOS SONOROS

Mantener la identidad musical de Hormigón.

La música debe ser:

- Alegre.
- Dinámica.
- Entretenida.
- Apropiada para niños.
- Coherente con Puente y Aeropuerto.

Reutilizar las pistas compartidas.

Incorporar sonidos específicos cuando sean necesarios:

- Excavadora.
- Motoniveladora.
- Camión descargando.
- Pavimentadora.
- Rodillo compactador.
- Vehículos circulando.
- Inauguración.
- Celebración.

Sincronizar los efectos con los acontecimientos visuales.

No reproducir permanentemente sonidos de maquinaria.

No saturar la mezcla sonora.

No utilizar música lenta o monótona.

No sustituir música profesional por tonos básicos generados mediante código.

Respetar las configuraciones de volumen, silencio y pausa.

Utilizar únicamente recursos originales o con licencias compatibles.

Si no existe capacidad para generar audio adecuado, reutilizar los recursos existentes e informar los pendientes.

# 31. INTEGRACIÓN CON EL SELECTOR DE OBRAS

Utilizar el selector de obras recientemente rediseñado.

No reconstruirlo.

Actualizar únicamente la tarjeta correspondiente a Carretera.

Utilizar una ilustración derivada de la composición maestra terminada.

Nombre:

Carretera.

Descripción:

«¡Abre nuevos caminos y conecta a las familias de Chile!»

Mantener:

- Estilo de tarjeta.
- Botón de juego.
- Animaciones.
- Selección de dificultad.
- Indicadores de progreso.
- Récords.
- Medallas.
- Navegación.

No habilitar la nueva versión de la misión hasta que sus recursos y funcionalidades estén completos y validados.

# 32. ARQUITECTURA TÉCNICA

Utilizar la arquitectura actual del videojuego.

La misión debe definirse mediante configuración y componentes específicos cuando corresponda.

Identificar los elementos configurables:

- Identificador.
- Nombre.
- Escenario.
- Recursos.
- Manifiesto cinematográfico.
- Hitos interactivos.
- Textos.
- Medalla.
- Sonidos.
- Trayectorias.
- Celebración.
- Configuración de resultados.

Reutilizar los sistemas compartidos.

No copiar íntegramente los archivos de Puente o Aeropuerto para crear una tercera implementación independiente.

Generalizar componentes únicamente cuando sea necesario.

Mantener separación entre:

- Lógica de juego.
- Presentación.
- Configuración de misión.
- Recursos.
- Animaciones.
- Cinemáticas.
- Sonido.

Evitar referencias rígidas que impidan incorporar posteriormente nuevas obras.

# 33. OPTIMIZACIÓN Y GESTIÓN DE RECURSOS

Respetar estrictamente la limpieza del repositorio.

El proyecto anteriormente alcanzó tamaños excesivos debido a respaldos y recursos redundantes.

No repetir ese problema.

Reutilizar:

- Hormigón.
- Animaciones comunes.
- Objetos recolectables.
- Distractores.
- Tipografías.
- Música.
- Componentes de interfaz.
- Efectos compartidos.
- Vehículos compatibles.

Conservar únicamente los recursos exclusivos de Carretera que sean necesarios.

Eliminar los recursos antiguos de Carretera cuando se compruebe que han sido reemplazados completamente.

No conservar:

- Propuestas descartadas.
- Versiones intermedias innecesarias.
- Animaciones obsoletas.
- Composiciones duplicadas.
- Capturas de pruebas redundantes.
- Grabaciones pesadas.
- Respaldos ZIP.
- Copias completas.

Utilizar formatos optimizados para web sin deteriorar la calidad visual.

No reducir indiscriminadamente la resolución de las imágenes.

Medir el tamaño real incorporado por esta misión.

# 34. CARGA DIFERIDA

Los recursos exclusivos de Carretera no deben cargarse innecesariamente durante el inicio del videojuego.

Reutilizar el sistema de carga por misión.

Al seleccionar Carretera:

- Cargar los recursos necesarios.
- Preparar las animaciones.
- Preparar el escenario.
- Mostrar una transición de carga coherente.

Evaluar la precarga progresiva de las secuencias cinematográficas durante la partida.

Garantizar que todos los fotogramas necesarios estén disponibles antes de comenzar la construcción.

Liberar los recursos exclusivos cuando corresponda.

No eliminar recursos compartidos que necesiten otras misiones.

Evitar fugas de memoria durante cambios de misión.

# 35. ACCESIBILIDAD Y EXPERIENCIA MOPZANIA

Mantener compatibilidad con:

- Teclado.
- Ratón.
- Pantalla táctil.
- Pantalla completa.
- Movimiento reducido.
- Configuración de sonido.

Los niños deben comprender la misión sin ayuda constante de un adulto.

Mantener textos breves.

Utilizar botones claros y suficientemente grandes.

Evitar destellos intensos.

No introducir instrucciones excesivas.

Mantener una duración de experiencia compatible con la rotación de participantes durante MOPzania.

No solicitar nombres, edades, correos ni otros datos personales.

# 36. RENDIMIENTO

Mantener como objetivo una experiencia fluida de 60 FPS en condiciones adecuadas de hardware.

Medir:

- Tiempo de carga inicial.
- Tiempo de carga de Carretera.
- Consumo de memoria.
- Fluidez de la partida.
- Fluidez de las animaciones.
- Reproducción cinematográfica.
- Circulación de vehículos.
- Cambio entre misiones.
- Reinicios consecutivos.

No cargar simultáneamente todos los fotogramas de todas las obras.

No declarar resultados de rendimiento sin mediciones.

No sacrificar la calidad artística para alcanzar arbitrariamente una meta de almacenamiento.

# 37. VALIDACIÓN VISUAL OBLIGATORIA

Ejecutar el videojuego en un navegador real.

Revisar las tres misiones en condiciones comparables.

Resoluciones mínimas de validación:

- 1920 × 1080.
- 1366 × 768.
- 1280 × 720.
- Pantalla táctil horizontal.

Comparar:

- Calidad gráfica.
- Estilo.
- Colores.
- Iluminación.
- Proporciones.
- Tamaño de Hormigón.
- Interfaz.
- Profundidad.
- Maquinaria.
- Trabajadores.
- Construcción.
- Celebración.
- Medallas.

Revisar individualmente los fotogramas críticos.

Comprobar que la carretera permanezca en la misma posición durante toda la construcción.

Verificar que los vehículos mantengan contacto con la superficie.

No considerar suficiente que el código compile.

# 38. PRUEBAS FUNCIONALES

Validar como mínimo:

- Selector de obras.
- Selección de Carretera.
- Selección de dificultad.
- Tutorial.
- Inicio de partida.
- Movimiento.
- Captura de requisitos.
- Distractores.
- Bonificaciones.
- Combos.
- Puntaje.
- Pausa.
- Reanudación.
- Victoria.
- Misión incompleta.
- Construcción interactiva.
- Avance automático por inactividad.
- Pausa durante la construcción.
- Reproducción de fotogramas.
- Inauguración.
- Circulación de vehículos.
- Entrega de medalla.
- Registro de récord.
- Reinicio.
- Regreso al inicio.
- Cambio de misión.

Ejecutar partidas consecutivas alternando Puente, Aeropuerto y Carretera.

Comprobar que no queden temporizadores, sonidos, eventos o recursos activos de la misión anterior.

Una misión incompleta no debe mostrar la carretera terminada ni entregar la medalla de victoria.

# 39. VALIDACIÓN TÉCNICA

Ejecutar los comandos disponibles en package.json.

Como mínimo, cuando estén definidos:

npm run typecheck

npm run build

npm test

npm run test:e2e

Ejecutar también:

npm run dev

npm run preview

Revisar la consola y las solicitudes de red del navegador.

Comprobar que no existan:

- Errores JavaScript.
- Errores 404.
- Texturas faltantes.
- Fotogramas inexistentes.
- Audios faltantes.
- Manifiestos inválidos.
- Referencias obsoletas.
- Problemas de rutas.
- Fugas de memoria evidentes.
- Errores al cambiar de misión.

Agregar pruebas específicas para Carretera.

No modificar pruebas existentes para ocultar regresiones.

No declarar pruebas exitosas si no fueron ejecutadas.

# 40. ORDEN OBLIGATORIO DE IMPLEMENTACIÓN

Dividir el trabajo en bloques controlados.

## Bloque 4.4-A — Dirección artística

- Auditar Puente y Aeropuerto.
- Crear composición maestra de Carretera.
- Definir perspectiva.
- Definir trazado.
- Definir localidades.
- Definir trayectorias.
- Validar coherencia artística.

## Bloque 4.4-B — Escenario y partida

- Implementar el escenario inicial.
- Integrar Hormigón.
- Reutilizar HUD.
- Integrar trabajadores.
- Integrar maquinaria.
- Validar jugabilidad.

## Bloque 4.4-C — Construcción cinematográfica

- Generar fotogramas completos.
- Integrar manifiestos.
- Reutilizar el reproductor cinematográfico.
- Implementar las interacciones.
- Validar continuidad visual.

## Bloque 4.4-D — Inauguración y circulación

- Integrar vehículos completos.
- Definir trayectorias.
- Validar contacto con el suelo.
- Implementar inauguración.
- Mostrar beneficio ciudadano.

## Bloque 4.4-E — Victoria y medallas

- Adaptar pantalla de victoria.
- Generar medalla específica.
- Integrar narrativa infantil.
- Validar progreso y récords.

## Bloque 4.4-F — Integración y optimización

- Actualizar tarjeta de Carretera.
- Eliminar recursos obsoletos.
- Optimizar carga.
- Ejecutar pruebas.
- Validar las tres misiones.

No avanzar sobre un bloque que presente errores artísticos críticos.

Mantener el videojuego ejecutable durante todo el proceso.

Si existe un bloqueo que impida producir arte profesional, detener el bloque afectado e informar el problema.

No improvisar recursos de baja calidad para declarar una fase terminada.

# 41. CRITERIOS DE RECHAZO INMEDIATO

La implementación será rechazada si presenta cualquiera de estos problemas:

- Estilo gráfico incompatible con Puente o Aeropuerto.
- Hormigón rediseñado.
- Maquinaria ensamblada mediante piezas.
- Animaciones basadas exclusivamente en rotaciones o escalado.
- Carretera construida mediante rectángulos superpuestos.
- Fotogramas sin continuidad.
- Cambios arbitrarios de perspectiva.
- Localidades que cambian de posición.
- Trabajadores duplicados.
- Cascos que desaparecen.
- Maquinaria flotante.
- Vehículos circulando fuera de la carretera.
- Pavimento incompleto.
- Caminos desconectados.
- Señalización flotante.
- Vehículos circulando antes de terminar la obra.
- Fondos genéricos.
- Interfaz administrativa.
- Textos inadecuados para niños.
- Música monótona.
- Medallas incompatibles.
- Pérdida de funcionalidades existentes.
- Duplicación innecesaria de código.
- Duplicación innecesaria de recursos.
- Generación de archivos ZIP.
- Pruebas declaradas sin ejecución.

# 42. CRITERIOS DE ACEPTACIÓN FINAL

La misión Carretera se considerará terminada únicamente cuando:

- Parezca una continuación natural de Puente y Aeropuerto.
- Mantenga la identidad gráfica del videojuego.
- Reutilice la jugabilidad existente.
- Utilice animaciones completas por fotogramas.
- Tenga un escenario profesional.
- Muestre maquinaria coherente.
- Muestre trabajadores correctamente animados.
- Presente una construcción cinematográfica continua.
- Permita participar en la construcción.
- Muestre una carretera completamente terminada.
- Conecte visualmente dos localidades.
- Muestre vehículos circulando correctamente.
- Explique el beneficio ciudadano mediante la experiencia.
- Utilice narrativa infantil.
- Entregue una medalla específica.
- Reutilice la pantalla de victoria.
- Funcione en desarrollo y producción.
- No introduzca regresiones en las otras misiones.
- No acumule archivos innecesarios.

# 43. ENTREGA FINAL

Trabajar directamente sobre el repositorio actual.

No generar ZIP.

No generar respaldos.

No duplicar el proyecto.

No realizar commits.

No realizar push.

No desplegar automáticamente.

Entregar:

- Implementación funcional.
- URL local para probar el videojuego.
- Resumen de archivos modificados.
- Resumen de archivos nuevos.
- Resumen de archivos eliminados.
- Cantidad real de fotogramas implementados.
- Tamaño de los nuevos recursos.
- Resultados reales de las pruebas.
- Mediciones de rendimiento.
- Problemas pendientes.
- Evidencia visual del videojuego funcionando.

Mostrar una comparación visual entre Puente, Aeropuerto y Carretera.

Proporcionar evidencia de una partida completa de Carretera, incluyendo:

- Inicio.
- Recolección de requisitos.
- Pausa.
- Construcción interactiva.
- Pavimentación.
- Inauguración.
- Circulación de vehículos.
- Pantalla de victoria.
- Entrega de medalla.

No almacenar grabaciones pesadas innecesarias dentro del repositorio.

No presentar únicamente imágenes conceptuales como resultado final.

El objetivo es que Hormigón: Registro en Acción disponga de una tercera misión profesional, entretenida, educativa y completamente coherente con las aventuras anteriores.

Comienza ahora con la auditoría del proyecto y la definición de la composición maestra de Carretera.

Implementa la misión siguiendo el orden establecido y priorizando la calidad artística, la continuidad visual, la animación por fotogramas completos y la experiencia infantil.