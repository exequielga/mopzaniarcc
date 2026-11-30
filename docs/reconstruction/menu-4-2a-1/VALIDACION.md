# Corrección del menú · Fase4.2-A.1

29 de noviembre de2026, America/Santiago. Proyecto acumulativo0.4.2-b.0, con corrección4.2-A.1 únicamente en el menú. Estado: implementación y validación técnica completadas. Aprobación artística e institucional pendiente del usuario.

## Abrir

**http://127.0.0.1:5173/**, sin parámetros. INICIAR_JUEGO.bat conserva el arranque Windows por doble clic. El servidor de desarrollo se mantiene activo. No se reconstruyó el menú completo ni se modificó la partida.

## Causas y correcciones

MenuWorld fijaba228px visibles para Hormigón frente a trabajadores de224px: se perdió la jerarquía del primer plano. Ahora sus52 dibujos completos miden389,81–409,26px visibles (36,09–37,89% de1080), con escala uniforme constante0,9259259, pies eny995 y sombra ilustrada185×52 con alpha0,30. Centrox255, extremo máximo de todas las posesx392,04; Jugar comienza enx425. No cubre título, puente, botones, controles ni borde de pantalla.

Los recursos antiguos se veían suaves al ampliarlos, especialmente el saludo nativo de252–259px. Se regeneraron exclusivamente las52 poses mediante ImageGen integrado:12reposo/parpadeo,16saludo,12invitación y12celebración. Siluetas fuente532–578px, mayores que su tamaño final. Cada dibujo incluye cuerpo completo, ambas antenas y pies. Se conserva la identidad original y el estilo, sin ensamblaje de miembros, estiramiento ni desplazamiento rígido para fingir animación. Cuatro atlas con celdas512×512, línea de apoyo490. Fuentes y prompts conservados; las referencias oficiales prevalecen y la aprobación institucional no se infiere de estas pruebas.

El camión usaba una fórmula casi horizontal, x=2060−t×0,065, que continuaba frente al árbol sin carretera bajo las ruedas. Se reprodujo sin modificar durante30s reales; véanse BEFORE.json y capturas before-*.png. MenuRoad define seis curvas Bézier sobre la imagen real1672×941 y las transforma al lienzo lógico1920×1080 con el mismo ajuste que el fondo. Velocidad75px lógicos/s mediante longitud de arco; recorrido27,90s y espera4s. Las ruedas se anclan a(256,300) de las celdas512×320. Escala del vehículo0,30–0,318 por profundidad, uniforme, sin rotación ni inversión instantánea. Conserva cuatro dibujos completos de conducción.

El renderizado es fondo → camión → baranda existente → árbol/arbustos existentes. El nuevo tree-front.webp separa los píxeles del fondo de producción dentro del contorno del árbol y las siluetas verdes/amarillas del arbusto que realmente cubre el final vial; no repinta el paisaje ni ensambla partes de vehículos. Los cuatro fotogramas del camión quedan completamente ocultos antes del reinicio: cero píxeles descubiertos en la comprobación. La primera grabación reveló una subida prematura de las ruedas traseras: se corrigió el tramo final a y438 nativo y la unión de tangentes, y se seleccionaron las hojas existentes alrededor del borde de carretera. La toma anterior se conserva en evidence/before-final-curve; la evidencia final se volvió a grabar íntegramente. Se comprueban además603apoyos de ruedas del tramo final contra asfalto/pintura u oclusión real. Después de4s reaparece desde fuera de pantalla por el acceso derecho. Sin fundidos en carretera despejada ni teletransportaciones visibles.

Diagnóstico optativo **?menu-road=1**: curva, controles, contacto de ruedas, bordes viales, etapas y contorno de oclusión. No aparece en el menú normal. Más detalle en [AUDITORIA.md](AUDITORIA.md).

## Evidencia ejecutada

| Comprobación | Resultado actual |
|---|---|
| npm run typecheck | Correcto, también ejecutado por build |
| npm test |53/53 unitarias, seis archivos |
| npm run build | Correcto; dist96.485.963bytes; aviso habitual de chunk Phaser >500kB |
| npm run dev | Servidor previo activo en5173, utilizado realmente para auditoría, captura y grabación |
| Pruebas existentes de navegador y nuevas | 53casos distintos con último resultado aprobado: corrida completa inicial51/52 y15casos finales de menú/recursos correctos, incluida apertura con movimiento reducido. No se presenta como una sola corrida53/53. Se conservan los JSON de ambos intentos; las correcciones finales del menú se reejecutaron contra el build definitivo, sin cambios de partida |
| verify-menu42a1.py |52fotogramas decodificados, límites alpha y RGB visibles verificados; fuentes mayores que tamaño final; cuatro camiones ocultos al reiniciar |
| verify-originals.py |35/35 originales idénticos. Se restauró docs/ACEPTACION.md desde ZIP inicial tras detectar una anotación documental de la fase anterior; copia anterior guardada aparte |
| Conservación |628archivos anteriores protegidos idénticos. Solo cinco archivos de ejecución preexistentes difieren, todos de menú/inventario; ver GAMEPLAY_PRESERVED.json |
| Tres tamaños solicitados |1920×1080,1366×768,1280×720: capturas reales y pruebas de proporción, apoyo y separación de controles |
| Recursos y navegación |Carga local, instrucciones, sonido, selección de cuatro obras, Jugar, teclado, tacto emulado, fullscreen, movimiento reducido y veinte retornos comprobados por pruebas existentes; resultados finales en REGRESSION_COVERAGE.json |

La grabación es [menu-continuous-with-audio.webm](evidence/menu-continuous-with-audio.webm), **77,64s continuos**, con más de72s reales del menú, dos recorridos completos y tercera aparición. Incluye los52dibujos visitados, saludo automático y dos invitaciones mediante hover real. No hay reloj virtual, modificación de posiciones, cortes, cambios de velocidad ni vídeo conceptual. Conserva vídeo original y master WebAudio real por separado. Audio VP8+Opus comprobado en Chrome; alineación por el primer estado dorado del botón Sonido, precisión aproximada de un fotograma más latencia, no reloj de hardware. Audio de biblioteca y efectos conservados, créditos originales en el menú.

Decodificación real de la grabación en múltiples puntos, incluidos los extremos de ambos recorridos: VIDEO_VALIDATION.json. Rendimiento observado durante la grabación: mediana60,19FPS, percentil10 de59,22FPS, después de los primeros5s. No certifica todo hardware. Picos de audio0,090 y470muestras no nulas; presencia y margen medidos, valoración subjetiva pendiente.

Capturas reales: [menú](evidence/menu-final.png), [1920×1080](evidence/menu-1920x1080.png), [1366×768](evidence/menu-1366x768.png), [1280×720](evidence/menu-1280x720.png), [diagnóstico](evidence/debug-1920x1080.png). Los fotogramas video-decoded-* proceden del vídeo, no son ilustraciones conceptuales.

## Archivos y recursos

Modificados de ejecución: src/menu/MenuWorld.ts, src/menu/assets.ts, src/menu/manifest.generated.json, public/assets/menu42a/manifest.json y public/data/asset-manifest.json. Nuevo src/menu/MenuRoad.ts y public/assets/menu42a1 (cuatro atlas WebP/JSON y foreground). Inventario documental actualizado en docs/assets/ASSET_MANIFEST.json. Los archivos de la partida, incluida4.2-B, y todos los demás recursos anteriores conservan SHA; versión y dependencias sin cambios.

Fuentes nativas en **art-source/menu42a1/**:13PNG originales, sin sobrescribir los anteriores. Prompts exactos: [IMAGEGEN_PROMPTS_FINAL.json](IMAGEGEN_PROMPTS_FINAL.json); dimensiones/procedencia: SOURCE_IMAGES.json. Cuatro hojas contact-hormigon-* permiten inspeccionar todos los dibujos. La habilidad imagegen se aplicó con herramienta integrada, sin API externa en el juego. No se generó un fondo nuevo.

Nuevas pruebas: tests/unit/menu42a1.test.ts, tests/menu42a1.spec.ts. La prueba SHA anterior se ajustó para excluir exactamente los cuatro archivos de menú cuya corrección está autorizada; la prueba nueva protege todos los628archivos restantes. Los scripts audit-menu42a1-before, check-menu42a1, prepare-menu42a1, verify-menu42a1, record-menu42a1, align-menu42a1-audio, review-menu42a1-video y smoke-menu42a1-package documentan el trabajo real. README, CHANGELOG, ASSETS y esta carpeta registran el alcance.

La preferencia inicial de movimiento reducido conserva el camión estático sobre la carretera y reanuda desde la misma posición, sin salto; caso real de navegador aprobado.

## Límites y entrega

Aprobación artística, institucional y experiencia subjetiva pendientes del usuario. Las poses conservan pequeñas variaciones naturales del dibujo; no se aplican variaciones de escala del sprite. El camión conserva una perspectiva completa coherente para este recorrido de curva suave; no se afirma un sistema general de tráfico o de vistas nuevas. El agua, maquinaria restante y personal mantienen sus secuencias anteriores. Pruebas táctiles emuladas, sin certificación de teléfonos físicos o Safari.

Proyecto acumulativo, build, iniciador, fuentes, referencias, pruebas, capturas y grabación en **RCC.Mopzania_Fase_04_2A_1_CorreccionesMenu.zip**. Sin node_modules, .git, secretos ni temporales. Los ZIP anteriores se conservan. Verificación del candidato extraído en test-results/zip-check-bda81cc5d8bd: CRC y2179entradas byte a byte correctos; npm ci39instalados/40auditados/0vulnerabilidades notificadas; npm run build correcto, TypeScript estricto. Los224archivos compilados coinciden byte a byte con dist,96.485.963bytes. Smoke Chrome bajo /revision-menu/: menú público e instrucciones sin parámetros QA, luego selección/partida/pausa/reanudación con observación de solo lectura.352respuestas locales, errores[], movimiento591,97px, pausa5,1s con delta de reloj0, música reanudada y retorno al menú. Informes y capturas en evidence/package.

La huella ejecutable del candidato probado es0e4e9a12ba52965afcc5eba1f2ae7ea67500fc94e20afe2c085a4992f1d8423e. El ZIP final añade estos informes, conservando idénticos código, pruebas, scripts, recursos y build; la extracción final y esa igualdad se comprueban al cierre. SHA del ZIP y CRC en docs/testing/PACKAGE_04_2A_1_CorreccionesMenu.json (fuera del propio ZIP para evitar referencia circular). No se afirma haber repetido npm ci en la segunda extracción documental; se verifica la misma huella que se instaló, compiló y jugó. Sin commits, push, despliegues, partida nueva ni avance de fase.
