# Construcción modular

`BridgeView` conserva un solo diseño estructural y la proporción nativa de cada pieza. Cuatro cimentaciones reciben cuatro pilares. Tres vigas unen apoyos consecutivos, tres tableros descansan sobre ellas, y sobre estos se colocan pavimento y barandas. Los accesos y la señal completan la conexión. No se sustituye el diseño al terminar.

Cada componente registra id, etapa, instante, posición, ancho, pivote y dependencias. La altura de apoyo se deriva de la geometría real del pilar; las vigas, tablero y pavimento comparten planos calculados. Los reflejos siguen las mismas piezas.

`MachinerySystem` articula boom, brazo secundario y pala de excavadora por sus uniones. La grúa ensambla módulos de mástil y pluma con carro, cable, bloque de gancho y eslingas; una carga usa exactamente la textura y escala de su pieza de destino. Camión con ruedas separadas, suspensión y tolva articulada descarga partículas ilustradas. Rodillo con tambor y rueda separados recorre el pavimento. Automóvil y furgón usan ruedas independientes y circulan tras la inauguración.

`ConstructionSystem` recibe un flujo autorizado, dura 7500 ms y no crea callbacks desconectados. La cancelación impide futuras instalaciones. Con movimiento reducido desaparecen vibraciones y polvo; se mantiene la información de montaje.
