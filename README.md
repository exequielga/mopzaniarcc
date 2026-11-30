# Hormigón: Registro en Acción

Juego arcade educativo MOPzania. Versión 0.4.2-b.0: reconstrucción artística y audiovisual de la partida «Un puente para Chile», con paisaje independiente, Hormigón y canasto integrados en poses completas, objetos nuevos, maquinaria, profesionales, HUD compacto y música de150BPM. Incluye la corrección4.2-A.1 del menú: protagonista de aproximadamente400px visibles y camión sobre una trayectoria vial con oclusión. La partida4.2-B, las otras obras y los sistemas de puntuación, colisión y pausa permanecen conservados. La aprobación artística definitiva corresponde al usuario sobre el juego ejecutado. No avanza a la fase5.

## Abrir y jugar

En Windows, hacer doble clic en **INICIAR_JUEGO.bat**. Comprueba Node 22.12 o superior, instala módulos faltantes, inicia Vite y abre **http://127.0.0.1:5173/**. Mantener abierta la consola mientras se juega. Si ese juego ya está activo, abre su URL sin iniciar otro servidor. Si el puerto pertenece a otra aplicación, muestra el problema y no la cierra.

También se puede ejecutar:

```sh
npm ci
npm run dev
```

Jugar inicia una obra sin tutorial obligatorio; Elegir obra permite seleccionar puente, camino, agua potable rural o aeropuerto y dificultad opcional. Mover con flechas, A/D, ratón, arrastre o botones táctiles. P/Escape o el botón pausan; Seguir jugando o P/Escape reanudan. Sonido voluntario, volúmenes separados y movimiento reducido.

Cada ronda dura 60 segundos activos y exige 3 de cada categoría. Requisito 100 puntos por combo; estrella 300; distractor−50 con mínimo 0. Combos 3/6/10/15. Los poderes existentes se capturan con el mismo canasto. Un expediente completo pasa por revisión, inscripción simulada y adjudicación independiente antes de construir; la inscripción no garantiza adjudicación. Un expediente incompleto muestra los faltantes y no construye.

## Compilar y verificar

```sh
npm run typecheck
npm run test
npm run build
npm run test:e2e
python scripts/verify-originals.py
```

Node 22.17.0 en .nvmrc, Phaser 3.90.0, TypeScript 5.9.3 estricto y Vite 7.3.8. Google Chrome instalado para Playwright. Compilar antes de E2E; el servidor de pruebas monta dist en http://127.0.0.1:4173/mopzania/. Las grabaciones llevan tiempo real; los reinicios con reloj virtual se identifican aparte. Ver [validación del menú](docs/reconstruction/menu-4-2a/implementation/VALIDACION.md) y los informes históricos de [estabilización](docs/reconstruction/TEST_RESULTS.md), [causas](docs/reconstruction/ROOT_CAUSE_ANALYSIS.md), [animación de partida](docs/reconstruction/ANIMATION_AUDIT.md) y [pausa](docs/reconstruction/PAUSE_VALIDATION.md).

Para servir dist: npm run preview. No abrir index.html mediante file://. Rutas relativas, archivos locales, sin CDN, backend, analítica, cuentas ni datos personales en el juego. Récord anónimo local; las herramientas QA usan progreso separado. La instalación inicial necesita npm. Fuentes locales con licencias OFL. Música del menú: Monkeys Spinning Monkeys; música del puente: Nano Hoedown150BPM, ambas Kevin MacLeod, CC BY4.0. Efectos nuevos de Kenney, CC0. Créditos consultables en el menú y en la pausa del puente. Los sonidos y músicas posteriores a la ronda conservan el flujo anterior.

## Base técnica y recursos

Resolución1920×1080 FIT/CENTER_BOTH, un único motor de juego y cuatro obras. Pool28, colisión barrida en la abertura del canasto, estados institucionales y resultado congelado. El puente usa122 dibujos corporales nuevos en fotogramas384×384, pivote inferior y escala constante1. Las otras obras y el inspector histórico mantienen270 poses/29 clips de640×640 y escala.88. WorldPauseSystem suspende la escena, sus sonidos y Web Animations del mundo. La nueva recepción visual no modifica la puntuación ni la autoridad de colisión.

Las fuentes y referencias originales se conservan. Menú y partida tienen fondos limpios diferentes y entidades independientes; no se carga el máster como una captura con controles invisibles. El encargo vigente está en [BRIEF_USUARIO.md](docs/reconstruction/bridge-4-2b/BRIEF_USUARIO.md). Ver [implementación técnica](docs/reconstruction/bridge-4-2b/TECNICA.md) y [validación](docs/reconstruction/bridge-4-2b/VALIDACION.md). Las instrucciones anteriores se conservan como historial de alcance.

Herramientas internas optativas: ?dev=assets, ?dev=animations, ?dev=visual, ?seed=42 y ?qa=1. El diagnóstico ?qa=1&audit=1 devuelve copias de estado de solo lectura. No se muestran herramientas de diagnóstico como sustituto del juego público.

El paquete de esta fase es RCC.Mopzania_Fase_04_2B_Partida.zip: código acumulativo, recursos y fuentes, documentación, seis vídeos reales con audio, pruebas, iniciador y distribución compilada. Excluye dependencias, secretos y temporales; fuentes históricas idénticas se conservan una sola vez con SOURCE_ALIASES.json. Los ZIP anteriores se conservan. No se hicieron commits, push ni despliegues.

## Corrección de menú4.2-A.1

[Informe y evidencia actual](docs/reconstruction/menu-4-2a-1/VALIDACION.md). Paquete acumulativo: RCC.Mopzania_Fase_04_2A_1_CorreccionesMenu.zip. No modifica la partida. Diagnóstico vial optativo: ?menu-road=1; URL normal sin líneas.
