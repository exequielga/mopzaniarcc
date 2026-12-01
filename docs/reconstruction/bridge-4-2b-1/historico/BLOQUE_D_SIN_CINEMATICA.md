# Bloque D: secuencia pendiente

Estado al 30 de noviembre de 2026: **no terminada, no integrada, no aprobada**.

Se produjo primero una escena maestra del puente completo y se editaron escenas completas para fundaciones, pilares, vigas, tablero, pavimento y barandas. Se conservaron originales, referencias y prompts en `art-source/bridge42b1/cinema` y en este directorio. Son material de producción, no capturas del videojuego ni una película terminada.

Las pruebas con pares de fotogramas recompusieron posiciones de apoyos y del contacto de las orugas. Se simplificó la escena retirando personas pintadas, se utilizaron referencias de hitos y del fotograma anterior, y se cambió a ediciones individuales de escena completa. Esta última técnica mantuvo mejor los apoyos en las pruebas de pilares, pero persistieron otros defectos:

- `native-004.png`: moldajes de fundación convertidos en estructuras altas. Rechazado; `native-004-v2.png` corrigió la altura.
- `native-013.png` y `native-014.png`: paisaje reconstruido detrás del brazo de la grúa, con cambios en cordillera y detalles estructurales.
- `native-013-v2.png`: conserva mejor el paisaje al editar la escena anterior, pero cambia la grúa a un vehículo con otra cabina.
- `native-014-v2.png`: vuelve a otra disposición de cabina/chasis. No forma una entrada continua con el fotograma anterior.
- Las primeras secuencias dobles también mostraron desplazamientos medidos de bases y orugas; `CINEMA_PIXEL_MEASUREMENTS.json` documenta mediciones heurísticas, no una aprobación geométrica.

No se encontró una herramienta especializada de generación de video o animación entre las herramientas disponibles. No se recurrió a APIs externas, interpolación deformante ni dibujos de piezas para sustituir el arte. No hay una secuencia suficientemente coherente de 8–12 segundos que pueda entregarse como terminada.

Se aplica el apartado 46 del pedido: conservar los demás bloques funcionales y declarar la secuencia pendiente. Se retiró del escenario del puente el renderizado antiguo de 27 componentes y su reflexión. El terreno permanece sin construir. Al reunir los requisitos se permite revisar la inscripción simulada y regresar a resultados, con un mensaje explícito de construcción en preparación. No se activa victoria de obra terminada ni circulación de vehículos. El camión de faena permanece estacionado. Las otras tres misiones conservan su implementación previa y no reciben arte nuevo.

`CinemaClock` y `WholeSceneCinema` son infraestructura preparada y comprobada parcialmente mediante pruebas unitarias y TypeScript. `WholeSceneCinema` **no se instancia en el juego**; faltan una secuencia aprobable y su prueba real en navegador. Las poses de caminata A/B preparadas para despejar la zona de la grúa tampoco están integradas. No se presentan como animaciones nuevas disponibles.

Por el orden A→B→C→D→E→F solicitado, quedan pendientes la implementación del bloque E para el puente y la nueva dirección musical del bloque F. La comprobación técnica y el empaquetado de esta versión sirven para revisar los avances A–C y el comportamiento honesto ante D pendiente. No constituyen aceptación de la fase completa.

Pendiente para cerrar D: producir y revisar una película de escenas completas con geometría, paisaje e identidad mecánica consistentes; después integrarla, grabarla sin cortes, verificar la pausa, confirmar la escena final efectivamente mostrada y recién habilitar circulación y celebración de obra terminada.
