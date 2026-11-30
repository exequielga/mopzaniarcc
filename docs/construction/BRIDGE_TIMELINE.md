# Cronograma del puente

| Tiempo de montaje | Etapa |
|---|---|
| 0 ms | Preparación del terreno |
| 650 ms | Cimentaciones; descarga y excavación |
| 1700 ms | Pilares y estribos |
| 3000 ms | Vigas con izaje |
| 4300 ms | Tablero |
| 5400 ms | Pavimento, rodillo, barandas y accesos |
| 6700 ms | Señal, banderas y vehículos |
| 7500 ms | Montaje terminado; celebración |

Las piezas se incorporan dentro de cada ventana en instantes escalonados. Ver `BridgeView` y el manifiesto de componentes capturado por las pruebas. La secuencia global nominal desde pulsar Jugar hasta resultados completos es 77,95 s, sin pausas ni permanencia voluntaria. La versión incompleta llega antes a resultados porque no realiza trámites ni montaje.
