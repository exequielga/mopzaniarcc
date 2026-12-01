# Continuación tras observación del usuario

El usuario acaba de indicar: «pero ahora al ganar en la ronda no se construye el puente». Se explicó que se había retirado el montaje por piezas y deshabilitado D por continuidad; el usuario requiere recuperar la recompensa de construcción. Continuar D de verdad, no devolver el sistema por piezas ni entregar de nuevo el estado pendiente como solución a su observación.

## Archivo anterior, ya sellado, NO es la corrección nueva

ZIP parcial existente RCC.Mopzania_Fase_04_2B_1_Reconstruccion.zip: SHA f37744a5bd3f96a89659db0c7ee81acf4835f936d5e121df0ebfc12d0d0442fb,2539 entradas,1921636378 bytes. CRC y todos los bytes extraídos comprobados. Extracción test-results/zip-check-b1-f37744a5bd3f. Árbol ejecutable981 archivos SHA4feecc9a8e219d52ff2c697ff1a6bada7686283ff12d51cec141d4b9ae04fa4d idéntico a candidato c02d3baf597e. Sobre ese candidato se ejecutó npmci limpio39paquetes/67unit/build,249dist bytesidénticos/Chrome384respuestas0errores60s6700puntos pausa5100msdelta0 reinicio+inicio. Todo corresponde a la versión PARCIAL anterior, no al puente reconstruido. No presentarlo como corregido.

Repo actual: A–C funcionales,67unit/57Chrome+1revisiónassetsfinal,5vídeos realesconaudio01/02/03/04/07, docs VALIDACION.md explica versión parcial. Se añadió UnbuiltBridgeView, estado CONSTRUCTION_UNAVAILABLE y resultadossinobra, justo lo que ahora debe reemplazarse por la película real. Ya se prepararon CinemaClock/WholeSceneCinema/CrewStaging pero NO están conectados. Versión0.4.2-b.1, producción dist103196411bytes. Mantener servidor sesión1326, URL5173. Browser IAB abierto en5173. Sin actividad CUA ni takeover. Sin agentes. No commits/push/fase5.

## Nueva producción en curso

Se reutilizan fotogramas INDIVIDUALES nativos1672×941: plan scripts/cinema-native-plan.mjs43escenas. Fuentes en art-source/bridge42b1/cinema.

Revisados visualmente esta continuación:
- native-013-v3.png: éxito, la MISMA grúa plegada de native-014-v2 se desplaza hacia entrada derecha; no inventa cabina de camión. Sustituye13v1/v2 rechazados.
- final-master-v3-worksite.png: NUEVO final físicamente completo, mismos pilares/vigas/accesos; barandas completas se extienden hacia accesos; mantiene grúa/excavadora/camión estacionados, quita pequeño rodillo. Buena escena completa, NO evidencia runtime. Prompts GEN_NATIVE13V3.json/GEN_MASTERV3.json.

Simplificación legítima: dejar máquinas grandes estacionadas durante el final, eliminar plegado/salida que alteraba identidades. Rodillo pequeño retrocede y sale por la carretera real tras completar barandas. No usar final-master-v2 limpio al final porque eliminaría máquinas de golpe. Este máster limpio sigue autoridad geométrica previa; v3 solo conserva faena.

Pendiente inmediato: generar key-06-finishing-v2.png editando final-master-v3-worksite con el rodillo de key-06-finishing original (misma identidad x1130) y última fijación de baranda aún pendiente. Esto mantiene posiciones/extensión de barandas v3 en toda fase6. Después producir native15–19(5),21–25(5),27–30(4),32–36(5),38–41(4),23nuevas escenas. Native1–5(except4usarv2),7–11 ya existen y se han visto; anchor6key01,12key02,20key03v2,26key04v2,31key05v2,37nuevoKey06v2,42nuevoMasterV3. Guardar fuentes/prompts. Considerar2escenas extra de despliegue de grúa entre14y15 para evitar salto de brazo plegado a desplegado; así45frames a unos200ms~9,6s. CinemaClockmin42 guarda orden/dibujo real antes de conceder final.

## Integración prevista

Atomizar cuando estén completas y revisadas las escenas: convertir cada ESCENA COMPLETA aWebP, guardar manifiestoSHA/dimensiones/hold/stage y src/bridge42b/cinema.generated.json. NO generar partes. WholeSceneCinema carga binaryverificaSHA/creaImageBitmapprimero+siguiente+final y dibuja una solaCanvasTexture; complete solo tras todos los frames reales dibujados y holdfinal. No está instanciado todavía.

Cambiar BridgeWorld viewUnbuilt porWholeSceneCinema, quitar fallbacklegacy ya retirado. Mantener actores enteros; esconder excavadora/camión standalone y su sombra al dibujar primera escena completa, pues máquinas de construcción están integradas. StaffA/B se desplaza de1300/1395 a1035/1130 con24posesfullwalkya preparadas + C desdeposiciónactual a950,y816 usandoCrewStaging (módulo compilado pero nointegrado). Iniciar walkenfinishsuccess, antes de revisión4,6s. C máxima5,7s llega antesentrada grúa. Reducido: personal yaubicadoenmetrosfinales desdeinicio para no teletransportar.

GameScene: preparartrabajadoresalfincompleto; pasar phaseElapsed NO build.elapsed(clamp7500) al cine, y no activarVICTORY hasta view.complete. Labels del fotograma real. Quitar las peticiones watch/clap cadaframe. MantenerConstructionSystem byteidéntico. Corregir además desplazamiento de Hormigón a430 enfinish: actualtween240ms conposequieta hace deslizamiento. UsarMovementSystemconobjetivo430 y posesrun/start/stopreales; esperar llegadaantesde revisión; otrosescenarios conservados. Postroundupdateplayerconvel real, shadowdespuésdelmovimiento. No cambiar los60s ni score/colisión.

E trasD: finalV3 tiene grúa enprimerplano que cruza carretera; vehículos completos existentes necesitan trayectoria medida y máscara de oclusión del brazo/baranda (permitida, no piezasanimadas). Tráfico SOLO despuésúltimaimagen físicamentedibujada+held+geometríaverificada. Resultados no deben decirpendinguna vezrealconstrucción. F nueva música diferenciada aúnpendiente; las5grabacionesanteriores no prueban nuevoD. Regrabar05construcciónsin cortes/06puentetráfico/07rondacompletaysusimágenes. Repetirpruebasapropiadasy nuevoZIP, sin alterar menú47hashes/35originales.
