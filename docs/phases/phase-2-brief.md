# MOPZANIA — HORMIGÓN: REGISTRO EN ACCIÓN

## FASE 2 — MOTOR ARCADE, ANIMACIÓN PROFESIONAL Y MUNDO DINÁMICO

### 1. Rol profesional

Actúa como un equipo senior de desarrollo de videojuegos comerciales 2D, integrado por especialistas en:

- Desarrollo de videojuegos con Phaser 3 y TypeScript.
- Animación tradicional 2D mediante fotogramas.
- Dirección artística.
- Diseño de personajes.
- Game design arcade.
- Diseño de niveles.
- Efectos visuales.
- Diseño de sonido.
- Optimización de videojuegos web.
- Pruebas funcionales y automatizadas.

Tu objetivo es transformar la base visual desarrollada durante la fase 1 en un videojuego arcade completamente jugable, dinámico, entretenido y profesional.

El proyecto debe alcanzar un estándar de calidad propio de un videojuego comercial independiente.

No desarrollar una aplicación web administrativa, una demostración técnica ni un prototipo visual estático.

### 2. Auditoría inicial obligatoria

Antes de modificar el código:

1. Inspecciona íntegramente el repositorio.
2. Lee README.md, PROMPT_CODEX.md y toda la documentación existente.
3. Revisa las instrucciones y entregables de la fase 1.
4. Inspecciona las imágenes originales de Hormigón.
5. Revisa todos los recursos gráficos.
6. Ejecuta la versión actual.
7. Identifica problemas visuales, técnicos y de arquitectura.
8. Comprueba que los recursos gráficos realmente utilizados coincidan con la dirección artística aprobada.
9. Conserva las funcionalidades previamente aprobadas.
10. Identifica los recursos provisionales que todavía requieren reemplazo.

Si la fase 1 presenta deficiencias visuales críticas, corrígelas cuando sea posible antes de continuar.

No construyas la fase 2 sobre una identidad gráfica deficiente sin advertirlo expresamente.

### 3. Objetivo de la fase

Entregar una partida arcade completa de 60 segundos donde el jugador controle a Hormigón y atrape objetos relacionados con los requisitos del Registro de Contratistas y Consultores.

La experiencia debe ser:

- Inmediata.
- Intuitiva.
- Visualmente atractiva.
- Dinámica.
- Fluida.
- Entretenida.
- Fácil de aprender.
- Difícil de dominar.
- Adecuada para niños de 8 a 14 años.
- Rejugable.

El jugador debe comprender cómo jugar en menos de cinco segundos.

No incorporar cuestionarios, formularios, explicaciones extensas ni interrupciones administrativas.

### 4. Dirección artística

Mantener una estética 2D cartoon de alta definición, con colores vibrantes, contornos consistentes, iluminación, sombras, profundidad y expresividad.

Utilizar como referencias del nivel de acabado visual:

- Rayman Legends.
- Angry Birds 2.
- Cut the Rope 2.
- Sonic Mania, exclusivamente como referencia de fluidez y respuesta arcade.

No copiar recursos, personajes ni interfaces de estos videojuegos.

Mantener una identidad original relacionada con Hormigón, MOPzania y el Registro de Contratistas y Consultores.

No utilizar gráficos geométricos básicos como arte final.

### 5. Fidelidad obligatoria de Hormigón

Las imágenes originales del personaje proporcionadas en la carpeta de referencias constituyen la fuente de verdad visual.

Mantener estrictamente:

- Cabeza naranja de gran tamaño.
- Silueta original.
- Nariz curva característica.
- Ojos pequeños.
- Boca expresiva.
- Antenas largas y angulares.
- Casco blanco.
- Distintivo azul y rojo.
- Chaleco reflectante naranja.
- Franjas blancas.
- Brazos y piernas delgados.
- Proporciones originales.

No reinterpretar a Hormigón como una hormiga genérica, personaje chibi, robot o mascota diferente.

Todos los fotogramas deben representar al mismo personaje.

### 6. Sistema profesional de animación

Implementar un sistema de animación real mediante spritesheets, atlas de texturas o una combinación de animación por fotogramas y rigging 2D.

La animación principal debe utilizar múltiples poses reales.

Queda expresamente prohibido:

- Desplazar una imagen estática como sustituto de una animación.
- Simular carrera mediante rotación de un PNG.
- Simular movimiento únicamente mediante cambios de escala.
- Repetir el mismo fotograma con pequeñas modificaciones artificiales.
- Desplazar el canasto de forma independiente sin sincronizarlo con las manos.
- Utilizar efectos superpuestos que no correspondan a la postura del personaje.
- Alterar la forma del rostro entre fotogramas.
- Generar movimientos mecánicos sin continuidad.

La animación debe respetar los principios clásicos de anticipación, aceleración, desaceleración, continuidad, arcos de movimiento, movimiento secundario y exageración controlada.

### 7. Catálogo obligatorio de animaciones

Implementar las siguientes animaciones. Los valores son objetivos iniciales de producción que podrán ajustarse justificadamente para mejorar la fluidez.

**IDLE — 8 fotogramas, 8 FPS**

- Respiración.
- Movimiento suave del cuerpo.
- Movimiento secundario de las antenas.
- Variaciones naturales de postura.

**BLINK — 4 fotogramas, 12 FPS**

- Parpadeo natural.
- Activación ocasional.
- Sin interrumpir innecesariamente la animación principal.

**RUN_START — 5 fotogramas, 15 FPS**

- Anticipación.
- Inclinación corporal moderada.
- Inicio progresivo de las zancadas.

**RUN — 12 fotogramas, 16 FPS**

- Alternancia real de piernas.
- Contacto de los pies con el suelo.
- Elevación de los pies.
- Movimiento coordinado de brazos.
- Canasto sujeto correctamente.
- Movimiento secundario de antenas.
- Ciclo continuo sin saltos visuales.

**RUN_STOP — 5 fotogramas, 15 FPS**

- Reducción progresiva del movimiento.
- Reacción a la inercia.
- Regreso natural a reposo.

**TURN — 6 fotogramas, 16 FPS**

- Cambio de dirección.
- Transición natural del cuerpo.
- Reorientación del canasto.
- Conservación de la identidad visual.

**CATCH — 8 fotogramas, 18 FPS**

- Preparación para recibir el objeto.
- Contacto con el canasto.
- Reacción de brazos y cuerpo.
- Expresión positiva.
- Recuperación de postura.

**CATCH_BONUS — 10 fotogramas, 18 FPS**

- Reacción especial.
- Expresión de entusiasmo.
- Movimiento corporal exagerado moderadamente.
- Destello sincronizado con el objeto.

**HIT — 10 fotogramas, 15 FPS**

- Sorpresa.
- Tropiezo humorístico.
- Reacción del canasto.
- Movimiento de antenas.
- Sin violencia ni daño gráfico.

**RECOVER — 6 fotogramas, 12 FPS**

- Recuperación natural de postura.
- Retorno al movimiento normal.

**CELEBRATE — 12 fotogramas, 16 FPS**

- Salto breve.
- Expresión de alegría.
- Movimiento de brazos.
- Aterrizaje natural.

**WAVE — 8 fotogramas, 10 FPS**

- Saludo animado para menú y demostración.

**VICTORY_DANCE — 16 fotogramas, 16 FPS**

- Celebración dinámica.
- Baile original.
- Movimiento coordinado de extremidades.
- Expresividad facial.

**ENCOURAGE — 8 fotogramas, 10 FPS**

- Reacción positiva cuando el jugador no completa la misión.
- Gesto motivador.
- Sin frustración excesiva.

### 8. Producción y organización de sprites

Utilizar imágenes PNG o WebP con transparencia para los fotogramas finales.

Resolución inicial sugerida por fotograma: 512 × 512 píxeles, ajustable según el encuadre y las necesidades del personaje.

Todos los fotogramas deben:

- Mantener dimensiones consistentes.
- Conservar la escala del personaje.
- Compartir una línea base de contacto con el suelo.
- Mantener pivotes coherentes.
- Evitar recortes de antenas, manos y canasto.
- Carecer de fondos blancos.
- Carecer de halos producidos por una eliminación deficiente del fondo.
- Mantener colores consistentes.
- Mantener proporciones y expresiones reconocibles.

Organizar los archivos en:

public/assets/characters/hormigon/source/

public/assets/characters/hormigon/frames/idle/

public/assets/characters/hormigon/frames/blink/

public/assets/characters/hormigon/frames/run-start/

public/assets/characters/hormigon/frames/run/

public/assets/characters/hormigon/frames/run-stop/

public/assets/characters/hormigon/frames/turn/

public/assets/characters/hormigon/frames/catch/

public/assets/characters/hormigon/frames/bonus/

public/assets/characters/hormigon/frames/hit/

public/assets/characters/hormigon/frames/recover/

public/assets/characters/hormigon/frames/celebrate/

public/assets/characters/hormigon/frames/wave/

public/assets/characters/hormigon/frames/victory/

public/assets/characters/hormigon/frames/encourage/

public/assets/characters/hormigon/atlas/

Generar atlas optimizados para su utilización en Phaser.

Mantener los fotogramas originales como recursos de producción.

No cargar simultáneamente los fotogramas individuales y sus atlas cuando sean redundantes.

### 9. Disponibilidad real de herramientas artísticas

Comprueba si el entorno de desarrollo dispone de herramientas de generación o edición de imágenes.

Si están disponibles, utilízalas para producir los recursos gráficos necesarios, respetando las referencias originales.

Si no están disponibles:

- No simules animaciones profesionales utilizando imágenes rígidas.
- No inventes personajes diferentes.
- No presentes dibujos geométricos como arte definitivo.
- Genera una lista precisa de los recursos faltantes.
- Especifica cada pose requerida.
- Define dimensiones, transparencia, pivotes y encuadre.
- Prepara los prompts de producción gráfica.
- Implementa el sistema técnico de animaciones para recibir los recursos definitivos.
- Marca explícitamente los recursos provisionales.

Una fase con recursos gráficos críticos pendientes no puede declararse visualmente terminada.

### 10. Máquina de estados de animación

Implementar una máquina de estados específica para Hormigón.

Estados principales:

IDLE

RUN_START

RUN

RUN_STOP

TURN

CATCH

CATCH_BONUS

HIT

RECOVER

CELEBRATE

WAVE

VICTORY_DANCE

ENCOURAGE

Gestionar correctamente:

- Transiciones.
- Prioridades.
- Animaciones interrumpibles.
- Animaciones de ejecución única.
- Ciclos continuos.
- Retorno automático al estado correspondiente.
- Eventos de finalización.
- Orientación del personaje.
- Sincronización con el movimiento real.

Las animaciones de recolección no deben bloquear innecesariamente el desplazamiento.

Evitar reiniciar la misma animación en cada actualización del juego.

La animación de carrera debe adaptarse razonablemente a la velocidad real del personaje para evitar que sus pies parezcan deslizarse sobre el suelo.

Utilizar eventos de animación para sincronizar contactos, sonidos y partículas.

### 11. Movimiento y controles

Implementar desplazamiento horizontal fluido.

Controles obligatorios:

- Flechas izquierda y derecha.
- Teclas A y D.
- Ratón.
- Arrastre táctil.
- Botones táctiles cuando corresponda.

El sistema debe incorporar:

- Aceleración.
- Desaceleración.
- Velocidad máxima.
- Límites del escenario.
- Respuesta inmediata.
- Suavizado configurable.
- Cambio de dirección natural.
- Prevención de movimientos fuera del área jugable.

La posición visual, la animación y la posición de colisión deben permanecer sincronizadas.

No permitir que Hormigón se teletransporte de manera involuntaria al utilizar controles táctiles o ratón.

### 12. Sistema de recolección

La zona de colisión principal debe corresponder a la abertura real del canasto.

No utilizar toda la imagen de Hormigón como área de recolección.

Implementar:

- Hitbox independiente.
- Pivote configurable.
- Posición del canasto por animación o fotograma cuando corresponda.
- Detección consistente de objetos.
- Prevención de colisiones duplicadas.
- Desactivación inmediata de objetos recolectados.
- Detección fiable a diferentes velocidades de caída.

Cuando un objeto entra en el canasto:

1. Detectar la colisión.
2. Registrar el objeto una sola vez.
3. Actualizar la puntuación.
4. Actualizar el requisito correspondiente.
5. Activar la animación adecuada.
6. Reproducir el sonido.
7. Mostrar partículas.
8. Mostrar puntuación flotante.
9. Actualizar el HUD.
10. Devolver el objeto al pool.

La reacción visual debe estar sincronizada con el contacto real.

### 13. Objetos coleccionables

Utilizar ilustraciones profesionales independientes y coherentes con el personaje y el escenario.

Objetos correctos:

- Equipo de profesionales.
- Carpeta de experiencia en obras.
- Recursos económicos.
- Expediente de antecedentes.

Objetos distractores:

- Cáscara de plátano.
- Pescado.
- Calcetín.
- Lata vacía.

Objeto especial inicial:

- Estrella dorada.

No utilizar emojis como sprites.

Cada objeto debe tener:

- Silueta reconocible.
- Contorno consistente.
- Sombras.
- Reflejos.
- Transparencia.
- Tamaño visual equilibrado.
- Identificación clara de su categoría.
- Animación de caída.
- Efecto de recolección.
- Efecto de desaparición.

Los objetos correctos deben diferenciarse mediante símbolos y formas, además del color.

Los distractores son elementos humorísticos y no representan causales reales de rechazo de una inscripción.

### 14. Animación de los objetos

Los objetos no deben caer como imágenes rígidas sin personalidad.

Implementar variaciones según su naturaleza:

- Monedas: giro animado y reflejos.
- Documentos: oscilación suave durante la caída.
- Carpeta: inclinación moderada.
- Equipo profesional: ilustración estable y animación de énfasis.
- Plátano: giro irregular.
- Pescado: movimiento ondulante.
- Calcetín: oscilación.
- Lata: rotación.
- Estrella: pulsación, giro y destellos.

Las animaciones no deben dificultar el reconocimiento de los objetos.

Mantener la trayectoria física independiente de las animaciones decorativas.

### 15. Sistema de generación de objetos

Implementar un SpawnSystem configurable.

La aparición de objetos debe considerar:

- Tiempo transcurrido.
- Dificultad.
- Velocidad del jugador.
- Distancia entre objetos.
- Tiempo disponible para alcanzarlos.
- Distribución de requisitos.
- Posición de Hormigón.
- Frecuencia de distractores.
- Objetos especiales.
- Prevención de patrones imposibles.

No utilizar aleatoriedad completamente descontrolada.

Garantizar oportunidades razonables de completar cada grupo de requisitos durante la partida.

Incorporar una semilla configurable para pruebas reproducibles.

### 16. Dificultad progresiva

Duración base: 60 segundos.

Distribución inicial:

0–10 segundos:

- Introducción natural.
- Objetos lentos.
- Mayor proporción de requisitos correctos.

10–25 segundos:

- Aumento moderado de velocidad.
- Aparición de distractores.
- Primeras oportunidades de combo.

25–40 segundos:

- Mayor frecuencia de objetos.
- Patrones variados.
- Aparición de estrellas especiales.

40–50 segundos:

- Ritmo arcade elevado.
- Más oportunidades de multiplicadores.

50–60 segundos:

- Clímax de la partida.
- Música y efectos de tensión positiva.
- Temporizador destacado.
- Dificultad alta pero alcanzable.

No utilizar patrones injustos.

No aumentar la dificultad hasta un punto que impida físicamente alcanzar los objetos.

Mantener todos los parámetros en archivos de configuración.

### 17. Puntuación y combos

Valores iniciales:

- Objeto correcto: 100 puntos.
- Distractor: menos 50 puntos.
- Estrella dorada: 300 puntos.
- Puntuación mínima: cero.

Multiplicadores:

- 3 aciertos consecutivos: x2.
- 6 aciertos consecutivos: x3.
- 10 aciertos consecutivos: x4.
- 15 aciertos consecutivos: x5.

Un distractor interrumpe el combo.

Perder un objeto correcto podrá interrumpir el combo según configuración.

La puntuación no sustituye los requisitos institucionales.

Cada categoría de requisito debe mantener su progreso independiente.

La estrella dorada no puede reemplazar un requisito faltante.

### 18. Game feel y respuesta audiovisual

Cada acción debe producir una respuesta inmediata, clara y satisfactoria.

Implementar:

- Partículas de recolección.
- Puntuaciones flotantes.
- Destellos.
- Estrellas.
- Animación del contador.
- Multiplicadores dinámicos.
- Pulsación del HUD.
- Ondas visuales moderadas.
- Pequeñas reacciones de cámara.
- Polvo al correr.
- Efectos de frenado.
- Estelas de movimiento.
- Reacciones faciales.
- Sonidos sincronizados.

Evitar saturar la pantalla con efectos.

No utilizar destellos rápidos repetitivos ni movimientos de cámara excesivos.

Incorporar una opción de movimiento reducido.

Los efectos relacionados con Hormigón deben originarse en puntos coherentes de su cuerpo o canasto.

No deben parecer elementos gráficos pegados arbitrariamente sobre el personaje.

### 19. Escenario vivo

Animar el escenario desarrollado en la fase 1 mediante capas independientes.

**Cielo**

Nubes ilustradas con desplazamiento suave.

**Cordillera**

Profundidad atmosférica y movimiento de parallax moderado cuando corresponda.

**Vegetación**

Movimiento suave de hojas y ramas.

**Río**

Ondas, reflejos, corriente y espuma animada.

**Grúa**

Brazo, cable, gancho y carga con pivotes independientes.

**Maquinaria**

Movimientos ambientales de excavadoras, camiones y otros equipos.

**Terreno**

Pequeñas partículas de polvo vinculadas al movimiento de Hormigón.

**Primer plano**

Vegetación y detalles ambientales con animación secundaria.

El mundo debe mantenerse vivo incluso cuando el jugador permanece inmóvil.

Los elementos ambientales no deben interferir con las colisiones ni reducir la legibilidad de los objetos.

### 20. Interfaz animada

El HUD debe mantener el estilo arcade definido en la fase 1.

Implementar:

- Contador de puntos animado.
- Temporizador dinámico.
- Indicador de récord.
- Multiplicador de combo.
- Indicadores individuales de requisitos.
- Animación al completar una categoría.
- Botón de pausa.
- Control de sonido.

Durante los últimos diez segundos:

- Destacar el temporizador.
- Incorporar una cuenta regresiva sonora.
- Aumentar moderadamente la tensión musical.

No utilizar interfaces administrativas.

Los botones deben incorporar estados de reposo, hover, pulsación y desactivación.

### 21. Inicio de partida

Al presionar JUGAR:

1. Realizar una transición breve.
2. Mostrar instrucciones visuales simples.
3. Mostrar a Hormigón preparándose.
4. Ejecutar una cuenta regresiva 3, 2, 1.
5. Mostrar ¡VAMOS!
6. Iniciar el temporizador y la generación de objetos.

La secuencia completa debe ser breve.

Permitir omitir instrucciones adicionales en partidas posteriores.

### 22. Audio

Incorporar efectos de sonido para:

- Inicio.
- Cuenta regresiva.
- Recolección.
- Distractor.
- Combo.
- Estrella especial.
- Pausa.
- Reanudación.
- Finalización.
- Interacción con botones.

Utilizar música original o recursos con licencia compatible.

No utilizar música comercial sin autorización.

La música debe ser alegre, energética y adecuada para una experiencia arcade.

No iniciar audio antes de la interacción del usuario.

Gestionar correctamente los sonidos para evitar duplicaciones y saturación.

### 23. Representación del Registro

Mantener visible la identificación institucional:

Registro de Contratistas y Consultores.

Ministerio de Obras Públicas.

MOPzania.

Los objetos correctos representan una simplificación educativa de los antecedentes que revisa el Registro.

La recolección debe alimentar un sistema de progreso por categoría.

Durante esta fase, el progreso podrá visualizarse mediante una maqueta o planificación de la obra.

No transmitir que el Registro construye directamente ni que la inscripción equivale a adjudicar un contrato.

La secuencia completa de inscripción, adjudicación simulada y construcción efectiva será desarrollada en la fase 3.

Preparar las interfaces y eventos necesarios para integrarla posteriormente.

### 24. Arquitectura técnica

Mantener la arquitectura existente cuando sea adecuada.

Utilizar Phaser 3, TypeScript estricto y Vite.

Separar responsabilidades mediante módulos equivalentes a:

src/scenes/GameScene.ts

src/entities/Hormigon.ts

src/entities/FallingItem.ts

src/animation/HormigonAnimationController.ts

src/animation/AnimationStateMachine.ts

src/systems/InputSystem.ts

src/systems/MovementSystem.ts

src/systems/SpawnSystem.ts

src/systems/CollisionSystem.ts

src/systems/ScoreSystem.ts

src/systems/ComboSystem.ts

src/systems/RequirementSystem.ts

src/systems/EnvironmentAnimationSystem.ts

src/systems/AudioSystem.ts

src/systems/EffectsSystem.ts

src/systems/SessionSystem.ts

src/ui/GameHUD.ts

src/config/gameplay.ts

src/config/animations.ts

src/config/difficulty.ts

src/config/assets.ts

Adaptar los nombres a la estructura real del proyecto.

No crear archivos innecesarios ni duplicar sistemas existentes.

### 25. Rendimiento

Objetivo: 60 FPS en el equipamiento de referencia que se utilizará para MOPzania.

Implementar:

- Object pooling.
- Atlas de texturas.
- Reutilización de partículas.
- Límites de efectos simultáneos.
- Gestión correcta del delta time.
- Liberación de recursos.
- Eliminación de listeners al cambiar de escena.
- Optimización de texturas.
- Carga local de recursos.
- Gestión de pérdida de foco.
- Pausa controlada.
- Prevención de fugas de memoria.

No depender de conexiones externas durante la partida.

### 26. Pruebas automatizadas

Implementar pruebas para verificar:

- Inicio de partida.
- Duración correcta.
- Movimiento horizontal.
- Límites del escenario.
- Cambio de dirección.
- Colisiones.
- Recolección única.
- Puntuación.
- Penalizaciones.
- Multiplicadores.
- Progreso independiente de requisitos.
- Pausa.
- Reanudación.
- Reinicio.
- Finalización.
- Ausencia de duplicación de eventos.
- Generación reproducible de objetos.
- Funcionamiento de controles táctiles.
- Integridad de los recursos gráficos.

Ejecutar los comandos de compilación, comprobación de tipos y pruebas definidos en el proyecto.

Corregir los errores detectados.

### 27. Validación visual de las animaciones

Crear una herramienta de desarrollo interna para inspeccionar las animaciones.

Debe permitir:

- Seleccionar una animación.
- Reproducirla.
- Pausarla.
- Avanzar fotograma a fotograma.
- Modificar temporalmente la velocidad.
- Mostrar pivotes.
- Mostrar hitboxes.
- Mostrar la línea base del suelo.
- Revisar la posición del canasto.

Esta herramienta debe quedar fuera de la experiencia pública.

Generar una hoja de contacto con los fotogramas de cada animación.

Generar capturas reales del videojuego.

Cuando las herramientas disponibles lo permitan, generar grabaciones reales de:

- Reposo.
- Carrera.
- Cambio de dirección.
- Frenado.
- Recolección.
- Error.
- Recuperación.
- Celebración.
- Partida completa.

Una captura estática no es evidencia suficiente para validar una animación.

### 28. Criterios de rechazo

La fase debe considerarse NO APROBADA si:

- Hormigón es una imagen estática que se desplaza.
- La carrera no tiene movimiento real de extremidades.
- Los fotogramas cambian la identidad del personaje.
- El canasto parece flotante.
- Los pies se deslizan de forma evidente.
- Los cambios de dirección producen saltos visuales.
- Las animaciones presentan recortes.
- Los objetos parecen emojis.
- El escenario permanece completamente estático.
- El juego parece una página administrativa.
- Los colores son apagados.
- Los efectos visuales carecen de coherencia.
- Las colisiones son injustas.
- La generación de objetos impide completar requisitos.
- La partida presenta problemas de rendimiento.
- No existen pruebas reales.
- Se presentan recursos provisionales como definitivos.

### 29. Entregables

Al finalizar la fase 2, entregar:

- Código fuente completo y acumulativo.
- Recursos gráficos utilizados.
- Fotogramas originales disponibles.
- Atlas de animaciones.
- Configuraciones.
- Documentación técnica.
- Manifiesto de recursos actualizado.
- Pruebas automatizadas.
- Capturas reales.
- Evidencias de animación.
- Informe de rendimiento.
- Registro de cambios.
- Limitaciones pendientes.

Crear:

docs/phases/FASE_02.md

docs/animation/ANIMATION_GUIDE.md

docs/animation/FRAME_MANIFEST.json

docs/animation/ASSET_PRODUCTION.md

docs/testing/FASE_02_TEST_RESULTS.md

Crear además un ZIP acumulativo del proyecto, excluyendo node_modules, credenciales, archivos temporales y datos sensibles.

### 30. Compatibilidad con publicación

Mantener compatibilidad con el flujo de GitHub y Cloudflare Pages previsto para el proyecto.

Verificar:

- npm ci.
- npm run build.
- Directorio dist.
- Rutas relativas de recursos.
- Carga correcta en producción.
- Ausencia de dependencias de servidores locales.

No modificar el repositorio del videojuego de los michis.

No realizar commits, push ni despliegues sin autorización expresa.

### 31. Instrucción final de ejecución

Ejecuta completamente la FASE 2 sobre el proyecto actual.

No te limites a entregar recomendaciones, pseudocódigo o una planificación.

Modifica directamente los archivos del workspace.

Prioriza la fidelidad de Hormigón, la calidad de las animaciones, la respuesta del personaje y la diversión.

Realiza pruebas reales de jugabilidad.

Inspecciona visualmente las animaciones.

Corrige los problemas identificados.

No avances a la fase 3 sin aprobación expresa.

No declares terminada la fase si existen recursos gráficos críticos pendientes o si Hormigón continúa siendo una imagen rígida desplazándose por la pantalla.

El resultado debe sentirse como un videojuego real, no como una colección de imágenes interactivas.

La animación profesional es un requisito obligatorio de aceptación.