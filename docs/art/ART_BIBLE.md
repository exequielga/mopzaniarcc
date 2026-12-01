# Biblia artística · Fase 4

Estado actual: el puente usa personajes registrados en fotogramas de 384×384, escala constante 1,25 y 45 escenas completas para construir. Las especificaciones históricas de 640×640 y escala 0,88 de este documento corresponden a las otras obras y al inspector. La autoría y los manifiestos vigentes se describen en `../MANTENIMIENTO.md`.

Hormigón se contrasta con `referencias/hormigon_frontal.png` y `hormigon_pala.png`, que prevalecen sobre el arte generado. Casco blanco con parche azul a la izquierda y rojo a la derecha al mirar al personaje; cabeza naranja, antenas, chaleco y canasto reconocibles. Los mockups aportados son referencias compositivas, nunca fondos ni atlas de ejecución.

Paleta común: azul cielo #20B9FF, azul de contorno #12305A, crema #FFF8E9, amarillo #FFD440, naranja #FF9B20, verde #79D849, agua #27C4C5. Carretera: verde huerta y asfalto; agua: turquesa y viviendas rurales; aeropuerto: ocre y azul. Luz cálida superior izquierda; sombras azuladas suaves. Contornos selectivos de 2–5 px a tamaño de ilustración, más firmes en personajes y objetos que en el fondo. No se copian recursos de los videojuegos de referencia.

Perspectiva lateral con cara superior poco pronunciada. Todos los recursos conservan proporción nativa; se recortan al viewport, nunca se estiran por eje. Cielo y Andes se comparten; cada misión tiene su propio paisaje y sus componentes. Capa de mundo 0–14, sombra de Hormigón 19, personaje 20, parche al girar 21, efectos y UI encima. La zona de caída permanece abierta y los objetos tienen contraste y siluetas independientes del color.

Para las otras obras e inspector, Hormigón usa escala .88 y suelo lógico 1005. La estabilización técnica 4.1 unifica los 270 dibujos en lienzo lógico 640×640 y línea de pies620, mediante transformación uniforme. Se conservan las planchas fuente, los fotogramas de producción y sus hashes; las antiguas evidencias before son regenerables y se retiraron. El recorte del atlas conserva el origen lógico mediante Frame.setTrim. Humanos secundarios de 130–150 px son deliberadamente de plano medio. Maquinaria de aproximadamente 130–250 px, articulaciones separadas y ruedas independientes. Las piezas estructurales usan anchos y apoyos declarados en los layouts, no deformaciones para encajar.

Referencias actuales: `../../referencias/`, fuentes en `../../art-source/` y `../../public/assets/characters/hormigon/source/`. `../animation/FRAME_MANIFEST.json` y `BASKET_CALIBRATION.json` conservan geometría e hitboxes. Las hojas de contacto y capturas se pueden regenerar; no son entradas del juego.

Estado: candidatos integrados, revisión visual técnica documentada. La aceptación de identidad, símbolos, calidad comercial y mensaje corresponde al usuario y a la institución; no se atribuye aprobación a una prueba automatizada.
