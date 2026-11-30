# Validación de la partida · Fase 4.2-B

Fecha: 29 de noviembre de 2026, America/Santiago. Versión 0.4.2-b.0. Implementación acumulativa en el repositorio activo. **Disponible para revisión personal; no equivale a aprobación artística o institucional.**

## Abrir el juego

Servidor de desarrollo: **http://127.0.0.1:5173/**. Desde la portada, pulsar **Elegir obra → Un puente para Chile**. Jugar también inicia una obra y puede alternar las cuatro disponibles. No se requieren parámetros QA. Activar el sonido con su botón si se desea escucharlo. Flechas/A-D o ratón para moverse; P/Escape para pausar. La pausa ofrece pantalla completa y volúmenes separados. Mantener abierta la consola del servidor.

En Windows, doble clic en **INICIAR_JUEGO.bat**. Conserva su implementación: comprueba Node ≥22.12 y versiones de dependencias, instala con npm install si faltan, espera la respuesta de Vite y abre el navegador. Reconoce un servidor del juego ya activo y denuncia puertos ocupados por otra aplicación. No finaliza el servidor durante el uso. La primera instalación requiere acceso a npm; el videojuego y todos sus recursos funcionan localmente. No abrir dist/index.html con file://: servir dist con npm run preview.

## Alcance y estado funcional observado

Solo se reconstruyó la presentación de MISSION_BRIDGE. Portada 4.2-A, referencias originales y motores de puntuación, colisión, pausa y construcción conservados mediante SHA-256 y prueba automatizada. Sin nuevas misiones, mecánicas, commits, push, despliegue ni fase 5.

| Área | Implementación | Evidencia efectivamente ejecutada |
|---|---|---|
| Portada, Jugar, selección e instrucciones | Flujo acumulativo conservado | Chrome, producción bajo /mopzania/, regresión y grabación completa desde la portada |
| Escenario puente | Fondo independiente, Andes, río con dos orillas, accesos vacíos, terreno continuo | Capturas reales 1920×1080 y vídeo world; no se utiliza la portada ni el máster como fondo |
| Hormigón | 122 dibujos completos nuevos con canasto integrado; carrera independiente a cada lado; escala 1 constante | Hojas de contacto, límites de los 122 dibujos, vídeos idle/run/catch, captura real y desplazamiento durante recepción |
| Recolección | 12 dibujos/400 ms, anticipación, colisión barrida existente, hundimiento visual 155 ms y ocultación por el borde | Contactos reales, puntuación única, revisión de 24 fotogramas de vídeo separados 40 ms y detalle del canasto |
| Impacto y recuperación | Secuencias completas independientes, sin reutilizar la antigua recolección | Hojas de contacto y vídeo catch con distractores; no se observa el empuje pélvico repetitivo anterior en la secuencia revisada |
| Objetos y poderes | Nuevos requisitos, cuatro distractores y cinco representaciones de bonificación/poder existentes | Carga local, capturas de poder, recogidas reales y regresión de sus reglas y suspensión |
| Maquinaria y profesionales | Excavadora completa de 12 dibujos, camión completo de 4 dibujos aceptados; revisión de planos, conversación y caminante | Vídeo world y pausa; se rechazaron perspectivas y halos defectuosos antes de integrar |
| Agua | Cauce ilustrado y cuatro brillos animados localizados dentro del río | Escenario real y vídeo; sin franja rectangular sobre terreno seco |
| HUD y cuenta regresiva | Puntos, reloj, cuatro requisitos y pausa; combo/poder/evento temporales; 3–2–1–¡VAMOS! ilustrado | Layout real a 1920×1080, 1280×720 y 844×390; HUD permanente <10% de altura y controles táctiles ocultos en escritorio |
| Colisiones, puntuación, combos y requisitos | Autoridad técnica conservada, nuevos puntos de contacto por pose | Unitarias, E2E, tres rondas finales sin inyección de puntuación/objetos/reloj |
| Ronda e inscripción simulada | 60 segundos activos, validación, inscripción, adjudicación independiente | Vídeo full-round y dos rondas adicionales llegan a resultados; construcción solo tras la adjudicación simulada |
| Construcción, celebración y resultados | Flujo histórico conservado; vista del puente alineada con los accesos | Capturas de las siete etapas, vídeo completo, celebración, resultados y regresión de reinicio |
| Pausa, reanudación y accesibilidad | Suspensión de escena completa y audio; movimiento reducido conserva ambiente quieto | Comparación exacta tras 5,1/5,2 s reales, también poderes/construcción; entrada/salida real de pantalla completa; reinicio limpio |
| Audio | Nano Hoedown 150 BPM y efectos Kenney; control voluntario y volúmenes | Captura del master WebAudio, seis vídeos con Opus real decodificado; habilitación de música durante pausa y reproducción tras reanudar |
| Otras obras | Camino, agua potable rural y aeropuerto conservan su presentación anterior | Regresión con rondas completas y navegación. No se afirma reconstrucción artística de estas obras |

Los vídeos de evidencia usan parámetros de semilla y diagnóstico **de solo lectura** para registrar estados. El control se realiza mediante teclado/ratón reales. Las pruebas de reinicio con reloj virtual se identifican en su código; las tres rondas de balance y los seis vídeos usan tiempo real.

## Comandos y resultados

- **npm ci**: instalación limpia inicial, 39 paquetes instalados, 40 auditados, 0 vulnerabilidades notificadas por esa ejecución. Node 22.17.0; Phaser 3.90.0; TypeScript 5.9.3 estricto; Vite 7.3.8.
- **npm run typecheck** y **npm run build**: correctos. Build ejecuta también typecheck y poda copias PNG innecesarias únicamente en dist. Advertencia de tamaño del chunk Phaser (~1,21 MB sin comprimir); no es un error de compilación.
- **npm run dev**: servidor local activo en 127.0.0.1:5173. Se utilizó realmente para jugar, auditar y grabar.
- **npm test**: **49/49 pruebas unitarias, cinco archivos**, repetidas después de calibrar las aberturas. Incluye conservación SHA, secuencias, límites y alcanzabilidad de carriles para 200 semillas.
- **npm run test:e2e -- --reporter=json** y reejecuciones focalizadas mediante **npx playwright test …**: **50 casos distintos con último resultado aprobado, cero pendientes**, según evidence/REGRESSION_COVERAGE.json. La primera regresión tuvo 44/49 aprobadas; no se presenta como una ejecución única de 50/50. Se guardan todos los intentos JSON y las correcciones descritas abajo. Los tres casos específicos actuales están en tests/bridge42b.spec.ts; los 47 anteriores se conservaron y actualizaron donde cambió el contrato de presentación.
- **python scripts/verify-originals.py**: **35 recursos originales idénticos byte a byte**.
- **node scripts/start-game.mjs --check**: Node y dependencias correctos. Repetido en la extracción limpia; --no-browser reconoció el servidor ya activo. El arranque en frío se verificó en la fase de estabilización anterior, según su informe. La rama de instalación automática está implementada, pero no se forzó retirando módulos en esta fase; el doble clic manual del BAT no se repitió.
- **node scripts/record-bridge42b.mjs**: seis grabaciones continuas reales, errores de navegador vacíos; partida completa finalizada y audio medido.
- **node scripts/sync-bridge42b-video.mjs**: sincronización mediante los píxeles reales del aviso ¡VAMOS! en cada vídeo original. Copia de flujos, sin cortes, cambio de velocidad ni audio recreado. Precisión aproximada de un fotograma más latencia del observador; no se afirma sincronía de hardware a nivel de muestra.
- **node scripts/review-bridge42b-video.mjs**: Chrome decodificó vídeo VP8 y audio Opus en los seis archivos; muestras reales en evidence/decoded y VIDEO_VALIDATION.json.
- **node scripts/audit-bridge42b.mjs --rounds=2 --seed-base=43**: dos rondas reales adicionales finalizadas, sin errores; complementan la semilla 42 del vídeo completo.

SOURCE_FREEZE.json identifica el código y los recursos exactos usados al grabar. BALANCE_FINAL.json confirma **cero diferencias** en ese árbol después de las pruebas finales. La extracción limpia del candidato, instalación, build reproducido y navegación se documentan en la sección de paquete al final de este informe.

## Balance y rendimiento medidos

| Semilla | Requisitos completos | Duración activa | Puntos | FPS mediana / percentil 10 |
| 42 | 36.73 s | 60 s | 6850 | 60.33 / 59.78 |
| 43 | 42.18 s | 60 s | 6450 | 60.17 / 59.68 |
| 44 | 40.18 s | 60 s | 7250 | 60.26 / 60.06 |

Media de finalización de requisitos **39,70 s**, rango **36,73–42,18 s**. Después continúa la puntuación y los eventos existentes hasta los 60 s; no se detiene artificialmente la generación. Hay al menos cuatro oportunidades por categoría en las 200 semillas examinadas. Es un recolector automático experto: **no demuestra el promedio de niños ni sustituye un piloto supervisado**.

FPS medidos por Phaser durante automatización/registro, después de los primeros cinco segundos. Las medianas finales rondan 60 FPS en este equipo; no garantizan 60 constantes en otros dispositivos. Las primeras mediciones concurrentes fueron inferiores y se conservan en evidence/geometry-before. La estimación QA de texturas sin comprimir ronda 365 MiB: es una estimación de datos gráficos, no medición física de VRAM. Carga selectiva por misión. Veinte ciclos de entrada/salida mantienen caché/objetos/oyentes estables tras la única textura compartida creada al visitar otra obra; no se extrapola a una prueba de horas.

## Seis vídeos reales con audio

Se conservan el vídeo continuo original y el master de audio contemporáneo por separado, además del WebM final. No hay imágenes conceptuales sustituyendo gameplay, montaje para ocultar defectos ni cambio de velocidad. Cada archivo incluye el ingreso normal al juego; por eso dura más que la demostración solicitada.

| Vídeo | Archivo reproducible | Duración total | Demostración |
| 01 | [idle-with-audio.webm](evidence/idle-with-audio.webm) | 21.48 s | Reposo ininterrumpido de más de 10 s |
| 02 | [run-with-audio.webm](evidence/run-with-audio.webm) | 18.85 s | Carrera a ambos lados, frenado y cambios de dirección |
| 03 | [catch-with-audio.webm](evidence/catch-with-audio.webm) | 33.00 s | Capturas, canasto, distractores, impacto y poderes |
| 04 | [world-with-audio.webm](evidence/world-with-audio.webm) | 21.52 s | Escenario vivo: maquinaria, profesionales y agua |
| 05 | [full-round-with-audio.webm](evidence/full-round-with-audio.webm) | 87.44 s | 60 s activos, revisión, inscripción, adjudicación, construcción, celebración y resultados |
| 06 | [pause-with-audio.webm](evidence/pause-with-audio.webm) | 24.00 s | Pausa de más de 5 s y reanudación |

El master medido tiene picos de 0,16–0,36 en escala normalizada y muestras RMS no nulas en los seis vídeos; no se detectó clipping en esas muestras. Esto verifica presencia y margen de audio, no una aprobación subjetiva de mezcla/música. VIDEO_SYNC.json documenta los ajustes de marcas de tiempo; VIDEO_VALIDATION.json registra la decodificación efectiva.

Capturas reales: [portada](evidence/menu-final.png), [selección](evidence/selection-final.png), [partida](evidence/full-round-gameplay.png), [poder](evidence/full-round-power.png), [pausa](evidence/pause-final.png), [construcción](evidence/full-round-construction-6.png), [celebración](evidence/full-round-victory.png), [resultados](evidence/full-round-results.png). Etapas intermedias construction-0 a construction-6 en la misma carpeta. [Detalle de recepción](evidence/decoded/catch-entry-detail.jpg) es un mosaico de recortes de fotogramas reales, con sus índices, no un vídeo ni una ilustración de referencia.

## Fallos encontrados y corregidos

1. HUD con solapamientos y pies recortados en poses iniciales: distribución compacta y registro de entidades completas. Filas de reacción de altura desigual se extrajeron por transparencia medida. Sin deformar anatomía.
2. Saludo inicial bloqueando la prioridad corporal y anticipación persistente durante impactos: compatibilidad de entrada no repetitiva y cancelación/reinicio de recepción por evento físico.
3. Música habilitada durante pausa que no arrancaba al volver: sincronización de estado al reanudar; reproducción efectiva comprobada en Chrome.
4. Imágenes de la pausa con rutas CSS duplicadas al compilar bajo subruta: resolución relativa al documento; cero 404 en las comprobaciones posteriores.
5. Aperturas estimadas sobre manos/borde delantero en algunas poses: calibración visual de las 122 bocas, selección de banda y exclusión de manos, revisión de ocho mosaicos. Los 190 dibujos y sus WebP conservaron sus píxeles/SHA; se corrigieron metadatos geométricos. Máscara técnica de boca elíptica, sin ensamblar arte.
6. Preferencia de movimiento reducido no detenía algunos ciclos ambientales nuevos: sprites ambientales suspendidos y caminante oculto, manteniendo la ronda jugable; caso real adicional aprobado.
7. Requisitos reunidos demasiado pronto en las primeras tres mediciones: ajuste del reparto exclusivo del puente, sin cambiar puntuación/objetivos/duración. Datos anteriores conservados para comparación.
8. Desfase inicial aproximado de audio/vídeo en la evidencia: alineación por aviso real ¡VAMOS!, sin modificar los flujos originales.

Los fallos restantes de la primera regresión correspondían a expectativas que ya no describían la presentación: un oyente de puntero prescindible en el puente, decodificación de assets/audio antes del reloj virtual, una textura compartida creada una sola vez al visitar otras misiones y lectura del resultado anterior antes del siguiente frame de reinicio. Se corrigieron las comprobaciones y se reejecutaron, manteniendo invariantes de objetos, tiempo y puntuación. Los JSON originales no se borraron.

## Límites y revisión pendiente

- La calidad profesional, fidelidad institucional, diversión y ausencia de ambigüedad corporal requieren **tu revisión del juego y los vídeos**. No se declaran aprobadas por el mero código. Las referencias originales de Hormigón prevalecen sobre los recursos generados provisionales.
- Los 122 dibujos nuevos cubren las familias corporales del puente. Varias acciones institucionales posteriores a la ronda usan reposo/celebración por compatibilidad; **no se reconstruyeron las 29 acciones históricas** del inspector. La celebración nueva tiene 16 dibujos.
- Construcción final, paneles posteriores y sus iconos conservan el arte anterior. El resultado muestra algunos iconos históricos distintos de los del nuevo HUD. La presentación final es una mejora futura pendiente, expresamente fuera de la reconstrucción actual de la secuencia de construcción.
- El camión utiliza cuatro dibujos de ruedas/conductor en perspectiva consistente; no se considera una animación mecánica extensa. La caminante vuelve mediante reflejo horizontal del personaje completo; no tiene una secuencia dedicada de giro. Los profesionales de planos y conversación reutilizan poses completas de la portada. Señalización independiente pendiente.
- El río es una ilustración con brillos animados localizados; no es una simulación fluida. El paisaje tiene profundidad compositiva, sin paralaje extensivo. La continuidad perceptiva de cada ciclo de maquinaria debe revisarse personalmente.
- Los objetos tienen ilustraciones completas y respuesta de destellos/caída. No todos tienen un ciclo propio de orientación. La ficha que viaja hacia el contador es un feedback de interfaz separado del objeto que se hunde; puede verse brevemente junto a él.
- Fondo nativo 1672×941 ampliado a 1920×1080; se declara en SOURCE_IMAGES.json. Se conserva cada PNG fuente, incluidas variantes rechazadas; no se publicitan como mayor resolución nativa.
- Música de biblioteca autorizada, no composición original. Nano Hoedown de Kevin MacLeod, CC BY 4.0; efectos Kenney CC0. Créditos completos en la pausa, audio/CREDITS.json y evidence/CREDITS.txt. El navegador exige un gesto voluntario para activar audio.
- Probado en Chrome de Windows y tamaños de escritorio/paisaje. No se certifican aquí Safari, iOS, Android físico, todos los dispositivos táctiles, mandos ni rendimiento móvil. No se realizó piloto con menores.

No se observaron errores de ejecución sin resolver en las rondas finales y en los casos reejecutados. Permanecen las limitaciones visuales y de cobertura anteriores; no se ocultan como funcionalidades terminadas.

## Archivos y trazabilidad

- Nuevos: src/bridge42b (jugador, mundo, HUD, poderes, recepción, reparto, CSS y manifiesto); public/assets/bridge42b (atlas completos, objetos, fondo, interfaz y audio); art-source/bridge42b (23 PNG originales y música original).
- Integración comparada con el estado inicial: src/components/MissionPresentation.ts, src/entities/FallingItem.ts, src/gameplay/SpawnSystem.ts, src/scenes/GameScene.ts, src/scenes/MissionLoader.ts, src/systems/AudioSystem.ts, src/systems/EffectsSystem.ts, src/world/MissionWorldFactory.ts. Los cambios de comportamiento se seleccionan para MISSION_BRIDGE; las otras obras conservan los valores predeterminados.
- Inventarios: public/data/asset-manifest.json, docs/assets/ASSET_MANIFEST.json. Versión: package.json y package-lock.json. Dependencias fijadas conservadas.
- Pruebas: tests/unit/bridge42b.test.ts, tests/bridge42b.spec.ts y ajustes de expectativas/arranque en pruebas históricas. Scripts de preparación, medición, grabación, sincronización, revisión y comprobación del paquete incluidos en scripts.
- Documentación: README.md, docs/ASSETS.md y esta carpeta. Prompts completos en IMAGEGEN_PROMPTS_FINAL.json, procedencia/SHA en SOURCE_IMAGES.json, guía previa PROPORCIONES.md, detalles TECNICA.md. BASELINE.json y MODIFICADOS_BASELINE.json permiten comparar los archivos preexistentes sin sobrescribir ciegamente los aprobados.
- INICIAR_JUEGO.bat y scripts/start-game.mjs conservados. dist contiene la versión compilada funcional. Los ZIP anteriores se mantienen intactos.

## Paquete acumulativo

**RCC.Mopzania_Fase_04_2B_Partida.zip**, acumulativo y compilado. Contiene código, recursos y fuentes, atlas, referencias, pruebas, evidencias, documentación, iniciador y dist; excluye node_modules, .git, secretos, ZIP anteriores y temporales. Las fuentes históricas idénticas se deduplican con SOURCE_ALIASES.json. Tamaño aproximado 1,29 GB por fuentes originales y evidencia acumulada; el build es 91.833.435 bytes.

Validación del candidato extraído en test-results/zip-check-5f6c4a22a848:

- CRC correcto y comparación byte a byte de las 2014 entradas del candidato.
- npm ci: 39 instalados, 40 auditados, 0 vulnerabilidades notificadas, salida 0.
- npm run build: TypeScript estricto y Vite correctos, salida 0. **215 archivos de dist reproducidos idénticos** a la distribución entregada.
- node scripts/start-game.mjs --check y --no-browser: correctos en la copia extraída; detectó el juego ya activo sin duplicar el servidor.
- node scripts/smoke-package42b.mjs --root=test-results/zip-check-5f6c4a22a848/dist: Chrome sirviendo bajo /revision/. 194 respuestas locales, errores [], desplazamiento real 572,83 px, pausa de 5,1 s con delta de reloj 0, música efectiva al reanudar. Capturas y JSON en evidence/package.

La huella de código, recursos, scripts, pruebas, build y configuración del candidato probado es **7cd93b311f9387e6aeda9c73466f2a9751d8a124afa1f81d97072a9349c73a77**. El ZIP definitivo incorpora este informe y las evidencias de esa comprobación; solo cambia documentación. Su CRC, extracción byte a byte y misma huella ejecutable se comprueban al finalizar. El SHA-256 del ZIP final se publica fuera del propio archivo en docs/testing/PACKAGE_04_2B_Partida.json, evitando una referencia circular. El resultado de esa comparación final queda en evidence/package-extraction-final.json junto al ZIP entregado.

Servidor de desarrollo conservado en 5173 y portada pública abierta para revisión. La fase se detiene para aprobación personal del usuario; no se avanza a fase 5.
