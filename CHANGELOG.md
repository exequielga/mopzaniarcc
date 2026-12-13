# Registro de cambios

## 06-B · Experiencia arcade, escenarios vivos y aeronave · 13 de diciembre de 2026

Las cuatro transiciones arcade conservan la obra y celebración a pantalla lógica completa, con medalla, puntaje acumulado animado, recorrido, siguiente misión y tres vidas. Pausa, foco, orientación y salida funcionan sobre la misma presentación. Combos, requisitos, eventos especiales y pérdida de vidas comparten prioridad, animaciones y mensajes acotados; los puntos y multiplicadores siguen los valores reales del motor.

Los escenarios animan regiones concretas de agua, vegetación y banderas con un solo propietario ambiental. Nuevo avión de pasajeros ilustrado blanco/azul, generado desde un modelo editable con104 poses completas, nuevos contactos, trayectoria, sombras y retracción del tren. Fuente GPL, licencias, calibración y scripts reproducibles incluidos; retirados28 archivos reemplazados tras auditar referencias. Las tarjetas reutilizan una ilustración existente sin el avión antiguo incrustado.

247 pruebas unitarias y164 casos E2E distintos con último resultado aprobado, incluidas las repeticiones documentadas. Cuatro niveles de combo observados con capturas reales, partidas completas con doce botones, ocho victorias tradicionales alternadas y cinco visitantes consecutivos. Desarrollo y preview verificados; cuatro vídeos ambientales finales de más de75 segundos. Evidencias antes/después, rendimiento, almacenamiento y límites en [el informe de06-B](docs/phases/06-B-ARCADE-EXPERIENCE-REMASTER.md). El servidor de pruebas acepta un puerto configurable y conserva la ruta publicada `/mopzania/`.

## Corrección de victoria · 30 de noviembre de 2026

Se conecta MISSION_BRIDGE con CinemaBridgeWorld y 45 escenas completas locales, sustituyendo la vista provisional que impedía construir al ganar. Construcción nominal de 8940 ms, verificación SHA-256, confirmación de dibujo POST_RENDER y espera del último fotograma antes de celebrar. Caminata corporal de Hormigón y despeje de trabajadores para la grúa, pausa integral y limpieza al reiniciar. Ronda real de 60 segundos, 6450 puntos, 45/45 fotogramas, pausa de 5,1 segundos y vídeo continuo con audio comprobados. Tráfico final y nueva dirección musical siguen pendientes. Véase CORRECCION_VICTORIA.md; el informe parcial siguiente describe la versión anterior y queda superado para D.

## 0.4.2-b.1 · Revisión correctiva parcial

Catálogo único de trece objetos con ocho ilustraciones nuevas, tutorial de tres pasos y práctica con controles reales. HUD con iconos y nombres canónicos, mensajes de primera captura y bonificaciones. Hormigón ampliado junto con canasto, hitbox, límites y sombra. Pausa azul/dorada con cinco botones, audio independiente y congelación integral. Tercer trabajador con 34 poses completas y equipo de seguridad permanente, maquinaria asentada en suelo y camión estacionado.

La producción de escenas completas del puente detectó deriva de apoyos, paisaje e identidad de la grúa tras regeneraciones y cambios de metodología. Secuencia **pendiente**, según apartado 46 del encargo. Se retira el renderizado de 27 piezas, se conserva el terreno y se impiden victoria de obra terminada y tráfico. Los resultados distinguen requisitos completos de construcción aún no disponible. Infraestructura de reproducción preparada pero sin película integrada. Bloques E y nueva dirección musical F pendientes. No se entrega la fase como terminada ni se sustituye por una presentación de imágenes estáticas.

Menú A.1 y referencias originales preservados; sin nuevas misiones, fase 5, commits, push o despliegue. Informe, capturas y grabaciones reales en docs/reconstruction/bridge-4-2b-1/.

## Corrección4.2-A.1 del menú sobre0.4.2-b.0

Hormigón recupera protagonismo con52 dibujos completos regenerados a mayor resolución, altura visible389,81–409,26px, pies comunes y sombra ajustada. Fondo, botones, título, audio y resto del ambiente conservados. Camión completo con curva vial medida sobre el fondo, velocidad por longitud de arco, baranda y vegetación originales como oclusión, reinicio oculto y espera4s. Diagnóstico opcional, pruebas y grabación continua con dos recorridos. Partida4.2-B intacta; aprobación personal pendiente.

## 0.4.2-b.0 · Partida ilustrada del puente

Reconstrucción exclusiva de MISSION_BRIDGE: fondo propio, 122 poses completas de Hormigón con canasto integrado, 16 atlas, objetos ilustrados, maquinaria y personal completos, HUD compacto, cuenta regresiva y pausa. Recepción visual calibrada por pose sin cambiar ScoreSystem ni CollisionSystem. Música Nano Hoedown de Kevin MacLeod (CC BY 4.0), efectos Kenney CC0 y distribución de objetos medida mediante tres rondas reales. Portada 4.2-A y otras obras conservadas.

49 pruebas unitarias; 50 casos distintos de navegador con último resultado aprobado, documentando reejecuciones; seis vídeos continuos con audio real. Referencias originales preservadas, fuentes y prompts incluidos. Arte generado provisional, revisión institucional y piloto humano pendientes. Construcción final histórica conservada, sin fase 5, commits, push ni despliegue. Ver docs/reconstruction/bridge-4-2b/VALIDACION.md para cobertura y limitaciones.

## 0.4.2-a.0 · Inicio ilustrado sobre V3

Fondo limpio, logotipo y botones ilustrados independientes; 92 celdas de entidades y ambiente en ocho atlas. Hormigón reducido un 20,22 % respecto de la caja visible estimada de V3, con saludo, reposo, invitación y celebración mediante poses completas. Excavadora, camión y dos trabajadores completos; río con reflejos/espuma, nubes y naturaleza. Interfaz accesible con teclado, ratón, tacto, sonido, movimiento reducido y pantalla completa. Música de Kevin MacLeod con CC BY 4.0 y efectos de interfaz de Kenney CC0; la pista antigua del menú deja de cargarse. Audio y texturas con propietario y limpieza al salir.

El motor de partida, reglas, misiones, puntuación y pausa 4.1 permanecen intactos. Secuencias más breves que los objetivos máximos; intermedios de excavadora, variaciones de trazo y marca institucional autorizada quedan sujetos a revisión artística. No se avanza de fase ni se aprueba institucionalmente el resultado.

## 0.4.1 · Estabilización técnica

Corrección de normalización de los 270 fotogramas existentes, lienzo/pivote/suelo comunes y validación de metadatos. Pausa central de escena, audio y animaciones externas, reanudación sin recuperar tiempo suspendido, pausa de construcción sin duplicar flujo y liberación explícita de la máscara del puente. Sincronización de sombra tras movimiento. Nuevas pruebas de invariancia, transiciones y reinicios con conteo de listeners; grabaciones reales y documentación de causas. Iniciador Windows y paquete acumulativo con build.

Sin arte definitivo nuevo, nuevas mecánicas ni avance a Fase 4.2/5. La valoración artística permanece pendiente.

## 0.4 · Expansión conservada

Cuatro entornos independientes, carga selectiva, selección de obras, poderes existentes, eventos, dificultades opcionales, progreso local y 29 clips. Recursos candidatos sujetos a revisión del usuario.

## 0.3 · Base histórica

Mundo del puente, revisión de requisitos, inscripción simulada, adjudicación independiente, construcción por componentes y 194 dibujos. Evidencia y resultados históricos en docs/phases/FASE_03.md y docs/testing/FASE_03_TEST_RESULTS.md.
