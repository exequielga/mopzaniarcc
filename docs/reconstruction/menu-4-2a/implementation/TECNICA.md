# Implementación del inicio 4.2-A

El nuevo encargo autoriza implementar directamente la composición V3. La aprobación conceptual previa deja de ser una puerta de trabajo; la aprobación artística final se solicita sobre el juego funcionando. Alcance exclusivo: menú y sus recursos. No se añaden mecánicas ni se reconstruye la partida.

## Arquitectura

| Archivo | Responsabilidad |
| --- | --- |
| src/scenes/Menu.ts | Carga, errores, creación, transición de salida y limpieza |
| src/menu/assets.ts | Manifiesto, carga de atlas, registro y liberación de animaciones; audio local opcional |
| src/menu/MenuWorld.ts | Composición, actores completos, ambiente y coreografía |
| src/menu/MenuInterface.ts | Botones ilustrados reales, teclado, ratón, tacto, instrucciones, sonido y créditos |
| src/menu/MenuAudio.ts | Música nueva, efectos y ambiente con propietario limitado al menú |
| src/menu/menu.css | Estados, entrada finita de botones y disposición de interfaz exclusiva del menú |
| scripts/prepare-menu42a.py | Extracción técnica de celdas, registro, formatos, atlas y hojas de contacto |

Se conserva Phaser 3.90, TypeScript estricto, Vite, resolución lógica 1920×1080, FIT/CENTER_BOTH y rutas relativas. No se incorporan dependencias de aplicación. El script artístico requiere Pillow/NumPy únicamente para regenerar atlas; el usuario no necesita Python para jugar.

La entrada del título dura 650 ms y la de botones hasta unos 710 ms; el saludo es una secuencia corporal de 1,6 s. Los botones responden durante la entrada. El título queda estable después. La transición de salida dura 155 ms, o es inmediata con movimiento reducido. El modo reducido pausa las secuencias y los desplazamientos ambientales.

## Composición y recursos

El fondo limpio se produjo mediante ImageGen eliminando título, botones, icono, mascota, maquinaria y trabajadores y reconstruyendo las zonas descubiertas. Su resolución nativa es 1672×941. Se codifica como WebP y se ajusta al encuadre lógico con escalado uniforme; no se presenta como un máster nativo Full HD. Las fuentes PNG se conservan en art-source/menu42a/. Los prompts exactos de doce llamadas están en IMAGEGEN_PROMPTS.json.

Logotipo, botones, personaje, excavadora, camión y trabajadores son recursos independientes. No se carga la composición V3 en la experiencia pública ni se colocan controles invisibles sobre ella. Los botones HTML contienen su propia imagen ilustrada visible y sus estados hover, presionado, foco y deshabilitado. Los elementos corporales y mecánicos nunca se recortan para ensamblar movimientos en código.

La capa bridge-front conserva píxeles del puente del fondo limpio mediante una máscara alfa técnica. Su función es ocluir el camión detrás de las barandas y el tablero ilustrados. No reconstruye el puente con bloques o piezas geométricas. El vehículo sigue la calzada en perspectiva y entra y sale fuera del área visible.

El río mantiene sus orillas, rocas, pilares y reflejos en el fondo. Tres grupos pequeños de espuma/reflejos ilustrados animados se sitúan en agua abierta, con baja opacidad. No se superpone un rectángulo de agua ni se desplazan las orillas. Nubes, mariposas y una hoja completan el ambiente moderado.

## Registro y escala

La medición de la V3 es manual: caja aproximada x180–382, y621–870 sobre 1672×941, incluyendo antenas y pies. Corresponde a unos 285,8 píxeles lógicos en 1080 de alto. Se integra Hormigón con **228 píxeles visibles máximos de reposo**, reducción de **20,22 %**. Los límites nativos de cada pose y las transformaciones técnicas están registrados en ASSETS.json.

Las poses se registran por ancho de casco y apoyo de pies en un lienzo 384×384, línea base365. Solo se reescala uniformemente la entidad completa durante el empaquetado, con Lanczos; el original se conserva. Durante la ejecución, posición, escala, rotación y pivote de Hormigón permanecen constantes. Los cambios corporales proceden de fotogramas completos. Su sombra está separada como sombra ambiental, sin anatomía programática.

Ambos trabajadores comparten altura visible de 224 píxeles lógicos. El varón conserva el plano entre ambas manos. La mujer conversa, parpadea y señala. La excavadora se registra por sus orugas y permanece en el mismo apoyo; boom, stick, cilindros y cucharón están dibujados en cada entidad completa. Referencia mecánica consultada: [Caterpillar 320](https://www.cat.com/en_US/products/new/equipment/excavators/medium-excavators/126532.html); máquina del juego genérica, sin copiar marca ni fotografía.

## Secuencias integradas y revisión

| Secuencia | Poses útiles | Frecuencia nominal | Observación |
| --- | ---: | ---: | --- |
| Hormigón reposo | 12 | 7 fps | Parpadeo y postura; ciclo suave de baja amplitud |
| Hormigón saludo | 16 | 10 fps | Anticipación, saludo y retorno |
| Hormigón invitación | 12 | 9 fps | Mano hacia Jugar y retorno |
| Hormigón celebración | 12 | 10 fps | Brazos, rodillas y expresión; sin escalar una imagen rígida |
| Excavación | 12 | 4 fps | Recogida, elevación, descarga y retorno; ciclo breve y espaciado |
| Camión | 4 | 8 fps | Vehículo completo y variación de ruedas |
| Trabajador / trabajadora | 6 / 6 | 2,4 / 2 fps | Lectura, conversación y señalización |
| Mariposa / espuma | 4 / 4 | 10 / 5 fps | Recursos completos de ambiente |

Ocho atlas, 92 celdas con hashes de píxeles distintos; cuatro celdas estáticas del atlas ambiental son dos nubes, hoja y sombra. Las hojas contact-*.jpg permiten inspeccionar cada celda normalizada. La fuente del camión produjo ocho candidatos; los cuatro de la segunda fila cambiaban la perspectiva de cabina y se excluyeron del atlas de ejecución. La primera propuesta de botones se sustituyó por una versión de cápsulas más anchas y delgadas.

Los conteos objetivo superiores de invitación, celebración y excavadora no se completaron con poses redundantes. Se integraron secuencias más breves. La excavadora, con doce poses a cuatro fps, tiene una cadencia más escalonada que el personaje; mejorar sus intermedios es un pendiente artístico. Persisten pequeñas variaciones de trazo generativo. No se declara calidad comercial ni identidad institucional aprobadas a partir de la existencia del código o de los atlas.

## Memoria y limpieza

Los ocho atlas suman 6.148.192 bytes WebP y 60.030.976 bytes RGBA decodificados, sin contar fondo, logo, botones y capa de oclusión. Se cargan al entrar al menú y se liberan al abandonarlo junto con sus animaciones, cues y música. Los recursos específicos de misiones mantienen la gestión previa de MissionLoader. No se cargan nuevos recursos de todas las obras desde el menú.

Se conserva el sistema de pausa y todos los sistemas de partida. PROTECTED_STATE.json compara los 510 archivos existentes de src/ y public/: solo cambiaron Menu.ts y Preload.ts (este último deja de cargar la música antigua del menú); los otros 508 coinciden. Los originales también se verifican con scripts/verify-originals.py. La versión de package.json y lockfile cambia a 0.4.2-a.0 sin cambiar dependencias.

## Límites explícitos

Falta el archivo autorizado del logotipo institucional MOP. Se conserva una identificación textual discreta; no se generaron sellos ni marcas institucionales mediante IA. La adaptación artística del personaje y la calidad audiovisual requieren revisión del usuario. La partida conserva su arte previo. Las pantallas verticales usan FIT con bandas; los controles quedan pequeños por la naturaleza horizontal del juego. El rendimiento se documenta con medidas de navegador, sin prometer 60 FPS en equipos no evaluados.
