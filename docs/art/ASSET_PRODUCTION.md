# Producción y procedencia

ImageGen integrado produjo las fuentes independientes descritas en `../phases/phase3-prompts.json` y `../phases/phase4-prompts.json`. Fase 4 añade tres paisajes, kits de construcción, maquinaria vial, aeronave articulada, poderes, reconocimientos, personajes secundarios y ocho hojas del protagonista. Las referencias oficiales originales de Hormigón prevalecen; los recursos generados son candidatos sujetos a revisión, sin atribuir autorización institucional.

Se conservaron las primeras versiones con matte rechazado en `art-source/fase4/rejected-mattes/`. La limpieza de transparencia de super-combo, shield-impact y reconocimientos se hizo con edición de ImageGen. No se dibujaron sustitutos geométricos ni se eliminó el fondo mediante Python. Pillow/NumPy se usan para recortes, alineación, contactos, empaquetado y medición.

`prepare-phase4-art.py` registra rectángulos de los componentes y genera WebP lossless. `register-phase4-animation.py` registra los clips. `pack-animations.py` alinea poses, preserva los 194 PNG de Fase 3, recorta transparencia y empaqueta 270 dibujos únicos en nueve atlas. `annotate-badges.py` calibra el parche; `calibrate-baskets.py` aplica seis correcciones medidas y vinculadas a hash. Manifiestos y hashes permiten detectar cambios accidentales. El informe de atlas declara dimensiones, bytes y píxeles decodificados.

Fuentes PNG y fotogramas quedan en el proyecto; el build elimina solo sus copias regenerables de dist y conserva WebP, audio, datos, fuentes y los originales legacy requeridos. El ZIP deduplica fuentes idénticas con alias verificables sin perder ningún contenido único; los scripts aceptan la fuente canónica del personaje.

Producción requiere Python con Pillow y NumPy. Runtime requiere únicamente navegador y archivos locales. Audio original sintetizado por `compose-audio.py`, `compose-phase3-audio.py` y `compose-phase4-audio.py`; no se usaron grabaciones comerciales. Licencias OFL incluidas. El manifiesto distingue procedencia, uso, subframes, pivotes, transparencia, dependencias y estado de revisión.
