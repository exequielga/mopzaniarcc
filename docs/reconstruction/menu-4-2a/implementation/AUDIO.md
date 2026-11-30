# Audio del menú implementado

## Música integrada

**Monkeys Spinning Monkeys**, Kevin MacLeod (incompetech.com), ISRC USUAN1400011, tempo publicado 144 BPM. Pista instrumental de biblioteca, independiente de melodías de videojuegos. No es una composición encargada exclusivamente para Hormigón. La ficha del compositor la describe como apta para bucle, alegre y ligera, con flautas y cuerdas pizzicato; su instrumentación difiere de la sugerencia inicial de marimba/metales. Se integra como alternativa real para evaluación del usuario, sin afirmar aprobación artística.

Procedencia primaria: [ficha del compositor](https://incompetech.com/music/royalty-free/index.html?isrc=USUAN1400011), [ficha indexada del mismo dominio](https://web.incompetech.com/music/royalty-free/index.html?Search=Search&isrc=USUAN1400011), [MP3 original](https://incompetech.com/music/royalty-free/mp3-royaltyfree/Monkeys%20Spinning%20Monkeys.mp3).

Licencia declarada por el autor: **Creative Commons Attribution 4.0**, [condiciones](https://creativecommons.org/licenses/by/4.0/). Mantener autor, procedencia, vínculo de licencia e indicación de cambios. El MP3 se conserva sin modificaciones; solo se reduce el volumen de reproducción. Su fuente en art-source/menu42a/ y su copia de ejecución son idénticas byte por byte. SHA-256: `a5bb345c23849ad0786aa0bc5157a9f2d4039660fe00282e55754d475f36dc14`.

El crédito accesible mediante **CRÉDITOS DE AUDIO** en el propio menú identifica título, autor, sitio y licencia, con enlaces voluntarios a procedencia y condiciones. El juego no necesita consultar servicios externos para reproducir los archivos; esos sitios solo se abren si el usuario decide consultar el crédito.

## Efectos

Cinco efectos de **Interface Sounds 1.0**, Kenney, CC0 1.0. [Página del autor y declaración de licencia](https://kenney.nl/assets/interface-sounds). La descarga directa devolvió HTTP 403; se obtuvo la [copia publicada en OpenGameArt](https://opengameart.org/content/interface-sounds) desde su [paquete](https://opengameart.org/sites/default/files/kenney_interfaceSounds.zip). El paquete contiene License.txt con autor y CC0, guardado como public/assets/menu42a/audio/Kenney-License.txt. Los OGG se copian sin editar.

| Acción | Archivo original del paquete |
| --- | --- |
| Hover y foco | click_001.ogg |
| Confirmación | confirmation_002.ogg |
| Entrada del título | bong_001.ogg |
| Inicio de partida | confirmation_004.ogg |
| Activación del sonido | switch_002.ogg |

Agua, motor y excavación reutilizan water.wav, engine.wav y dig.wav del proyecto. Son efectos sintetizados originales de fases anteriores, no grabaciones de campo ni foley profesional nuevo. Se reproducen con volumen bajo: agua en bucle y maquinaria vinculada al ciclo de trabajo. Estos efectos ambientales son provisionales y su calidad debe escucharse durante la revisión. No se modificaron los efectos utilizados por la partida.

## Reproducción y sustitución de pista

El sonido comienza apagado en una sesión nueva y respeta la preferencia local. Phaser desbloquea WebAudio mediante un gesto válido. El menú tiene su propio propietario de música, ambiente y efectos; lo destruye al salir. La música antigua menu.wav se conserva como fuente histórica, pero ya no se carga ni se reproduce en el menú. El audio de la partida permanece intacto.

La configuración editable es **public/assets/menu42a/audio.json**. Para probar otra pista autorizada:

1. Copiar el archivo OGG o MP3 dentro de public/assets/menu42a/audio/.
2. Cambiar music.path a una ruta local, por ejemplo assets/menu42a/audio/pista-definitiva.ogg; actualizar título, autor, licencia, procedencia, enlace y atribución.
3. Recargar el juego y activar SONIDO. No hace falta cambiar TypeScript. En una distribución compilada, editar dist/assets/menu42a/audio.json y colocar el archivo bajo dist/assets/menu42a/audio/.
4. Para dejar la música pendiente, establecer music a null; los efectos siguen disponibles. Una pista ausente tampoco impide abrir el menú.

Solo se aceptan rutas relativas assets/ con extensiones OGG, MP3 o WAV. No se habilitan CDN ni APIs de música.

## Evidencia sonora y límites de escucha

La grabación final captura la salida real de WebAudio mediante MediaRecorder; contiene música, efectos, pausas y cambios de escena efectivamente producidos por el navegador. Se combina con el vídeo continuo mediante copia de streams, sin reconstruir notas ni añadir audio conceptual. Los originales completos de vídeo y audio se conservan junto al resultado. Se alinea el primer fotograma visible de SONIDO activado con el evento de reproducción y se omite el audio que excede el intervalo visual. No se corta ni acelera el vídeo. AUDIO_SYNC.json registra la calibración. Son capturas independientes, sin código de tiempo de hardware: la sincronía sigue siendo aproximada y puede haber deriva.

Las mediciones de señal, el estado de reproducción y la decodificación verifican audio real. No equivalen a una escucha humana de altavoces ni a una aprobación musical. Esa evaluación corresponde al usuario dentro del videojuego.
