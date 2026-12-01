# Hormigón: Registro en Acción

Juego arcade educativo MOPzania. Revisión 4.2-B.1: **construcción del puente restaurada al ganar**, con 45 escenas completas, celebración y resultados. Catálogo único de objetos, tutorial con práctica, protagonista ampliado, pausa azul/dorada y tres trabajadores con equipo de seguridad. La circulación final y la nueva dirección musical siguen pendientes; la fase completa no se declara aprobada. La portada corregida 4.2-A.1 y las otras tres misiones se conservan. Sin fase 5.

## Abrir y jugar

En Windows, hacer doble clic en **INICIAR_JUEGO.bat**. Comprueba Node 22.12 o superior, instala módulos faltantes, inicia Vite y abre **http://127.0.0.1:5173/**. Mantener abierta la consola mientras se juega. Si ese juego ya está activo, abre su URL sin iniciar otro servidor. Si el puerto pertenece a otra aplicación, muestra el problema y no la cierra.

También se puede ejecutar:

```sh
npm ci
npm run dev
```

El primer Jugar abre un tutorial opcional de tres pasos con práctica real; puedes omitirlo. En las siguientes partidas se entra directamente. Elegir obra permite seleccionar puente, camino, agua potable rural o aeropuerto y dificultad opcional. Mover con flechas, A/D, ratón, arrastre o botones táctiles. P/Escape o el botón pausan; Seguir jugando o P/Escape reanudan. Sonido voluntario, música y efectos independientes, movimiento reducido.

Cada ronda dura 60 segundos activos y exige 3 de cada categoría. Requisito 100 puntos por combo; estrella 300; distractor−50 con mínimo 0. Combos 3/6/10/15. Los poderes existentes se capturan con el mismo canasto. Un expediente completo pasa por revisión, inscripción simulada y adjudicación independiente; la inscripción no garantiza un contrato real. Después se muestra la construcción completa del puente y su celebración. Un expediente incompleto muestra los faltantes y conserva el terreno sin construir.

Estado y limitaciones: [informe de corrección de victoria](docs/reconstruction/bridge-4-2b-1/CORRECCION_VICTORIA.md), [validación 4.2-B.1](docs/reconstruction/bridge-4-2b-1/VALIDACION.md). Las evidencias son capturas y grabaciones reales del navegador; las fuentes de arte se identifican por separado.

## Compilar y verificar

```sh
npm run typecheck
npm run test
npm run build
npm run test:e2e
python scripts/verify-originals.py
```

Node 22.17.0 en .nvmrc, Phaser 3.90.0, TypeScript 5.9.3 estricto y Vite 7.3.8. Google Chrome instalado para Playwright. Compilar antes de E2E; el servidor de pruebas monta dist en http://127.0.0.1:4173/mopzania/. Las grabaciones llevan tiempo real; los reinicios con reloj virtual se identifican aparte. Ver [validación del menú](docs/reconstruction/menu-4-2a/implementation/VALIDACION.md) y los informes históricos de [estabilización](docs/reconstruction/TEST_RESULTS.md), [causas](docs/reconstruction/ROOT_CAUSE_ANALYSIS.md), [animación de partida](docs/reconstruction/ANIMATION_AUDIT.md) y [pausa](docs/reconstruction/PAUSE_VALIDATION.md).

Para servir dist: npm run preview. No abrir index.html mediante file://. Rutas relativas, archivos locales, sin CDN, backend, analítica, cuentas ni datos personales en el juego. Récord anónimo local; las herramientas QA usan progreso separado. La instalación inicial necesita npm. Fuentes locales con licencias OFL. Música del menú: Monkeys Spinning Monkeys; música del puente: Nano Hoedown150BPM, ambas Kevin MacLeod, CC BY4.0. Efectos de Kenney, CC0. Créditos centralizados en el menú; sin créditos en la pausa ni el tutorial. La nueva dirección musical del bloque F sigue pendiente.

## Base técnica y recursos

Resolución1920×1080 FIT/CENTER_BOTH, un único motor de juego y cuatro obras. Pool28, colisión barrida en la abertura del canasto, estados institucionales y resultado congelado. El puente usa122 dibujos corporales en fotogramas384×384, pivote inferior y escala constante1,25; canasto, sombra, límites y hitbox se ajustan conjuntamente. Las otras obras y el inspector histórico mantienen270 poses/29 clips de640×640 y escala.88. WorldPauseSystem suspende la escena, sus sonidos y Web Animations del mundo. La recepción visual no modifica la puntuación ni la autoridad de colisión.

Las fuentes y referencias originales se conservan. Menú y partida tienen fondos limpios diferentes y entidades independientes; no se carga el máster como una captura con controles invisibles. El encargo vigente está en [BRIEF_USUARIO.md](docs/reconstruction/bridge-4-2b-1/BRIEF_USUARIO.md). Los informes anteriores se conservan como historial; no describen el estado actual de la cinemática.

Herramientas internas optativas: ?dev=assets, ?dev=animations, ?dev=visual, ?seed=42 y ?qa=1. El diagnóstico ?qa=1&audit=1 devuelve copias de estado de solo lectura. No se muestran herramientas de diagnóstico como sustituto del juego público.

El paquete de esta revisión es RCC.Mopzania_Fase_04_2B_1_Reconstruccion.zip: código acumulativo, recursos, fuentes, evidencias reales, pruebas, iniciador y distribución compilada. La entrega es parcial: no contiene una grabación de construcción o de circulación que no existen en esta versión. Excluye dependencias, secretos y temporales; fuentes históricas idénticas se conservan una sola vez con SOURCE_ALIASES.json. Los ZIP anteriores se conservan. No se hicieron commits, push ni despliegues.

## Corrección de menú4.2-A.1

[Informe y evidencia actual](docs/reconstruction/menu-4-2a-1/VALIDACION.md). Paquete acumulativo: RCC.Mopzania_Fase_04_2A_1_CorreccionesMenu.zip. No modifica la partida. Diagnóstico vial optativo: ?menu-road=1; URL normal sin líneas.
