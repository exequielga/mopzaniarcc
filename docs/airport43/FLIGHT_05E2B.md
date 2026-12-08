# 05-E.2-b — Primer vuelo cinematográfico

Base revisada: `exequielga/mopzaniarcc`, `master`, commit `8f6664acc87afe086a7454464fc309654df0ae87`.

- 104 vistas originales rasterizadas de una única geometría tridimensional, con librea azul, blanca y naranja basada en la referencia artística del proyecto. No son recortes sucesivamente reescalados de un dibujo; se proyectan fuselaje, alas, cola, motores, ruedas y ventanas en cada vista. El modelo es original de este parche, no un recurso de terceros. La proyección de distancia se incorpora a cada dibujo; el sprite mantiene su escala de registro `.83` y rotación cero.
- 7 estados existentes y 9.916 s nominales. 20 vistas de aceleración, 8 de rotación sobre tren principal y 8 de separación inicial. Se retrae el tren durante el ascenso; los rotores y ruedas cambian de fase. La última vista sale por el borde izquierdo.
- Cuatro atlas WebP sin pérdida de 2048×2048, con rectángulos ajustados a los dibujos. Cada SHA-256 corresponde a los píxeles RGBA decodificados del atlas. La calibración vigente es `public/assets/airport43/flight.json`. Los archivos anteriores `aircraft-0.*`, `FLIGHT_SOURCES.json` y `FLIGHT_CALIBRATION.json` se conservan como histórico de la versión anterior, pero ya no se referencian desde el vuelo nuevo.
- Se mantiene `WholePoseActor`, `CinemaClock`, `AirportWorld`, `AudioSystem` y `WorldAudioPolicy`. Los eventos `accelerating` y `departed` siguen reproduciendo y deteniendo la grabación de avión existente; no se modifica el mezclador ni la música. La victoria sigue condicionada al último fotograma realmente presentado y la salida de pantalla.
- La sombra permanece separada de la aeronave y su opacidad se reduce con la altura. No se introduce ninguna dependencia de ejecución ni solicitud de red.
- Arte candidato: requiere aprobación visual en ejecución. No se ha comprobado una partida Phaser completa ni escuchado el audio dentro de la partida en este entorno.

## Aceptación en el equipo de desarrollo

1. Ejecutar `npm run typecheck`, `npm run test:unit` y `npm run build`.
2. Abrir `npm run dev`; completar misión Aeropuerto. Revisar transición de las 45 escenas de construcción al rodaje, contactos de ruedas, aceleración, rotación, retracción, alejamiento, sonido y resultado.
3. Durante el vuelo pulsar pausa y reanudar. Comprobar silencio/volumen desde opciones, repetición de misión y regreso al menú.
4. Ejecutar Playwright con la configuración existente (`npm run test:e2e -- tests/airport43.spec.ts`) o el script de revisión local `scripts/check-airport43.mjs` con el servidor correspondiente.
5. Confirmar que Puente, Carretera y Agua Potable conservan comportamiento y diseño; no se cambiaron sus recursos ni lógica.
