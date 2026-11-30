# Fase 4.2-A · propuesta previa del inicio

**Documento histórico de la propuesta.** El usuario autorizó posteriormente la dirección V3 y pidió implementarla sin otra aprobación conceptual. El encargo vigente y la validación funcional se encuentran en implementation/. Las limitaciones y la puerta de aprobación descritas abajo corresponden a la entrega anterior.

Estado: **dirección visual pendiente de aprobación del usuario**. El encargo vigente completo está en BRIEF_USUARIO.md. La propuesta se produjo con ImageGen integrado a partir de las dos referencias originales de Hormigón. No es una captura del videojuego ni un fondo ya integrado.

Los prompts de las tres llamadas están guardados en [PROMPTS.json](PROMPTS.json). La última llamada editó la composición V2 usando las dos referencias originales para corregir únicamente la identidad y las antenas del personaje.

Abrir `composicion-maestra-v3-propuesta.png`. Es la versión que se somete a revisión. V1 se descartó en la revisión de proporción por mantener al protagonista demasiado grande; V2 redujo su tamaño, pero conectaba incorrectamente las antenas. V3 conserva dos antenas independientes con extremos libres y la silueta original como referencia. Ninguna versión tiene aprobación artística implícita.

## Composición propuesta

Título expresivo dorado en el cielo superior izquierdo, subtítulo crema de menor jerarquía y contornos azules. La entrada futura será breve y el logotipo quedará estable. El botón Jugar domina el tercio inferior izquierdo; Cómo jugar y Elegir obra mantienen sus funciones actuales. Sonido ocupa una esquina independiente. Son diseños ilustrados en una lámina de revisión, todavía sin interacción.

Hormigón ocupa aproximadamente el 26 % del alto total, incluyendo antenas, sobre la orilla próxima. La estimación manual es de unos 245 px sobre una imagen de 941 px, con margen de algunos píxeles; no se presenta como detección automática. Su mano invita al botón situado a su derecha. Su altura aparente es cercana a la de los trabajadores, con mayor presencia por estar en primer plano. Los pies y la sombra se apoyan en el mismo terreno.

El puente se propone como una estructura completa de vigas y tablero de hormigón, apoyos y estribos de una misma tipología, barandas continuas y accesos que llegan físicamente a ambas orillas. El cauce pasa debajo, con vegetación ribereña, rocas, espuma localizada y reflejos correspondientes. Los caminos continúan sobre suelo seco. No se usa una textura rectangular de agua sobre el paisaje.

La zona derecha concentra una excavadora completa de orugas, un camión completo más distante y dos trabajadores completos revisando planos. Se propone mantener un único diseño por vehículo, con cabina, chasis, hidráulicos, articulaciones y cucharón coherentes. La excavadora y los humanos se muestran a la misma altura de suelo en su plano; el camión aparece más pequeño por su profundidad. No se han separado brazos, ruedas o extremidades para programar animaciones.

La paleta y la luz son comunes: cielo luminoso, Andes de menor contraste, verdes cálidos próximos y agua turquesa. La sombra llega desde la luz superior izquierda. Los elementos próximos reciben contornos más definidos que la cordillera. La coherencia y el atractivo artístico requieren la evaluación personal del usuario; estas descripciones no constituyen una aprobación.

## Diseños completos para revisión

La maestra contiene la propuesta íntegra de cada entidad: Hormigón, excavadora, camión, los dos trabajadores, puente, río, paisaje, título y botones. En este punto no se generan recortes de producción ni hojas de decenas de poses. Los recursos posteriores deberán referirse a esta composición únicamente si se aprueba; no se reutilizará la lámina como atlas ni se simularán animaciones desplazando imágenes rígidas.

Las marcas institucionales de los mockups no son fuentes oficiales autorizadas según docs/GDD.md. No se inventó un logotipo MOP ni un sello institucional. Debe incorporarse la marca oficial desde su archivo autorizado, conservando su proporción, antes de una aprobación final del menú.

## Referencia mecánica

Se consultó la página oficial del [Caterpillar 320](https://www.cat.com/en_US/products/new/equipment/excavators/medium-excavators/126532.html) y la [ficha técnica del fabricante AEXQ2196](https://s7d2.scene7.com/is/content/Caterpillar/CM20171012-02035-30531), con vistas y rangos de trabajo. Se usa como referencia de configuración hidráulica y relaciones mecánicas; no se copiaron sus fotografías ni marcas al proyecto. La máquina ilustrada es genérica y sin marca. Antes de animarla se revisará cada pose completa, incluido contacto del cucharón y continuidad de los cilindros.

## Límites encontrados

La salida real de las tres llamadas fue **1672×941**, incluso solicitando 3840×2160. Esta interfaz no expone un control de tamaño nativo; no se reescaló el archivo ni se lo presenta como un original Full HD o 4K. La imagen sirve para aprobar la composición, pero **todavía no cumple el mínimo de resolución del máster de producción (1920×1080)**. Ese requisito sigue pendiente antes de producir recursos definitivos.

No hay una herramienta de composición musical entre las herramientas habilitadas. Por eso no se generaron pistas de baja calidad mediante código. MUSICA_PROPUESTAS.md contiene tres briefs originales y prompts para producción profesional; no son audios y no se realizó una escucha comparativa ni una selección de pista.

## Límite de esta entrega

El apartado 27 exige: «La composición deberá ser aprobada visualmente por el usuario». El apartado 32 ordena: «Producir primero la composición maestra y detenerse para obtener aprobación del usuario».

Por ese motivo esta entrega se detiene en la propuesta visual y los briefs. No se han creado animaciones, reemplazado recursos del menú, alterado la partida ni generado el ZIP final de implementación. Las funciones existentes y la estabilización 4.1 se conservan. El ZIP RCC.Mopzania_Fase_04_2A_Inicio.zip corresponde al cierre posterior a aprobación, producción e integración, no a esta lámina previa.

Verificación: los archivos de src/ y public/ contrastados con ESTADO_PROTEGIDO.json permanecen iguales; Menu.ts, GameScene.ts, WorldPauseSystem, controlador de Hormigón, manifiesto de animaciones y lockfile también coinciden con BASELINE.json. `python scripts/verify-originals.py` verificó los 35 originales byte por byte. No se ejecutó una regresión del juego para atribuirle pruebas nuevas a una propuesta no implementada. No hay commits, push o despliegue.
