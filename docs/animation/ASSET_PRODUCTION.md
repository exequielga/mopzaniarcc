# Producción de recursos

## Fuente y herramientas

Las dos imágenes originales de Hormigón se conservaron intactas. Se utilizó **ImageGen integrado**, sin API key, para crear restauraciones, poses articuladas, capas ambientales y atlas nuevos. Los recursos se copiaron a este repositorio después de generar; ninguna referencia del juego depende de la carpeta privada de salidas de la herramienta.

Los prompts completos están en `docs/phases/imagegen-prompts.json` y `docs/animation-generation-progress.json`. Allí se distingue generación nueva de restauración/edición de identidad. La limpieza del fondo de BLINK se repitió al detectar una transparencia residual. El atlas de celebración produjo poses adicionales; se seleccionaron las necesarias para los clips publicados. No se fabricaron frames de carrera repitiendo el mismo PNG con transformaciones.

## Especificación de los recursos integrados

- Mundo lógico 1920×1080, texturas de cielo, cordillera, bosque, río y terreno independientes; luz superior izquierda, contornos y sombreado coherentes. Primer plano y maquinaria en frames propios.
- Puente con cinco componentes estructurales independientes y estado cero de zona de intervención. Todas las etapas reutilizan la misma posición, escala y perspectiva. Durante la partida Fase 2 no se construye.
- Atlas 4×3 de doce objetos: cuatro requisitos, cuatro distractores y cuatro especiales. En esta fase solo la estrella tiene mecánica especial; reloj, escudo e imán quedan como recursos para una fase posterior.
- Personaje con 118 poses, alpha real, frame 320×512, baseline 492, pivote inferior central y metadatos por pose. Fuentes PNG, PNG aislados, hojas de contacto y ocho atlas WebP disponibles.
- Efectos ilustrados de polvo y destellos, utilizados por emisores con límites; no son emojis ni sustitutos geométricos del arte.

El manifiesto `public/data/asset-manifest.json` identifica cada archivo, su origen, formato, dimensiones, pivote, frames, uso y estado. `FRAME_MANIFEST.json` detalla cada pose y su boca de canasto. `scripts/prepare-art.py` comprueba que la codificación WebP conserve alpha y píxeles visibles.

## Audio y tipografía

`scripts/compose-audio.py` compone un bucle original de 32 pulsos a 116 BPM con melodía, bajo y percusión sintetizados, más ocho efectos de interacción. PCM mono 22050 Hz, pico normalizado por debajo de −3 dBFS. No contiene grabaciones ni melodías comerciales. Los seis efectos sintéticos aportados se preservan. No se afirma haber evaluado altavoces físicos ni la calidad auditiva con público.

Lilita One y Nunito se descargaron del repositorio oficial Google Fonts y se sirven localmente. Las licencias SIL OFL completas acompañan los archivos. No se usa una fuente remota ni una marca gráfica reconstruida desde el mockup.

## Revisión de identidad y aprobación

Los recursos requeridos para el motor de Fase 2 están integrados; su condición es **candidato para revisión**, no recurso institucional certificado. Antes de aprobar arte final, revisar en el inspector casco, distintivo, antenas, nariz, boca, proporciones, agarre del canasto, perfiles, continuidad de ciclos y bordes sobre cielo, agua y terreno. Las grabaciones permiten revisar carrera, giro, frenado, captura, golpe, recuperación y celebración.

Si la revisión institucional exige una pasada de ilustración/animación manual, conservar el contrato de atlas, escala relativa, pivote y metadatos. Para un máster de mayor resolución, usar celdas verticales de 512×832 con baseline equivalente al 96,1% de altura, alpha limpio y el mismo encuadre en cada pose; exportar después al formato de ejecución. No sustituir los originales ni presentar una eventual variante como aprobada sin revisión.

La calidad comercial y la fidelidad oficial no se certifican automáticamente por compilar o por obtener 60 FPS. Tampoco se han obtenido aprobación institucional, piloto infantil ni autorización de publicación.
