# Fase 01 — reconstrucción artística y arquitectura

## Auditoría y corrección

El usuario rechazó la presentación inicial por su composición editorial beige, menú centrado en una biblioteca y SVG esquemáticos. Se conservaron Phaser 3.90, TypeScript estricto, Vite, rutas relativas, carga con error/reintento y la posibilidad de inspeccionar recursos. La nueva resolución lógica solicitada es 1920×1080.

| Problema observado | Cambio integrado |
| --- | --- |
| Experiencia principal de biblioteca | Menú arcade con título vivo, protagonista y botón ¡JUGAR!; biblioteca solo mediante `?dev=assets` |
| Fondo y montañas geométricos | Cielo, cordillera, bosque, río y terreno ilustrados en texturas independientes |
| Puente esquemático | Componentes de hormigón con material, sombra, pilares, vigas, tablero y barandas; misma perspectiva en todos los estados |
| Objetos SVG básicos | Atlas nuevo de requisitos, distractores y especiales con contorno, volumen y transparencias |
| PNG pequeño ampliado | Restauración HD y nuevas poses generadas desde los originales, sin alterar los archivos de referencia |
| Mundo inmóvil | Corriente de agua, cielo, parallax moderado, vegetación, camión y elementos separados de la grúa |
| Interfaz administrativa | Paleta azul/cielo/naranjo/amarillo, tipografía local arcade, botones con volumen y HUD compacto |

Se produjeron recursos con ImageGen integrado, se copiaron al workspace y se codificaron sin pérdida para su uso real. No se recortó el mockup para construir el juego ni se cargó la lámina conceptual como fondo o atlas. Las referencias originales se mantienen separadas y prevalecen para la identidad de Hormigón.

## Evidencia real

Las capturas de [1920×1080](evidence/phase-01/menu-1920x1080.png), [1366×768](evidence/phase-01/menu-1366x768.png), [1280×720](evidence/phase-01/menu-1280x720.png) y [844×390 horizontal](evidence/phase-01/menu-844x390.png) se generaron con Playwright en Chrome sobre el build de producción servido en subruta. Se inspeccionaron menú, HUD, objetos, transparencias, apoyos de maquinaria y estados del puente; se corrigieron tamaños, apoyos y encajes encontrados.

El [visor de objetos](evidence/phase-01/collectibles.png), las capturas `bridge-stage-0.png` a `bridge-stage-5.png` y la [escena de referencia](evidence/phase-01/mission-hud-1920x1080.png) muestran recursos renderizados realmente en Phaser. La inspección de etapas es estática; la secuencia de construcción efectiva pertenece a Fase 3.

El usuario remitió después una instrucción expresa de Fase 2, que autorizó continuar sobre esta reconstrucción antes de una revisión separada. No se interpreta esa continuación como aprobación artística. Los resultados de integración acumulativa están en [FASE_02.md](FASE_02.md).

## Estado

La nueva presentación está integrada y probada técnicamente. Se entrega como candidato para revisión artística e institucional, no como arte oficial aprobado. El informe [docs/FASE_1.md](../FASE_1.md) y las capturas antiguas se conservan como historial de la primera base, no como descripción del aspecto actual.
