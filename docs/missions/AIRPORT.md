# Aeropuerto — fase4.3

ID MISSION_AIRPORT. Configuración en `src/missions/MissionSystem.ts`. Comparte con el puente los122 fotogramas de Hormigón, catálogo de13 objetos, HUD, controles, tutorial, pausa, reglas, sonidos y almacenamiento. Tres unidades de cada categoría, con60 segundos activos; carretera y agua conservan sus motores de presentación actuales.

`AirportWorld` configura `IllustratedWorksite`, alias del mundo cinematográfico compartido, sin piezas de infraestructura. `assets/airport43/manifest.json` es el único manifiesto de45 escenas opacas de construcción e inauguración. Ocho etapas0–7; película nominal9900ms y tres acciones configuradas en `src/airport43/presentation.ts`. Cada escena debe decodificarse, verificarse porSHA-256 y dibujarse antes de avanzar. Los8000ms del cronograma lógico se mantienen; nunca conceden victoria por sí solos.

Una vez dibujada y sostenida la última escena, comienza el primer vuelo:104 poses completas del A320 ilustrado, ocho atlasRGBA sin pérdida y desplazamiento continuo sobre rutas calibradas. `AircraftFlight` reutiliza `CinemaClock`, exige104 confirmacionesPOST_RENDER y salida física por la derecha. La perspectiva varía mediante escala uniforme; el sprite no gira. La victoria espera película completa, vuelo completo y las tres acciones; una ronda incompleta no construye ni concede la medalla de aeropuerto. Las acciones conservan el avance automático12s y la pausa.

Las pinturas canónicas están en `art-source/airport43/`; prompts y procedencia en `docs/airport43/GEN_*.json` y `FRAME_SOURCES.json`. El avión tiene su modelo Blender, fuentes originales GPL versión2, licencias, receta y calibración en `art-source/aircraft06b/`. Las escenas nativas tienen1670–1672×941–942px y una conversión fija de presentación1920×1080; no se afirma detalle nativo adicional. Los atlas conservan cada píxel visible y su alpha; únicamente se recorta padding transparente, manteniendo registro1024×640.

Los fotogramas y atlas exclusivos se cargan al entrar en esta misión y se liberan al cambiar de obra. Los resultados reutilizan el panel común y muestran la medalla exclusiva. La cámara solo reencuadra el terminal para el panel final; permanece fija durante la construcción y el vuelo.

Música y efectos comunes conservan sus licencias y controles independientes. `WorldAudioPolicy` conserva los cues de operación y sus grabaciones existentes; no se introduce música sintetizada ni se alteran ganancias por la sustitución del avión.

Las evidencias regenerables se guardan, ignoradas porGit, en `docs/evidencias/airport43/`. La aprobación personal del usuario y la aprobación artística/institucional siguen siendo distintas de las comprobaciones automáticas. Consultar el informe de validación de esta fase para resultados realmente ejecutados.
