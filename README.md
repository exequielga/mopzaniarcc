# Hormigón: Registro en Acción

Videojuego web educativo MOPzania con cuatro misiones: puente, carretera, agua potable rural y aeropuerto. Conserva tutorial con práctica, teclado/ratón/táctil, pausa, sonido configurable, construcción interactiva, victoria, medallas y récords locales. La misión del puente reproduce 45 escenas completas; no construye con piezas superpuestas. La circulación de vehículos sobre el puente sigue pendiente en la implementación actual.

## Abrir y jugar

En Windows: doble clic en **INICIAR_JUEGO.bat**. También:

```sh
npm ci
npm run dev
```

Abrir http://127.0.0.1:5173/. Node >=22.12; referencia en .nvmrc. Mover con flechas, A/D, ratón, arrastre o controles táctiles. P/Escape pausa y reanuda. La primera partida ofrece un tutorial opcional con práctica. Música y efectos se activan mediante interacción y tienen controles independientes.

## Compilar y comprobar

```sh
npm run typecheck
npm test
npm run build
npm run test:e2e
npm run preview
```

Playwright requiere Google Chrome y una compilación actual; monta producción en http://127.0.0.1:4173/mopzania/. Preview usa el mismo puerto: detenerlo antes de E2E. No abrir index.html mediante file://. Vite usa rutas relativas. No se encontró configuración de despliegue automático; dist/ se regenera y permanece ignorado por Git.

La ronda dura 60 segundos activos. Una victoria pasa por revisión, inscripción simulada, adjudicación, construcción e inauguración. Los tres pasos interactivos del puente permiten pulsar sus botones o esperar el avance automático. Un resultado incompleto conserva el terreno sin construir. La inscripción del juego no garantiza un contrato real.

## Mantenimiento y recursos

[Guía técnica, autoría, licencias y publicación](docs/MANTENIMIENTO.md). [Auditoría y resultados de limpieza](docs/AUDITORIA.md). [Normas del repositorio](AGENTS.md).

Phaser 3.90.0, TypeScript estricto y Vite, con versiones bloqueadas en package-lock.json. Todo el contenido del juego es local, sin CDN, backend ni analítica. Diagnósticos optativos: ?dev=assets, ?dev=animations, ?dev=visual; ?qa=1&audit=1 expone estado de solo lectura con progreso separado del jugador.

Las fuentes y referencias necesarias se conservan con sus licencias y hashes. Música: Monkeys Spinning Monkeys y Nano Hoedown de Kevin MacLeod, CC BY 4.0; efectos Kenney CC0; fuentes OFL. Atribuciones completas accesibles en los créditos del menú. El arte generado conserva su estado de revisión artística e institucional pendiente.

No generar ZIP, copias del proyecto ni respaldos acumulativos. Las evidencias y reportes de pruebas son regenerables y quedan ignorados. El historial de Git se conserva intacto; contiene entregables históricos pesados que requieren una tarea separada antes de intentar migrarlo a un remoto que los rechace.
