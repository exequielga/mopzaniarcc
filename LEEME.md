# MOPzania — actualización UX móvil y navegación

**Base revisada:** `exequielga/mopzaniarcc`, rama `master`, commit `71300848119f36850a94e57d252b1e5290227de8` (versión del package: `0.5.2-a.1`).

## Instalación (parche incremental)

1. Desde la raíz del repositorio, ejecuta `git status` y verifica que tus avances estén guardados. Opcionalmente crea una rama con `git switch -c mejora/ux-movil`.
2. Extrae este ZIP **en la raíz del proyecto existente**, donde se encuentra `package.json`. Acepta reemplazar los cuatro archivos indicados abajo. No elimines las otras carpetas ni los recursos del juego.
3. Ejecuta `npm run typecheck`, `npm run test:unit` y `npm run dev`. Si necesitas reinstalar dependencias, usa `npm ci`.
4. Para pruebas E2E, usa la configuración Playwright del repositorio: `npx playwright test tests/mobile-ux.spec.ts tests/controls51.spec.ts`. Los nuevos casos utilizan Chromium/CDP para los contactos táctiles reales. Si falta el navegador: `npx playwright install chromium`.
5. Ejecuta `npm run build` antes de publicar. No subas el ZIP al repositorio.

## Cambios

| Archivo | Cambio |
|---|---|
| `src/main.ts` | Importa la capa UX al final de las hojas de estilo; centraliza el escalado en el gestor. |
| `src/platform/ResponsiveLayoutManager.ts` | Elimina la reserva de altura para el dock; controla el layout y la orientación exclusivamente durante la partida. |
| `src/input/TouchController.ts` | Flechas vectoriales, captura de contacto y liberación segura; conserva acciones y estado originales. |
| `src/input/controls.css` | Controles de tamaño físico legible en píxeles CSS, respuesta visual de pulsación y zonas seguras. |
| `src/platform/MenuUX.ts` (nuevo) | Agrupa nodos del menú sin clonar botones ni listeners; iconos y rótulos. |
| `src/platform/mobile-ux.css` (nuevo) | Menú principal, tarjetas de obras, dificultad, HUD, pausa, tutorial y resultados compactos. |
| `tests/mobile-ux.spec.ts` (nuevo) | Seis pruebas Playwright para retrato, paisajes, contactos reales y rotación. |

## Decisiones

- El juego mantiene su mundo lógico 1920×1080 y escalado FIT. No se estira ni recorta la ilustración ni se modifica la física. En teléfonos ultraanchos pueden existir bandas laterales. Los botones se superponen en los extremos; en equipos 16:9 pueden cubrir una parte menor de la escena en esas zonas.
- En vertical se puede navegar por el menú, configurar, elegir obras, consultar medallas y practicar. La partida se juega horizontalmente. Si se gira durante una partida, se pausa, se libera la entrada táctil y se conserva el progreso. Una pausa manual previa no se reanuda automáticamente.
- El rediseño usa componentes HTML/CSS e iconos vectoriales; conserva el título ilustrado, los personajes, el paisaje, los recursos sonoros y los botones originales como elementos decorativos ocultos. No introduce dependencias ni modifica lógica de puntaje, misiones o progresión.
- No se han aplicado cambios directamente a GitHub; no se incluyen activos, ZIP acumulativos, node_modules ni dist.

## Verificación y aceptación

**Realizado en este entorno:** lectura de los archivos fuente del commit base mediante GitHub, comprobación de sintaxis TypeScript con el compilador, comprobación estricta de los tres módulos aislados mediante declaraciones mínimas de interfaces y análisis de sintaxis CSS. **No realizado:** compilación integral, pruebas Playwright contra el juego, evaluación visual del arte o pruebas en teléfonos físicos. La descarga directa del repositorio no está disponible en este entorno. No considerar estas pruebas aprobadas hasta ejecutarlas en tu instalación.

Casos mínimos de aceptación en la versión real:
- Retrato: 320×568, 390×844, 430×932. Menú y ajustes sin aviso de rotación; todas las obras y dificultades accesibles mediante scroll.
- Paisaje: 667×375, 844×390, 932×430. Área de canvas con altura igual a `min(alto, ancho × 9/16)` (±3 px). Probar bordes sin deformación ni pérdida de objetos.
- Táctil: mantener/release cada dirección, dos contactos simultáneos, pérdida de captura, cambio de orientación, retorno desde segundo plano y pausa manual.
- Escritorio: 1920×1080 y 1366×768. Navegación por teclado, sonido, pantalla completa y reducción de movimiento.
- Las cuatro obras: completar un ciclo de selección → juego → pausa → construcción → resultados; validar que no se alteraron sprites, colisiones, puntaje ni recompensas.

**Ejemplo geométrico (no medición de dispositivo):** a 844×390, el dock anterior de 84 px dejaba 306 px de alto para el canvas (~544×306). La nueva configuración permite ~693×390, un 27,5% más de tamaño lineal y ~62% más de superficie. La resolución efectiva depende de las barras del navegador y las dimensiones disponibles.
