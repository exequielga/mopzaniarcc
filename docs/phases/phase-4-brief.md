# PROYECTO MOPZANIA
# HORMIGÓN: REGISTRO EN ACCIÓN

## FASE 4 — EXPANSIÓN DEL MUNDO, NUEVAS OBRAS PÚBLICAS, POTENCIADORES, REJUGABILIDAD Y ACABADO COMERCIAL

---

## 1. ROL PROFESIONAL

Actúa como un equipo senior de producción de videojuegos comerciales 2D, integrado por especialistas en:

- Dirección artística.
- Concept art.
- Environment art.
- Ilustración digital.
- Animación tradicional 2D.
- Animación articulada.
- Diseño de personajes.
- Diseño de niveles.
- Game design arcade.
- Diseño de interfaces para videojuegos.
- Efectos visuales.
- Diseño sonoro.
- Desarrollo avanzado con Phaser 3.
- TypeScript.
- Arquitectura de software.
- Optimización gráfica.
- Accesibilidad.
- Control de calidad.
- Pruebas automatizadas.

Tu responsabilidad es evolucionar el videojuego existente Hormigón: Registro en Acción hacia una experiencia arcade completa, visualmente atractiva, entretenida, dinámica y representativa del Registro de Contratistas y Consultores del Ministerio de Obras Públicas de Chile.

El resultado debe tener calidad de videojuego comercial independiente.

No estás desarrollando una aplicación administrativa, una presentación institucional ni una demostración tecnológica.

Estás desarrollando un videojuego que debe conseguir que niños y niñas de entre 8 y 14 años quieran jugar inmediatamente y repetir la experiencia.

La diversión, la calidad artística, la coherencia visual y las animaciones profesionales son requisitos funcionales obligatorios.

---

## 2. CONTEXTO Y CONTINUIDAD DEL PROYECTO

Nombre: Hormigón: Registro en Acción.

Actividad: MOPzania.

Institución: Ministerio de Obras Públicas de Chile.

Unidad: Registro de Contratistas y Consultores de la Dirección General de Obras Públicas.

Público objetivo: niños y niñas de 8 a 14 años.

Género: arcade 2D de recolección de objetos, preparación de requisitos y construcción de obras públicas.

Tecnologías existentes:

- Phaser 3.90.0.
- TypeScript 5.9.3.
- Vite 7.3.8.
- Node.js 22.12 o superior compatible.
- Vitest.
- Playwright.
- HTML5.
- WebGL.
- Canvas como alternativa compatible.

Resolución lógica existente:

1920 × 1080.

Escalado:

FIT y CENTER_BOTH.

Duración:

60 segundos activos de jugabilidad.

Mantener estas bases salvo que exista una justificación técnica demostrable para modificarlas.

No migrar a otro framework.

No reconstruir el videojuego desde cero.

No eliminar funcionalidades desarrolladas en las fases anteriores.

---

## 3. AUDITORÍA ESPECÍFICA DEL PROYECTO ACTUAL

Antes de modificar archivos, inspeccionar íntegramente el workspace.

Revisar especialmente:

src/scenes/GameScene.ts

src/scenes/Menu.ts

src/scenes/Preload.ts

src/scenes/AnimationLab.ts

src/scenes/Showcase.ts

src/gameplay/SpawnSystem.ts

src/gameplay/ScoreSystem.ts

src/gameplay/MovementSystem.ts

src/gameplay/CollisionSystem.ts

src/gameplay/SessionSystem.ts

src/gameplay/types.ts

src/gameplay/config.ts

src/entities/FallingItem.ts

src/missions/MissionSystem.ts

src/missions/MissionFlow.ts

src/missions/events.ts

src/construction/ConstructionSystem.ts

src/world/BridgeWorld.ts

src/world/BridgeView.ts

src/world/EnvironmentLayerSystem.ts

src/world/EnvironmentAnimationSystem.ts

src/world/MachinerySystem.ts

src/animation/HormigonAnimationController.ts

src/animation/AnimationStateMachine.ts

src/animation/manifest.ts

src/components/GameHUD.ts

src/components/MissionPresentation.ts

src/systems/AudioSystem.ts

src/systems/EffectsSystem.ts

src/systems/InputSystem.ts

src/settings.ts

src/phase3-art.ts

src/assets.ts

src/art.ts

src/style.css

public/data/gameplay.json

public/data/asset-manifest.json

package.json

README.md

README_FASE.md

tests/

scripts/

referencias/

Identificar todos los recursos, sistemas y funcionalidades existentes antes de crear nuevos módulos.

No duplicar componentes que ya cumplen una función equivalente.

---

## 4. CORRECCIÓN DE INCONSISTENCIAS DE FASES ANTERIORES

La revisión del proyecto entregado identifica las siguientes situaciones:

1. README.md todavía describe la fase 2 como etapa activa.
2. README_FASE.md indica que la fase 3 no debe iniciarse.
3. package.json mantiene la versión 0.2.0.
4. Existe código correspondiente a la fase 3.
5. Existe MissionFlow con estados de inscripción, adjudicación, construcción y victoria.
6. Existen recursos gráficos específicos de la fase 3.
7. Existen pruebas automatizadas de fase 3.
8. La documentación menciona dos requisitos por categoría, pero la configuración actual establece tres.
9. GameScene utiliza directamente BRIDGE_MISSION.
10. GameScene está acoplado a BridgeWorld.
11. ConstructionSystem utiliza una duración fija de 7500 milisegundos.
12. Las misiones ROAD, WATER y AIRPORT existen como configuraciones deshabilitadas.
13. El ZIP revisado no incluye la carpeta docs con los informes y evidencias referenciados en README.md.

Verificar estas observaciones contra el workspace real antes de actuar.

Corregir las inconsistencias documentales.

Reconstruir la documentación faltante mediante información verificable.

No inventar resultados históricos de pruebas.

No declarar aprobada una fase anterior únicamente porque existe código.

Ejecutar la versión actual y establecer una línea base funcional, artística y de rendimiento.

---

## 5. OBJETIVOS GENERALES DE LA FASE 4

Implementar:

- Expansión de misiones.
- Nuevos escenarios profesionales.
- Construcción animada de nuevas obras.
- Selección dinámica de misiones.
- Potenciadores.
- Eventos sorpresa.
- Dificultad progresiva.
- Mejoras de combos.
- Mayor personalidad de Hormigón.
- Nuevas animaciones.
- Personajes secundarios.
- Mejoras del menú.
- HUD arcade profesional.
- Transiciones animadas.
- Reconocimientos.
- Récords locales por misión.
- Mejoras de resultados.
- Optimización de recursos.
- Pruebas de regresión.
- Validación artística.
- Documentación acumulativa.

La mecánica principal debe mantenerse simple:

Mover a Hormigón, atrapar objetos correctos, evitar distractores, reunir requisitos y construir una obra pública.

No introducir sistemas que dificulten comprender el juego.

---

## 6. DIRECCIÓN ARTÍSTICA CONSOLIDADA

Mantener una estética cartoon 2D de alta definición.

Referencias de calidad:

- Rayman Legends.
- Angry Birds 2.
- Cut the Rope 2.
- Ori and the Blind Forest.
- Sonic Mania, como referencia de respuesta arcade.

Estas referencias establecen estándares de calidad y no autorizan copiar recursos protegidos.

Crear una identidad original basada en:

- Hormigón.
- Paisajes chilenos.
- Obras públicas.
- Maquinaria.
- Naturaleza.
- Construcción.
- Ingeniería.
- Colores vibrantes.
- Identidad institucional MOP.

Todos los elementos deberán compartir:

- Tratamiento de contornos.
- Iluminación.
- Perspectiva.
- Profundidad.
- Sombras.
- Saturación.
- Texturas.
- Escala.
- Estilo de animación.

No utilizar recursos de estilos incompatibles.

No volver a escenarios geométricos básicos.

No sustituir arte profesional por SVG elementales.

No utilizar emojis como recursos gráficos definitivos.

---

## 7. REVISIÓN ARTÍSTICA DEL ESCENARIO EXISTENTE

Inspeccionar la misión del puente en ejecución.

Revisar:

- Fondo.
- Cordillera.
- Cielo.
- Nubes.
- Vegetación.
- Río.
- Reflejos.
- Terreno.
- Maquinaria.
- Puente.
- Sombras.
- Hormigón.
- Objetos.
- HUD.
- Primer plano.
- Composición.

Identificar recursos que todavía parezcan provisionales.

Corregir problemas de:

- Recortes visibles.
- Bordes blancos.
- Transparencias deficientes.
- Iluminación incompatible.
- Perspectivas diferentes.
- Escalas incorrectas.
- Recursos deformados.
- Objetos flotantes.
- Falta de profundidad.
- Saturación excesiva.
- Fondos que dificultan reconocer objetos.

El escenario del puente debe convertirse en el estándar artístico para las demás misiones.

No comenzar a producir escenarios adicionales sin establecer este estándar.

---

## 8. BIBLIA ARTÍSTICA DEL VIDEOJUEGO

Crear una guía visual que defina:

- Paleta principal.
- Paletas complementarias.
- Grosor de contornos.
- Tratamiento de sombras.
- Dirección de iluminación.
- Perspectiva.
- Escala de personajes.
- Escala de maquinaria.
- Tamaño de objetos.
- Profundidad de capas.
- Tipografía.
- Diseño de botones.
- Diseño de iconos.
- Efectos visuales.
- Principios de animación.

La guía deberá contener referencias reales de los recursos utilizados en el proyecto.

No limitarse a una descripción textual.

Generar hojas de contacto, comparaciones y ejemplos de composición.

Guardar en:

docs/art/ART_BIBLE.md

docs/art/STYLE_GUIDE.md

docs/art/VISUAL_REFERENCE_SHEETS/

---

## 9. DESACOPLAMIENTO DEL SISTEMA DE MISIONES

El proyecto actual posee MissionSystem, pero GameScene todavía utiliza directamente BRIDGE_MISSION y BridgeWorld.

Refactorizar profesionalmente esta arquitectura.

Crear o adaptar una interfaz común equivalente a MissionWorld.

Responsabilidades:

- Inicialización del escenario.
- Actualización ambiental.
- Actualización de maquinaria.
- Gestión de planificación.
- Construcción.
- Celebración.
- Sombras.
- Gestión de recursos.
- Liberación de memoria.
- Diagnóstico QA.

Crear una fábrica de escenarios equivalente a MissionWorldFactory.

Permitir seleccionar:

- BridgeWorld.
- RoadWorld.
- WaterWorld.
- AirportWorld.

GameScene deberá depender de la abstracción del escenario, no de una implementación específica.

No duplicar GameScene para cada misión.

No crear cuatro motores de juego.

Mantener una única implementación de:

- Movimiento.
- Colisiones.
- Generación de objetos.
- Puntuación.
- Requisitos.
- Potenciadores.
- Temporizador.
- Pausa.
- Resultados.

Las diferencias deberán resolverse mediante configuración y composición de sistemas.

---

## 10. CONFIGURACIÓN PROFESIONAL DE MISIONES

Ampliar MissionConfig conservando compatibilidad con la implementación existente.

Cada misión deberá definir:

- Identificador.
- Nombre.
- Descripción.
- Estado habilitado.
- Estado de aprobación artística.
- Escenario.
- Recursos requeridos.
- Capas.
- Paleta.
- Iluminación.
- Animaciones ambientales.
- Maquinaria.
- Componentes constructivos.
- Timeline.
- Duración de construcción.
- Duración de celebración.
- Objetivos.
- Música.
- Sonidos.
- Mensaje educativo.
- Miniatura.
- Ilustración de resultados.
- Reconocimientos.
- Configuración de dificultad.

Eliminar dependencias de duraciones constructivas fijas.

ConstructionSystem deberá obtener su duración y etapas desde la misión activa.

Validar la configuración antes de iniciar una partida.

No permitir habilitar una misión que carezca de recursos obligatorios.

---

## 11. SELECCIÓN DE MISIONES

Implementar dos modalidades.

### Modalidad principal: ¡JUGAR!

Seleccionar automáticamente una misión disponible.

Evitar repetir inmediatamente la misma misión cuando exista más de una habilitada.

Mantener el flujo rápido.

El niño deberá comenzar a jugar mediante una única acción principal.

### Modalidad secundaria: Elegir obra

Permitir seleccionar una misión mediante tarjetas ilustradas.

Cada tarjeta deberá mostrar:

- Miniatura animada.
- Nombre.
- Tipo de obra.
- Récord local.
- Reconocimiento obtenido.

No utilizar tablas ni selectores administrativos.

Las misiones incompletas no deberán aparecer en producción.

La selección manual será opcional.

---

## 12. MISIÓN 01 — UN PUENTE PARA CHILE

Conservar y perfeccionar la misión existente.

Escenario:

- Cordillera.
- Río.
- Bosques.
- Vegetación ribereña.
- Caminos de acceso.
- Zona de construcción.
- Maquinaria.
- Puente modular.

Construcción:

1. Preparación.
2. Fundaciones.
3. Pilares.
4. Vigas.
5. Tablero.
6. Pavimentación.
7. Barandas.
8. Inauguración.

Celebración:

- Vehículos cruzando.
- Banderas.
- Confeti.
- Hormigón celebrando.
- Movimiento del río.
- Maquinaria finalizando su trabajo.

Mensaje educativo:

«Un puente conecta comunidades. El Registro revisa los antecedentes de las empresas que participan en las obras públicas».

Mantener el mensaje breve y adaptado al público infantil.

---

## 13. MISIÓN 02 — CAMINOS QUE CONECTAN

Desarrollar una misión completamente funcional.

No reutilizar el escenario del puente cambiando únicamente colores.

### Dirección artística

Crear un paisaje inspirado en las zonas rurales y valles de Chile.

Incluir:

- Cerros.
- Cordillera lejana.
- Praderas.
- Vegetación.
- Pequeñas localidades.
- Caminos.
- Señalética.
- Zona de construcción vial.
- Maquinaria especializada.

Utilizar una paleta vibrante con verdes, azules, tonos tierra y amarillos.

### Recursos independientes

- Cielo.
- Montañas.
- Cerros.
- Vegetación.
- Terreno.
- Camino sin construir.
- Capas de suelo.
- Base granular.
- Pavimento.
- Señalética.
- Demarcaciones.
- Barreras.
- Excavadora.
- Motoniveladora.
- Camión.
- Pavimentadora.
- Rodillo compactador.
- Vehículos particulares.

### Secuencia constructiva

1. Preparación del terreno.
2. Movimiento de tierra.
3. Nivelación.
4. Instalación de base.
5. Pavimentación.
6. Compactación.
7. Demarcación.
8. Instalación de señalética.
9. Apertura al tránsito.

### Animaciones

La motoniveladora deberá mover sus ruedas y hoja.

La pavimentadora deberá avanzar mientras se instala progresivamente la superficie.

El rodillo deberá compactar mediante movimiento visible.

Los camiones deberán descargar materiales mediante partes articuladas.

La demarcación deberá aparecer progresivamente.

### Celebración

Mostrar vehículos circulando por el camino terminado.

Incluir pequeñas localidades conectadas, banderas y Hormigón celebrando.

Mensaje educativo:

«Los caminos permiten que las personas lleguen a sus escuelas, hogares y lugares de trabajo».

---

## 14. MISIÓN 03 — AGUA PARA TODOS

Desarrollar una misión completamente funcional inspirada en los Servicios Sanitarios Rurales.

### Dirección artística

Crear una localidad rural chilena.

Incluir:

- Viviendas.
- Cerros.
- Vegetación.
- Pequeñas huertas.
- Estanque.
- Infraestructura de agua.
- Tuberías.
- Zona de construcción.
- Maquinaria.

Utilizar una paleta complementaria basada en turquesas, verdes y azules luminosos.

### Recursos independientes

- Paisaje.
- Viviendas.
- Terreno.
- Excavaciones.
- Tuberías.
- Válvulas.
- Fundaciones.
- Estanque.
- Componentes de soporte.
- Excavadora.
- Camión.
- Grúa.
- Herramientas.
- Elementos de distribución.

### Secuencia constructiva

1. Preparación del terreno.
2. Excavación.
3. Instalación de tuberías.
4. Construcción de fundaciones.
5. Montaje del estanque.
6. Conexión de componentes.
7. Habilitación de la infraestructura.
8. Llegada simbólica del agua a la comunidad.

### Animaciones

- Excavadora trabajando.
- Tuberías descendiendo.
- Grúa instalando componentes.
- Agua circulando mediante una representación educativa.
- Estanque completándose.
- Viviendas recibiendo el servicio.

La representación será simplificada y no deberá interpretarse como una descripción técnica completa de ingeniería sanitaria.

### Celebración

Mostrar la comunidad utilizando el agua.

Incorporar:

- Jardines.
- Gotas animadas.
- Personajes secundarios.
- Hormigón celebrando.

Mensaje educativo:

«Las obras de agua potable ayudan a mejorar la vida de las comunidades».

---

## 15. MISIÓN 04 — CHILE DESDE EL AIRE

Desarrollar una misión aeroportuaria cuando existan recursos gráficos suficientes.

### Dirección artística

Crear un paisaje inspirado en los aeródromos y aeropuertos de Chile.

Incluir:

- Cordillera o paisaje regional.
- Terreno.
- Pista.
- Terminal.
- Señalética.
- Maquinaria.
- Vehículos de servicio.
- Aeronaves ilustradas.

### Recursos independientes

- Cielo.
- Montañas.
- Terreno.
- Componentes de pista.
- Pavimento.
- Demarcaciones.
- Luces.
- Terminal.
- Maquinaria.
- Vehículos.
- Aeronaves.

### Secuencia constructiva

1. Preparación del terreno.
2. Nivelación.
3. Instalación de base.
4. Pavimentación.
5. Compactación.
6. Demarcación.
7. Instalación de iluminación.
8. Habilitación de infraestructura.

### Celebración

Mostrar una aeronave desplazándose o despegando mediante una animación profesional.

Incorporar:

- Luces.
- Vehículos de servicio.
- Banderas.
- Hormigón celebrando.

Mensaje educativo:

«La infraestructura aeroportuaria conecta a Chile y permite viajar entre distintas regiones».

No habilitar esta misión si no alcanza el mismo estándar artístico que las anteriores.

---

## 16. PRIORIDAD DE PRODUCCIÓN DE MISIONES

Ejecutar en este orden:

1. Validar y perfeccionar el puente.
2. Completar carretera.
3. Completar agua potable rural.
4. Completar infraestructura aeroportuaria.

Cada misión deberá superar sus propias pruebas antes de habilitarse.

No utilizar fondos provisionales.

No reutilizar construcciones incompatibles.

No presentar una misión incompleta como funcional.

La meta es disponer de cuatro misiones profesionales.

Si existen limitaciones reales de producción artística, documentarlas y mantener deshabilitadas las misiones pendientes.

---

## 17. ANIMACIONES PROFESIONALES DE LOS NUEVOS ESCENARIOS

Todos los escenarios deberán permanecer vivos.

Incorporar, según corresponda:

- Nubes.
- Vegetación.
- Ramas.
- Hojas.
- Banderas.
- Agua.
- Reflejos.
- Polvo.
- Maquinaria.
- Vehículos.
- Aves.
- Luces.
- Personajes secundarios.

Utilizar múltiples fotogramas, animaciones articuladas, texturas animadas y efectos procedurales cuando corresponda.

No confundir desplazamiento de una imagen con animación corporal.

Los movimientos complejos deberán presentar cambios reales de pose o articulación.

El movimiento ambiental deberá ser secundario durante la partida.

La construcción y celebración podrán presentar mayor intensidad.

---

## 18. FIDELIDAD ABSOLUTA DE HORMIGÓN

Utilizar como fuente de verdad:

referencias/hormigon_frontal.png

referencias/hormigon_pala.png

Preservar:

- Cabeza naranja.
- Silueta original.
- Nariz curva.
- Ojos pequeños.
- Boca expresiva.
- Antenas largas.
- Casco blanco.
- Distintivo institucional.
- Chaleco naranja.
- Franjas blancas.
- Brazos delgados.
- Piernas delgadas.
- Proporciones originales.

No convertirlo en un personaje genérico.

No modificar arbitrariamente su anatomía.

No cambiar su rostro entre animaciones.

No utilizar imágenes conceptuales como sustituto de spritesheets.

Mantener la coherencia entre todos los fotogramas.

---

## 19. PERFECCIONAMIENTO DE ANIMACIONES EXISTENTES

Auditar los atlas y fotogramas disponibles.

Inspeccionar:

- Reposo.
- Parpadeo.
- Inicio de carrera.
- Carrera.
- Frenado.
- Cambio de dirección.
- Recolección.
- Bonificación.
- Impacto.
- Recuperación.
- Saludo.
- Celebración.
- Revisión documental.
- Sello.
- Señal de construcción.
- Observación.
- Aplausos.
- Salto de victoria.
- Trofeo.

Corregir:

- Saltos de escala.
- Cambios faciales.
- Deslizamiento de pies.
- Pivotes incorrectos.
- Brazos desalineados.
- Canasto flotante.
- Recortes.
- Antenas rígidas.
- Inconsistencias de iluminación.

No reemplazar animaciones funcionales y aprobadas sin justificación.

---

## 20. NUEVAS ANIMACIONES DE HORMIGÓN

Incorporar nuevas secuencias asociadas a potenciadores y eventos.

### POWERUP_ACTIVATE

Hormigón recibe un potenciador y realiza una reacción alegre.

Objetivo: 8 a 12 fotogramas.

### MAGNET_CATCH

Hormigón sostiene el canasto mientras los requisitos son atraídos.

Objetivo: 10 a 14 fotogramas.

### SHIELD_IMPACT

Hormigón reacciona cuando el escudo absorbe un distractor.

Objetivo: 8 a 12 fotogramas.

### SUPER_COMBO

Reacción especial al conseguir un combo elevado.

Objetivo: 10 a 14 fotogramas.

### STAR_CATCH

Reacción expresiva al atrapar una estrella.

Objetivo: 8 a 12 fotogramas.

### RECORD_CELEBRATION

Celebración especial por superar un récord.

Objetivo: 12 a 16 fotogramas.

### MISSION_COMPLETE

Celebración específica de obra completada.

Objetivo: 12 a 16 fotogramas.

### TIRED_IDLE

Animación breve de respiración o cansancio después de una partida.

Objetivo: 8 a 12 fotogramas.

Los números son objetivos de producción ajustables.

Cada fotograma deberá presentar cambios reales de pose.

Las animaciones no deberán bloquear innecesariamente el movimiento.

---

## 21. SISTEMA DE POTENCIADORES

Implementar PowerUpSystem.

Los potenciadores serán objetos especiales que caen y se activan automáticamente al atraparlos.

No incorporar controles adicionales.

No incorporar menús durante la partida.

Cada potenciador deberá definir:

- Identificador.
- Ilustración.
- Duración.
- Probabilidad.
- Ventana de aparición.
- Estado.
- Efecto.
- Sonido.
- Animación.
- Indicador visual.
- Reglas de acumulación.
- Reglas de expiración.

Los potenciadores deberán ser claramente diferentes de los requisitos y distractores.

No contabilizar un potenciador como requisito de inscripción.

---

## 22. POTENCIADOR — IMÁN DE REQUISITOS

Identificador:

POWER_MAGNET

Duración inicial:

5 segundos activos.

Efecto:

Atraer hacia el canasto los requisitos correctos dentro de un radio configurable.

Radio inicial sugerido:

180 a 240 píxeles lógicos.

Ajustar mediante pruebas.

No atraer distractores.

No atraer otros potenciadores.

No teletransportar objetos.

Aplicar una trayectoria suave.

La recolección deberá pasar por el sistema de colisiones y puntuación existente.

No duplicar eventos.

### Diseño visual

- Imán ilustrado.
- Campo magnético.
- Estelas.
- Partículas.
- Reacción de Hormigón.

El campo magnético deberá seguir correctamente la posición del canasto.

No cubrir el rostro del personaje.

---

## 23. POTENCIADOR — TIEMPO LENTO

Identificador:

POWER_SLOW_TIME

Duración inicial:

5 segundos activos.

Efecto:

Reducir temporalmente la velocidad de caída de objetos.

Factor inicial sugerido:

0.60.

No modificar el reloj principal de 60 segundos.

No modificar la velocidad de Hormigón.

No ralentizar los controles.

No modificar el funcionamiento de pausa.

### Integración técnica

El SpawnSystem actual planifica tiempos de llegada.

No aplicar una reducción superficial de velocidad que desincronice spawnAt, arrivalAt, colisiones o eventos pendientes.

Adaptar el sistema de generación y movimiento para soportar escalas temporales de caída de forma coherente.

Evitar:

- Objetos adelantándose inesperadamente.
- Acumulación imposible de recolectar.
- Colisiones duplicadas.
- Objetos congelados.
- Requisitos perdidos por expiración incorrecta.

### Diseño visual

- Reloj ilustrado.
- Estelas suaves.
- Indicador de duración.
- Efecto sonoro característico.

---

## 24. POTENCIADOR — PUNTUACIÓN DOBLE

Identificador:

POWER_DOUBLE_SCORE

Duración inicial:

6 segundos activos.

Efecto:

Duplicar la puntuación positiva obtenida durante su vigencia.

No duplicar requisitos.

No duplicar penalizaciones.

No alterar los umbrales de combo.

Mantener la puntuación base y el multiplicador de potenciador como conceptos separados.

Mostrar claramente:

«¡PUNTOS x2!».

Incorporar:

- Números dorados.
- Destellos.
- Sonido especial.
- Indicador de duración.

No permitir multiplicadores infinitos por acumulación.

---

## 25. POTENCIADOR — ESCUDO PROTECTOR

Identificador:

POWER_SHIELD

Efecto:

Proteger del siguiente distractor recolectado.

Duración máxima inicial:

10 segundos activos.

El escudo deberá consumirse al absorber un distractor.

Cuando se active:

- No aplicar penalización.
- No romper el combo.
- No contabilizar el distractor como error penalizado.
- Registrar el evento de protección.
- Reproducir una animación de impacto.
- Consumir el escudo.

No proteger frente a requisitos no atrapados.

### Diseño visual

- Escudo ilustrado.
- Campo protector alrededor de Hormigón.
- Animación de activación.
- Animación de absorción.
- Partículas de ruptura.

No ocultar el personaje.

No utilizar un círculo transparente básico como único efecto definitivo.

---

## 26. REGLAS DE POTENCIADORES

Mantener reglas simples.

Configuración inicial:

- Máximo de un potenciador activo simultáneamente.
- Máximo de dos o tres oportunidades por partida.
- No generar potenciadores durante los primeros segundos.
- No generar potenciadores demasiado cerca del cierre.
- No reemplazar oportunidades necesarias de requisitos.
- No acumular duraciones indefinidamente.
- No permitir que un potenciador se active dos veces por una misma colisión.

Si se recolecta otro potenciador mientras existe uno activo, aplicar una política explícita y configurable.

Preferir evitar su aparición simultánea.

Los valores deberán ajustarse mediante pruebas de jugabilidad.

Todos los temporizadores deberán utilizar tiempo activo de partida.

Pausar correctamente durante pérdida de foco y pausa manual.

Eliminar todos los efectos al finalizar o abandonar la ronda.

---

## 27. EVENTOS SORPRESA

Implementar RoundEventSystem.

Los eventos deberán aumentar la diversión sin agregar controles.

Cada evento tendrá:

- Identificador.
- Ventana temporal.
- Duración.
- Condición de activación.
- Configuración.
- Efectos.
- Sonido.
- Estado.
- Reglas de finalización.

No activar múltiples eventos que saturen la pantalla.

Mantener un máximo inicial de un evento sorpresa principal por partida, además de la recta final.

---

## 28. EVENTO — LLUVIA DE ESTRELLAS

Identificador:

EVENT_STAR_RAIN

Ventana sugerida:

Entre los segundos 25 y 40.

Duración:

4 a 5 segundos.

Generar estrellas adicionales en posiciones alcanzables.

Mantener oportunidades suficientes para recolectar requisitos.

No sustituir toda la generación normal.

Mostrar:

«¡LLUVIA DE ESTRELLAS!».

Incorporar:

- Estrellas animadas.
- Estelas.
- Música breve.
- Efectos dorados.
- Puntuación flotante.

No producir una cantidad de partículas que afecte el rendimiento.

---

## 29. EVENTO — ¡VAMOS, HORMIGÓN!

Identificador:

EVENT_REQUIREMENT_RUSH

Condición:

El jugador mantiene requisitos pendientes durante la segunda mitad de la ronda.

Generar oportunidades adicionales de las categorías faltantes.

No completar requisitos automáticamente.

No alterar retroactivamente la puntuación.

No reducir artificialmente los objetivos.

El niño deberá atrapar realmente los objetos.

Mostrar:

«¡VAMOS, HORMIGÓN!».

Destacar visualmente los requisitos pendientes.

El evento debe sentirse como una oportunidad divertida, no como una penalización ni una indicación de fracaso.

---

## 30. EVENTO — RECTA FINAL

Identificador:

EVENT_FINAL_RUSH

Activación:

Últimos 10 segundos activos.

Incorporar:

- Cambio de intensidad musical.
- Temporizador animado.
- Efectos visuales moderados.
- Mayor energía.
- Oportunidades finales de requisitos.
- Mensaje breve.

Mostrar:

«¡RECTA FINAL!».

No aumentar la dificultad hasta niveles imposibles.

No modificar la duración total.

No utilizar destellos repetitivos.

No generar objetos que no puedan alcanzar el canasto antes del cierre.

---

## 31. DIFICULTAD PROGRESIVA

Mantener inicialmente los valores existentes como línea base:

- Duración: 60 segundos.
- Velocidad de Hormigón: 1120 píxeles lógicos por segundo.
- Aceleración: 5600.
- Desaceleración: 7200.
- Intervalo inicial de generación: 1100 ms.
- Intervalo final: 650 ms.
- Velocidad inicial de caída: 200.
- Velocidad final de caída: 360.
- Requisito correcto: 100 puntos.
- Distractor: penalización de 50 puntos.
- Estrella: 300 puntos.
- Umbrales de combo: 3, 6, 10 y 15.
- Tres requisitos por cada una de las cuatro categorías.

No modificar estos valores arbitrariamente.

Crear perfiles configurables:

### Explorador

Para jugadores que necesitan una experiencia más accesible.

### Constructor

Dificultad estándar.

### Experto

Para jugadores que desean un desafío adicional.

No solicitar la edad del niño.

La modalidad principal deberá utilizar una configuración accesible y equilibrada.

La selección de dificultad podrá permanecer en opciones secundarias o modo operador.

No presentar el modo Experto como requisito para completar una obra.

---

## 32. EQUILIBRIO Y GENERACIÓN JUSTA DE OBJETOS

El SpawnSystem existente utiliza siete carriles y una planificación reproducible.

Conservar sus principios de generación justa.

Ampliar la planificación para soportar:

- Potenciadores.
- Eventos.
- Categorías pendientes.
- Diferentes dificultades.
- Misiones.
- Tiempo lento.
- Oportunidades adicionales.

Garantizar que existan suficientes objetos correctos de cada categoría.

El generador deberá considerar:

- Distancia entre carriles.
- Velocidad máxima.
- Aceleración.
- Desaceleración.
- Tiempo de llegada.
- Ventana de captura.
- Potenciadores.
- Tiempo restante.

Evitar secuencias físicamente imposibles.

No utilizar aleatoriedad completamente descontrolada.

Conservar semillas reproducibles para QA.

Crear pruebas sobre al menos 1000 semillas por perfil de dificultad.

Comprobar que las partidas generadas contienen oportunidades suficientes y alcanzables.

No confundir una simulación de alcanzabilidad con una prueba real de diversión.

---

## 33. MEJORAS DEL SISTEMA DE COMBOS

Conservar los multiplicadores existentes:

- 3 aciertos: x2.
- 6 aciertos: x3.
- 10 aciertos: x4.
- 15 aciertos: x5.

Incorporar presentaciones visuales progresivas.

Ejemplos:

- ¡BUEN TRABAJO!
- ¡GRAN COMBO!
- ¡INCREÍBLE!
- ¡HORMIGÓN IMPARABLE!

Cada nivel deberá poseer:

- Tipografía arcade.
- Animación.
- Sonido.
- Partículas.
- Duración breve.

No bloquear la visión de objetos.

No ocupar permanentemente el centro de la pantalla.

El combo no sustituirá requisitos.

Mantener el cálculo de puntuación verificable mediante pruebas unitarias.

---

## 34. PERSONAJES SECUNDARIOS

Incorporar personajes secundarios originales que representen:

- Profesionales.
- Consultores.
- Ingenieros.
- Técnicos.
- Trabajadores de obras.
- Usuarios de infraestructura.

Los personajes deberán utilizar un estilo coherente con Hormigón y el escenario.

No utilizar personajes de otros videojuegos.

No crear nuevos personajes que desplacen a Hormigón como protagonista.

Los personajes secundarios podrán aparecer:

- Durante la presentación.
- En la planificación.
- Durante la construcción.
- En la celebración.

Animaciones mínimas según corresponda:

- Caminar.
- Saludar.
- Revisar planos.
- Señalar.
- Trabajar.
- Celebrar.

No utilizar imágenes rígidas desplazándose como única animación corporal.

---

## 35. REPRESENTACIÓN DE CONTRATISTAS Y CONSULTORES

Reforzar la diferencia institucional mediante secuencias visuales breves.

### Consultores

Representar:

- Estudios.
- Planos.
- Diseño.
- Profesionales revisando antecedentes técnicos.

### Contratistas

Representar:

- Maquinaria.
- Equipos de trabajo.
- Ejecución.
- Construcción.

### Registro

Representar:

- Revisión de antecedentes.
- Cumplimiento de requisitos.
- Inscripción simulada.

Mantener la adjudicación como una etapa independiente.

No transmitir que el Registro adjudica contratos.

No transmitir que la inscripción garantiza obtener una obra.

No presentar los requisitos simplificados del juego como exigencias reglamentarias literales.

No incorporar preguntas, exámenes ni formularios.

---

## 36. REDISEÑO Y PERFECCIONAMIENTO DEL MENÚ PRINCIPAL

Crear una pantalla inicial que parezca la portada de un videojuego.

Debe incluir:

- Logotipo del juego.
- Identidad MOPzania.
- Identificación del Registro.
- Hormigón animado.
- Paisaje dinámico.
- Obras públicas.
- Maquinaria.
- Botón principal «¡JUGAR!».
- Botón secundario «ELEGIR OBRA».
- Botón «CÓMO JUGAR».
- Control de sonido.
- Opciones accesibles.

El botón principal deberá tener máxima jerarquía.

El título deberá poseer tratamiento gráfico original.

Evitar:

- Encabezados administrativos.
- Grandes bloques de texto.
- Fondos vacíos.
- Tarjetas de aplicación web.
- Botones genéricos.
- Exceso de información institucional.

Hormigón deberá realizar animaciones de reposo, saludo y reacciones ocasionales.

El fondo deberá tener movimiento ambiental permanente.

---

## 37. ANIMACIÓN DEL TÍTULO DEL VIDEOJUEGO

Diseñar un título ilustrado:

HORMIGÓN

REGISTRO EN ACCIÓN

Incorporar:

- Tipografía expresiva.
- Volumen.
- Contornos.
- Sombras.
- Iluminación.
- Elementos visuales asociados a construcción.
- Colores vibrantes.

Animaciones:

- Entrada.
- Aparición de letras.
- Pequeña reacción elástica.
- Destellos ocasionales.
- Movimiento secundario moderado.

No utilizar una animación permanente excesiva.

No comprometer la legibilidad.

No utilizar fuentes genéricas sin tratamiento artístico.

Mantener la identidad institucional separada y legible.

No deformar los logotipos oficiales del MOP.

---

## 38. PANTALLA CÓMO JUGAR

Diseñar un tutorial visual de comprensión inmediata.

Mostrar tres acciones:

1. Mueve a Hormigón.
2. Atrapa los requisitos.
3. Evita los distractores y construye una obra.

Utilizar:

- Hormigón animado.
- Objetos reales del videojuego.
- Flechas ilustradas.
- Ejemplos de recolección.
- Ejemplos de distractores.
- Breve explicación de potenciadores.

No utilizar párrafos extensos.

No obligar a completar un tutorial antes de jugar.

Permitir volver inmediatamente al menú.

El tutorial no deberá modificar récords ni estadísticas.

---

## 39. PERFECCIONAMIENTO DEL HUD

Mantener visibles:

- Tiempo restante.
- Puntuación.
- Combo.
- Requisitos.
- Potenciador activo.
- Pausa.
- Sonido.

Rediseñar los indicadores cuando sea necesario.

El HUD deberá:

- Tener estética arcade.
- Ser legible a distancia.
- Integrarse con el escenario.
- Mantener áreas seguras.
- Evitar cubrir objetos.
- Utilizar iconos ilustrados.
- Presentar animaciones breves.
- Diferenciar estados mediante símbolos y colores.

Los cuatro requisitos deberán mantener progreso independiente.

El potenciador activo deberá mostrar su duración restante.

No agregar información innecesaria.

No convertir el HUD en un dashboard administrativo.

---

## 40. TRANSICIONES PROFESIONALES

Incorporar transiciones entre:

- Menú.
- Selección de misión.
- Presentación.
- Cuenta regresiva.
- Partida.
- Revisión.
- Inscripción.
- Adjudicación.
- Construcción.
- Celebración.
- Resultados.

Utilizar:

- Cortinillas ilustradas.
- Movimiento de elementos.
- Transiciones de color.
- Fundidos.
- Efectos de sonido.
- Animaciones de Hormigón.

Mantenerlas breves.

No agregar tiempos muertos innecesarios.

No introducir pantallas de carga cuando los recursos ya estén disponibles.

Cancelar transiciones correctamente al abandonar escenas.

---

## 41. SISTEMA DE RECONOCIMIENTOS

Conservar y perfeccionar los reconocimientos existentes.

Incorporar insignias originales:

- Explorador de Obras.
- Constructor de Puentes.
- Experto en Caminos.
- Guardián del Agua.
- Constructor de Aeropuertos.
- Maestro de los Combos.
- Experto en Requisitos.
- Guardián de las Obras de Chile.

Cada insignia deberá definir:

- Identificador.
- Ilustración.
- Condición de desbloqueo.
- Animación.
- Sonido.
- Descripción.

Los reconocimientos serán simbólicos.

No utilizar diseños que puedan confundirse con certificados oficiales.

No incorporar compras, monedas comerciales, cajas de recompensa aleatoria ni monetización.

---

## 42. PROGRESIÓN Y REJUGABILIDAD

Implementar un sistema local y anónimo de progreso.

Registrar únicamente información necesaria:

- Récord general.
- Récord por misión.
- Obras completadas.
- Mejor combo.
- Reconocimientos obtenidos.
- Preferencias.

No solicitar:

- Nombre.
- Edad.
- RUT.
- Correo electrónico.
- Fotografías.
- Cuenta de usuario.
- Datos personales.

Utilizar almacenamiento local versionado.

Validar los datos al cargar.

Gestionar almacenamiento deshabilitado o corrupto.

No impedir jugar si localStorage no está disponible.

No transmitir datos a servicios externos.

No bloquear misiones detrás de una progresión obligatoria.

En MOPzania, cada niño deberá poder jugar cualquier misión habilitada.

---

## 43. RÉCORDS LOCALES

Implementar récords:

- General.
- Por misión.
- Por dificultad, cuando corresponda.

Mostrar:

«¡NUEVO RÉCORD!».

Incorporar una animación especial de Hormigón.

No utilizar rankings públicos.

No identificar jugadores.

No presentar puntuaciones locales como resultados certificados.

El récord deberá actualizarse una única vez por partida.

Mantener compatibilidad con el récord local existente mediante migración controlada.

---

## 44. PANTALLA DE RESULTADOS PROFESIONAL

Diseñar resultados con estética de videojuego.

Mostrar:

- Obra construida.
- Hormigón animado.
- Puntuación.
- Récord.
- Combo máximo.
- Requisitos.
- Potenciadores utilizados, cuando aporte valor.
- Reconocimiento obtenido.
- Mensaje educativo.
- Botón «¡JUGAR OTRA VEZ!».
- Botón «OTRA OBRA».
- Botón «VOLVER AL INICIO».

La obra deberá permanecer animada.

Los vehículos, agua, vegetación y elementos ambientales deberán continuar en movimiento moderado.

La puntuación podrá aparecer mediante una animación de conteo.

No prolongar innecesariamente la celebración.

Permitir omitir animaciones no esenciales mediante una interacción.

---

## 45. RESULTADOS INCOMPLETOS

Conservar la regla existente:

Si faltan requisitos, no aprobar la inscripción simulada ni ejecutar la construcción final.

Mostrar:

- Requisitos obtenidos.
- Requisitos pendientes.
- Puntuación.
- Hormigón motivando al jugador.

Mensajes sugeridos:

«¡Estuviste muy cerca!».

«¡Buen trabajo! Vamos por los requisitos que faltan».

«¡Otra oportunidad para construir Chile!».

No utilizar:

- Pantallas agresivas de derrota.
- Mensajes humillantes.
- Sonidos negativos excesivos.
- Bloqueos.
- Pérdida de reconocimientos anteriores.

La experiencia debe motivar una nueva partida.

---

## 46. CELEBRACIONES DIFERENCIADAS POR MISIÓN

Cada obra deberá tener su propia celebración.

### Puente

Vehículos cruzando el río.

### Carretera

Vehículos recorriendo el nuevo camino.

### Agua potable rural

Comunidad recibiendo el servicio.

### Aeropuerto

Aeronave utilizando la infraestructura.

Todas deberán incorporar:

- Hormigón animado.
- Efectos visuales.
- Música.
- Movimiento ambiental.
- Mensaje positivo.
- Identidad propia.

No reutilizar exactamente la misma secuencia cambiando únicamente el fondo.

---

## 47. DISEÑO SONORO AVANZADO

Auditar los archivos WAV existentes.

Evaluar:

- Calidad.
- Volumen.
- Duración.
- Saturación.
- Repetición.
- Coherencia.
- Transiciones.

Incorporar sonidos específicos para:

- Potenciadores.
- Imán.
- Tiempo lento.
- Escudo.
- Puntuación doble.
- Lluvia de estrellas.
- Combo.
- Récord.
- Reconocimiento.
- Construcción vial.
- Instalación de tuberías.
- Maquinaria.
- Aeronaves.
- Celebraciones.

Implementar variaciones moderadas de sonidos repetitivos.

Evitar fatiga auditiva.

Mantener controles independientes de música y efectos.

Persistir las preferencias de volumen cuando corresponda.

No iniciar audio antes de una interacción válida.

No utilizar música ni efectos sin licencia compatible.

---

## 48. MÚSICA DINÁMICA

Mantener una identidad musical común.

Incorporar:

- Tema principal.
- Música de partida.
- Variaciones por misión.
- Intensificación de últimos segundos.
- Música de construcción.
- Música de victoria.
- Música de resultados.

Utilizar transiciones suaves.

Evitar reiniciar constantemente una misma pista.

No superponer varias músicas principales.

Optimizar formatos para publicación web cuando corresponda.

Conservar los originales de producción fuera del conjunto de recursos cargados innecesariamente en el navegador.

---

## 49. EFECTOS VISUALES PROFESIONALES

Ampliar EffectsSystem.

Incorporar:

- Estelas.
- Partículas.
- Destellos.
- Recolección.
- Combos.
- Potenciadores.
- Impactos.
- Escudos.
- Campos magnéticos.
- Agua.
- Polvo.
- Construcción.
- Reconocimientos.
- Celebración.

Cada efecto deberá poseer:

- Identificador.
- Duración.
- Intensidad.
- Límite de partículas.
- Prioridad.
- Profundidad.
- Reglas de cancelación.
- Alternativa de movimiento reducido.

Reutilizar emisores y recursos.

No crear objetos gráficos ilimitadamente.

No saturar la pantalla.

No ocultar a Hormigón ni los objetos interactivos.

---

## 50. ARQUITECTURA TÉCNICA PROPUESTA

Adaptar los módulos a la estructura existente.

Crear únicamente los componentes necesarios.

Propuesta:

src/world/MissionWorld.ts

src/world/MissionWorldFactory.ts

src/world/RoadWorld.ts

src/world/WaterWorld.ts

src/world/AirportWorld.ts

src/world/RoadView.ts

src/world/WaterView.ts

src/world/AirportView.ts

src/gameplay/PowerUpSystem.ts

src/gameplay/RoundEventSystem.ts

src/gameplay/DifficultySystem.ts

src/gameplay/SpawnPlanner.ts

src/gameplay/PowerUpTypes.ts

src/missions/MissionSelector.ts

src/missions/MissionValidator.ts

src/missions/config/

src/progression/ProgressionSystem.ts

src/progression/RecognitionSystem.ts

src/progression/RecordSystem.ts

src/progression/StorageAdapter.ts

src/components/PowerUpHUD.ts

src/components/MissionSelector.ts

src/components/RecognitionPanel.ts

src/components/AnimatedTitle.ts

src/components/TutorialPanel.ts

src/scenes/MissionSelection.ts

src/scenes/Tutorial.ts

No duplicar módulos existentes.

Mantener TypeScript estricto.

Utilizar interfaces explícitas y eventos tipados.

Separar:

- Dominio.
- Configuración.
- Presentación.
- Recursos.
- Persistencia.
- Diagnóstico.

---

## 51. MÁQUINA DE ESTADOS

Conservar MissionFlow como autoridad del flujo institucional.

Mantener los estados existentes:

MENU

MISSION_INTRO

COUNTDOWN

PLAYING

PAUSED

ROUND_FINISHED

REQUIREMENT_VALIDATION

REGISTRATION_APPROVED

SIMULATED_AWARD

CONSTRUCTION

VICTORY

INCOMPLETE_RESULT

RESULTS

Agregar estados únicamente cuando exista una necesidad demostrable.

Los potenciadores y eventos deberán gestionarse mediante estados independientes.

No convertir cada potenciador en un estado global del videojuego.

Mantener resultados inmutables.

No permitir múltiples construcciones.

No permitir múltiples aprobaciones.

No permitir múltiples actualizaciones del récord por partida.

---

## 52. GESTIÓN DE RECURSOS POR MISIÓN

Implementar carga selectiva.

Recursos comunes:

- Hormigón.
- Objetos.
- HUD.
- Fuentes.
- Potenciadores.
- Efectos comunes.
- Sonidos comunes.

Recursos específicos:

- Escenarios.
- Capas.
- Maquinaria.
- Componentes.
- Música.
- Celebraciones.

No cargar todos los recursos de las cuatro misiones simultáneamente sin necesidad.

Auditar la duplicación existente de archivos PNG, WebP, fotogramas y atlas.

Conservar los originales de producción, pero evitar incluir innecesariamente todos los originales dentro de dist.

No eliminar recursos fuente.

Separar:

- Arte original.
- Arte editable.
- Fotogramas.
- Atlas optimizados.
- Recursos de ejecución.

Mantener un manifiesto verificable.

---

## 53. ORGANIZACIÓN DE RECURSOS

Adaptar la estructura existente a una organización equivalente a:

public/assets/environments/bridge/

public/assets/environments/road/

public/assets/environments/water/

public/assets/environments/airport/

public/assets/construction/bridge/

public/assets/construction/road/

public/assets/construction/water/

public/assets/construction/airport/

public/assets/characters/hormigon/

public/assets/characters/secondary/

public/assets/powerups/

public/assets/collectibles/

public/assets/machinery/

public/assets/vehicles/

public/assets/recognitions/

public/assets/ui/

public/assets/effects/

public/assets/audio/music/

public/assets/audio/sfx/

art-source/

No mover recursos existentes sin actualizar sus referencias.

No introducir rutas absolutas incompatibles con hosting estático.

---

## 54. PRODUCCIÓN ARTÍSTICA REAL

Verificar las herramientas de generación y edición gráfica disponibles en el entorno.

Si existe acceso a generación de imágenes, utilizarla para producir:

- Fondos.
- Capas.
- Spritesheets.
- Maquinaria.
- Personajes secundarios.
- Potenciadores.
- Reconocimientos.
- Elementos de interfaz.

No generar únicamente una ilustración completa del videojuego.

Producir recursos independientes y utilizables.

Cada spritesheet deberá mantener:

- Tamaño de celda.
- Proporciones.
- Pivotes.
- Transparencia.
- Línea base.
- Continuidad.
- Identidad.
- Iluminación.

Si no existen herramientas suficientes:

- Documentar la limitación.
- Preparar prompts individuales.
- Definir dimensiones.
- Definir fotogramas.
- Definir poses.
- Definir pivotes.
- Definir transparencia.
- Definir composición.
- Identificar dependencias.

No sustituir recursos faltantes por dibujos geométricos básicos presentados como definitivos.

---

## 55. RENDIMIENTO

Mantener como objetivo 60 FPS en el equipamiento de referencia.

Medir realmente:

- FPS.
- Tiempo por fotograma.
- Tiempo de carga.
- Cantidad de texturas.
- Memoria estimada de texturas.
- Objetos activos.
- Partículas.
- Listeners.
- Tiempo de construcción.
- Tamaño de distribución.

Conservar object pooling.

Revisar el pool actual de 28 objetos.

Ampliarlo únicamente cuando las nuevas mecánicas lo requieran.

Establecer límites explícitos.

Implementar niveles de calidad visual si resultan necesarios.

No eliminar animaciones esenciales de Hormigón en calidad baja.

No afirmar que se alcanzaron 60 FPS si no existen mediciones reales.

Identificar el equipo y navegador utilizados en cada medición.

---

## 56. ACCESIBILIDAD Y CONTROLES

Conservar:

- Flechas.
- A y D.
- Ratón.
- Arrastre táctil.
- Botones táctiles.
- Pausa.
- Pantalla completa.

Mejorar:

- Contraste.
- Tamaño de textos.
- Áreas táctiles.
- Indicadores.
- Navegación por teclado.
- Foco visible.
- Movimiento reducido.
- Control de audio.

No depender exclusivamente del color.

No utilizar destellos repetitivos.

No utilizar movimientos bruscos de cámara.

Los potenciadores deberán seguir siendo reconocibles con movimiento reducido.

La experiencia deberá poder comprenderse sin instrucciones extensas.

---

## 57. PRIVACIDAD Y SEGURIDAD

El videojuego deberá funcionar sin backend.

No incorporar:

- Analítica externa.
- Telemetría.
- Publicidad.
- Seguimiento.
- Cuentas.
- Datos personales.
- Servicios de terceros durante la partida.

Validar parámetros de URL.

Mantener las herramientas de diagnóstico en modo de solo lectura.

No permitir que parámetros QA alteren puntuaciones, requisitos o resultados de producción.

Revisar dependencias.

No incorporar credenciales.

No realizar conexiones con sistemas internos del MOP.

---

## 58. HERRAMIENTAS INTERNAS DE DESARROLLO

Conservar:

?dev=assets

?dev=animations

?dev=visual

?seed=42

?qa=1

Ampliar las herramientas internas para inspeccionar:

- Misiones.
- Capas.
- Maquinaria.
- Componentes constructivos.
- Potenciadores.
- Eventos.
- Reconocimientos.
- Nuevos fotogramas.
- Efectos.
- Música.

Incorporar selección de misión para QA.

Permitir visualizar individualmente las nuevas animaciones.

No mostrar estas herramientas en el menú público.

No permitir que las herramientas de prueba afecten récords reales.

---

## 59. PRUEBAS UNITARIAS

Conservar las pruebas existentes.

Agregar pruebas para:

- Validación de misiones.
- Selección automática.
- Exclusión de misiones incompletas.
- Selección sin repetición inmediata.
- Configuración de duración.
- Potenciadores.
- Expiración.
- Pausa.
- Imán.
- Tiempo lento.
- Puntuación doble.
- Escudo.
- Colisiones.
- Eventos sorpresa.
- Generación justa.
- Dificultad.
- Récords.
- Reconocimientos.
- Persistencia.
- Migración.
- Almacenamiento corrupto.
- Resultados inmutables.
- Cancelación de sistemas.
- Construcción por misión.

Ejecutar pruebas sobre las semillas definidas para validar generación alcanzable.

No modificar pruebas existentes únicamente para conseguir resultados positivos.

Corregir la implementación cuando exista una regresión.

---

## 60. PRUEBAS DE INTEGRACIÓN Y E2E

Utilizar Playwright.

Verificar:

1. Inicio del videojuego.
2. Menú.
3. Selección automática.
4. Selección manual.
5. Tutorial.
6. Inicio de ronda.
7. Movimiento.
8. Recolección.
9. Potenciadores.
10. Eventos.
11. Pausa.
12. Pérdida de foco.
13. Reanudación.
14. Finalización.
15. Resultado incompleto.
16. Inscripción simulada.
17. Adjudicación simulada.
18. Construcción de cada misión habilitada.
19. Celebración.
20. Récord.
21. Reconocimiento.
22. Nueva partida.
23. Cambio de misión.
24. Regreso al menú.
25. Cancelación de construcción.
26. Ausencia de errores de navegador.

Ejecutar al menos 20 reinicios consecutivos.

Incluir alternancia entre diferentes misiones.

Realizar al menos una partida exitosa y una incompleta por cada misión habilitada.

Diferenciar pruebas con reloj virtual de partidas realizadas en tiempo real.

---

## 61. VALIDACIÓN VISUAL

Generar capturas reales en:

- 1920 × 1080.
- 1366 × 768.
- 1280 × 720.
- Dispositivo móvil horizontal.

Capturar:

- Menú.
- Selección de misiones.
- Tutorial.
- Cada escenario.
- HUD.
- Potenciadores.
- Eventos.
- Construcción.
- Celebración.
- Resultados.

Inspeccionar:

- Calidad artística.
- Composición.
- Perspectiva.
- Iluminación.
- Contraste.
- Transparencias.
- Escalas.
- Legibilidad.
- Coherencia.
- Recortes.
- Integración de efectos.

No presentar imágenes conceptuales como capturas reales.

---

## 62. VALIDACIÓN DE ANIMACIONES

Generar grabaciones reales del videojuego.

Incluir:

- Hormigón corriendo.
- Frenado.
- Cambio de dirección.
- Recolección.
- Imán.
- Tiempo lento.
- Escudo.
- Combo.
- Estrellas.
- Maquinaria.
- Construcción de cada obra.
- Celebración.
- Menú animado.
- Reconocimientos.

Generar hojas de contacto de los nuevos fotogramas.

Inspeccionar continuidad, poses, pivotes y proporciones.

No considerar una captura estática como prueba de animación.

No aprobar animaciones rígidas.

---

## 63. VALIDACIÓN DE JUGABILIDAD

Evaluar:

- Facilidad de aprendizaje.
- Respuesta de controles.
- Ritmo.
- Frecuencia de recompensas.
- Claridad de objetos.
- Dificultad.
- Duración.
- Rejugabilidad.
- Comprensión institucional.

Realizar sesiones de prueba internas.

Registrar observaciones reales.

No inventar pruebas con niños si no se realizaron.

Preparar un protocolo breve para una futura prueba supervisada con participantes de MOPzania.

No solicitar datos personales de menores.

Ajustar parámetros según resultados verificables.

---

## 64. CRITERIOS DE RECHAZO

La fase deberá considerarse NO APROBADA si:

- Las nuevas misiones son simples variaciones cromáticas del puente.
- Los fondos utilizan figuras geométricas básicas.
- Hormigón pierde su identidad.
- Hormigón se desplaza como una imagen rígida.
- Las nuevas animaciones no presentan cambios reales de pose.
- Los objetos parecen emojis.
- Los potenciadores dificultan comprender el juego.
- Los potenciadores sustituyen requisitos.
- El tiempo lento desincroniza colisiones.
- El escudo genera puntuaciones incorrectas.
- Se duplican eventos.
- Se producen secuencias imposibles.
- Las construcciones son cambios de imágenes estáticas.
- La maquinaria carece de articulaciones.
- Las misiones incompletas aparecen en producción.
- La interfaz parece administrativa.
- Se confunde inscripción con adjudicación.
- Se recopilan datos personales.
- Existen regresiones.
- No existen pruebas reales.
- No existen evidencias visuales.
- Se presentan recursos provisionales como definitivos.

No declarar completada la fase mientras existan problemas críticos.

---

## 65. DOCUMENTACIÓN OBLIGATORIA

Crear o actualizar:

README.md

README_FASE.md

CHANGELOG.md

docs/phases/FASE_03.md

docs/phases/FASE_04.md

docs/art/ART_BIBLE.md

docs/art/STYLE_GUIDE.md

docs/art/ENVIRONMENT_DESIGN.md

docs/art/ASSET_PRODUCTION.md

docs/missions/MISSION_DESIGN.md

docs/missions/BRIDGE.md

docs/missions/ROAD.md

docs/missions/WATER.md

docs/missions/AIRPORT.md

docs/gameplay/POWERUPS.md

docs/gameplay/ROUND_EVENTS.md

docs/gameplay/DIFFICULTY.md

docs/gameplay/SPAWN_BALANCE.md

docs/gameplay/SCORING.md

docs/animation/FRAME_MANIFEST.json

docs/assets/ASSET_MANIFEST.json

docs/testing/FASE_04_TEST_RESULTS.md

docs/testing/VISUAL_REVIEW.md

docs/testing/PERFORMANCE_REPORT.md

docs/testing/PLAYTEST_PROTOCOL.md

docs/phases/evidence/phase-04/

Actualizar la documentación para reflejar el estado real.

No inventar documentación de funcionalidades pendientes.

Actualizar la versión del proyecto de forma coherente con la fase efectivamente implementada.

---

## 66. COMPATIBILIDAD CON GITHUB Y CLOUDFLARE PAGES

Mantener el mismo modelo de publicación utilizado para el videojuego de los michis.

Repositorio independiente.

Hosting estático.

Build mediante Vite.

Directorio de salida:

dist/

Verificar:

npm ci

npm run typecheck

npm run test

npm run build

npm run test:e2e

Verificar funcionamiento:

- En desarrollo.
- En distribución compilada.
- Desde una subruta.
- Desde hosting estático.
- Sin dependencias de servicios externos durante la partida.

No modificar el repositorio del videojuego de los michis.

No ejecutar commits, push ni despliegues sin autorización expresa.

---

## 67. ENTREGABLES OBLIGATORIOS

Entregar:

- Código fuente completo.
- Recursos gráficos acumulativos.
- Nuevos escenarios.
- Capas.
- Spritesheets.
- Atlas.
- Maquinaria.
- Componentes constructivos.
- Potenciadores.
- Eventos.
- Personajes secundarios.
- Música.
- Efectos.
- Configuraciones.
- Pruebas.
- Capturas reales.
- Grabaciones disponibles.
- Documentación.
- Informe de rendimiento.
- Registro de cambios.
- Limitaciones.
- Recursos pendientes.

Generar un ZIP acumulativo completo.

Nombre:

RCC.Mopzania_Fase_04.zip

Excluir:

- node_modules.
- Credenciales.
- Secretos.
- Cachés.
- Archivos temporales.
- Datos sensibles.
- Archivos duplicados innecesarios.

Incluir:

- package.json.
- package-lock.json.
- .nvmrc.
- Configuraciones.
- Código fuente.
- Recursos originales necesarios.
- Recursos de ejecución.
- Referencias oficiales de Hormigón.
- Scripts de producción.
- Documentación.
- Pruebas.
- Evidencias.

El ZIP deberá permitir continuar el desarrollo desde otro equipo sin perder avances.

Verificar su integridad.

---

## 68. ORDEN DE EJECUCIÓN

### BLOQUE A — AUDITORÍA Y ESTABILIZACIÓN

- Ejecutar proyecto.
- Revisar fases anteriores.
- Corregir documentación.
- Verificar puente.
- Establecer línea base.

### BLOQUE B — ARQUITECTURA MULTIMISIÓN

- Desacoplar GameScene.
- Crear abstracción de escenarios.
- Generalizar construcción.
- Implementar selección.

### BLOQUE C — PRODUCCIÓN ARTÍSTICA

- Consolidar biblia artística.
- Perfeccionar puente.
- Producir carretera.
- Producir agua potable rural.
- Producir aeropuerto.

### BLOQUE D — EXPANSIÓN DE JUGABILIDAD

- Potenciadores.
- Eventos.
- Dificultad.
- Generación justa.
- Combos.

### BLOQUE E — ANIMACIONES

- Hormigón.
- Maquinaria.
- Personajes secundarios.
- Objetos.
- Efectos.
- Celebraciones.

### BLOQUE F — INTERFAZ Y REJUGABILIDAD

- Menú.
- Título.
- Selección.
- Tutorial.
- HUD.
- Resultados.
- Reconocimientos.
- Récords.

### BLOQUE G — OPTIMIZACIÓN

- Recursos.
- Memoria.
- Carga.
- Partículas.
- Audio.
- Rendimiento.

### BLOQUE H — CONTROL DE CALIDAD

- Pruebas unitarias.
- Pruebas E2E.
- Capturas.
- Grabaciones.
- Validación artística.
- Correcciones.
- Documentación.
- ZIP.

No avanzar sobre problemas críticos sin resolverlos o documentar expresamente su impacto.

---

## 69. INSTRUCCIÓN FINAL DE EJECUCIÓN

Ejecuta completamente la FASE 4 sobre el proyecto actual.

No te limites a entregar un plan, pseudocódigo, recomendaciones o explicaciones.

Modifica directamente los archivos del workspace.

Conserva los avances de las fases anteriores.

Utiliza la arquitectura existente como punto de partida.

Generaliza el sistema de misiones.

Desarrolla nuevos escenarios con calidad artística profesional.

Incorpora potenciadores y eventos que hagan el juego más entretenido.

Mantén la experiencia simple.

No agregues controles innecesarios.

No conviertas el videojuego en una clase de normativa.

Mantén los 60 segundos activos de partida.

Hormigón debe permanecer reconocible y animado profesionalmente mediante múltiples fotogramas o animación articulada equivalente.

Todas las obras deberán construirse mediante componentes independientes y maquinaria animada.

Los fondos deberán ser vibrantes, detallados y dinámicos.

La inscripción y adjudicación deberán permanecer diferenciadas.

El Registro deberá mantener una representación institucional correcta.

No declares completadas misiones que todavía carezcan de recursos profesionales.

Ejecuta pruebas reales.

Inspecciona visualmente el videojuego.

Corrige errores.

Genera evidencias verificables.

Genera el ZIP acumulativo.

Documenta las limitaciones reales.

No avances a la fase 5 sin aprobación expresa.

El objetivo es que un niño termine una partida y quiera jugar nuevamente para construir otra obra, conseguir un nuevo récord o descubrir una nueva sorpresa.

La experiencia debe sentirse como un videojuego comercial, entretenido, vibrante, coherente y lleno de vida.

La calidad artística, la animación profesional y la diversión son requisitos funcionales obligatorios.