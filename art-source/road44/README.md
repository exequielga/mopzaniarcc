# Fuentes de Carretera 4.4

Fuentes generadas con ImageGen integrado para esta misión. El maestro de carretera terminada gobierna cámara, paisaje, dos localidades y trazado. No es el fondo de la partida inicial. Las referencias oficiales de Hormigón y todos sus recursos aprobados se reutilizan sin regenerar al personaje.

`docs/road44/GEN_*.json` registra los prompts finales, referencias, procedencia y hashes de propuestas sustituidas. Se conserva una sola variante seleccionada por fuente; los descartes no son respaldos. `PRODUCTION_PLAN.json` identifica el orden y tiempos; FRAME_SOURCES.json debe corresponder al último publicador revisado. Una fuente existente en esta carpeta no equivale a aprobación ni garantiza que esté integrada.

Las pinturas nativas son aproximadamente1672×941 (la herramienta puede variar uno o dos píxeles). La presentación fija1920×1080 no añade detalle nativo y se declara en los manifiestos. Los atlas de vehículos conservan las regiones RGBA originales sin reducir, girar ni ensamblar las poses. Los recortes bus-reference/car-reference son referencias técnicas de identidad del maestro, no sprites de juego ni sustitutos de una animación.

Regeneración: revisar primero originales/prompts; publicar mediante `scripts/prepare-road44.py --final-reviewed` y `scripts/prepare-road44-traffic.py`. Ambos verifican WebP sin pérdida de píxeles. Las vistas de contacto y anotaciones de calibración son evidencias técnicas ignoradas, no arte del juego ni capturas de ejecución.

Procedencia/licencia: arte generado para el proyecto a partir de su dirección artística. Conservar los derechos del personaje/marca MOP y la revisión institucional antes de una publicación. No se han añadido fotografías ni recursos de terceros sin atribución. Audio: recursos comunes existentes con sus créditos originales; las muestras viales especializadas siguen pendientes mientras no exista una fuente autorizada.
