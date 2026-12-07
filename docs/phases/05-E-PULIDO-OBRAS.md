# 05-E-r1 — Pulido de las cuatro obras

Base revisada: `5d6324b016161956bbf88744fd00ac74d03cd1ab` (master, 05-F). Parche incremental, no reemplazo del repositorio.

## Alcance implementado

| Obra | Ajustes |
|---|---|
| Puente | Ondas de agua ancladas con variación suave de opacidad, sombra del camión, ajuste de profundidad de profesionales, etapas Terreno / Pilares / Tablero / Conexión. |
| Carretera | Movimiento ambiental contenido, sombras de maquinaria, profundidad de profesionales, etapas Terreno / Base / Pavimento / Viajes. Se conserva la trayectoria validada del minibús y del vehículo familiar. |
| Agua Potable Rural | Movimiento ambiental contenido, sombras, etapas Terreno / Captación / Red de agua / Comunidad. Se conserva la apertura de llave, ceremonia y animación de familias. |
| Aeropuerto | Nubes del atlas existente con desplazamiento sutil, profundidad de profesionales, etapas Terreno / Bases / Pista y terminal / Primer vuelo. Se conserva el vuelo con sus poses completas y trayectorias. |

El indicador de hitos lee `WholeSceneCinema.visualStage` (último dibujo reconocido), `complete` y `readyForVictory`. No cambia la cinemática, sus hashes, las físicas, los puntos, las reglas de captura, los tres pasos interactivos ni los requisitos de victoria. La interfaz conserva el temporizador de avance automático de 12 s y muestra los segundos restantes. El movimiento reducido detiene las animaciones ambientales y de profesionales controladas por el mundo común; no altera la secuencia de construcción necesaria. Se conserva el arte original. No se incorpora ningún fondo nuevo ni se han redibujado máquinas, personas o fotogramas. Las sombras de contacto y las nubes requieren inspección visual en el juego real.

## Instalación

1. Confirmar `git status` y que el proyecto contiene 05-F; se recomienda comenzar desde el commit base o revisar conflictos si existen cambios posteriores.
2. Descomprimir en la raíz, aceptando reemplazo de los archivos indicados. No incluye `node_modules`, `dist`, otros respaldos o copias acumulativas.
3. `npm run typecheck`
4. `npm run test:unit`
5. `npm run build`
6. `npx playwright test tests/worksite-polish.spec.ts` (cuatro partidas reales; requiere las dependencias y los navegadores del proyecto). Ejecutar también `npx playwright test tests/phase4.spec.ts` como regresión de la fase anterior.
7. Verificar las capturas de `test-results` y probar el sitio en Safari/iPhone y Chrome/Android.
8. `git add -A`, `git commit -m "feat: 05-E pulido visual de las cuatro obras"`, `git push origin master`.

Identificador técnico en `/mopzania-build.json`: `05-E-r1`. Sin código de versión visible en la interfaz.

## Comprobaciones realizadas en el entorno de preparación

- Lectura del último commit y fuentes de las cuatro obras mediante el conector GitHub.
- Comprobación semántica de TypeScript (estricta) del módulo puro `WorksitePolishModel.ts`, con tsc 5.8.3 disponible localmente (el proyecto usa 5.9.3).
- Transpilación sintáctica de diez archivos TypeScript, incluidos los tests.
- Comprobaciones directas con Node del modelo de etapas, transformación de coordenadas, orden de profundidad, corrección reversible de etiquetas y 480 muestras ambientales (120 por obra).
- No se ha ejecutado el typecheck integral, Vite, Vitest, Playwright sobre las partidas reales ni una revisión artística en dispositivos físicos: la red del entorno no permite clonar el repositorio. Las pruebas incluidas son nuevas y quedan por ejecutar en el proyecto.

## Criterios de cierre del bloque

- Verificar posición real de las sombras de vehículos y profesionales, que no floten ni se superpongan de manera incorrecta; validar las nubes del aeropuerto contra el paisaje.
- Cuatro partidas completas con tres acciones de construcción y victoria real, sin saltar etapas ni modificar los puntos.
- Comprobar legibilidad del panel de construcción, ausencia de desplazamiento para botones y mensajes educativos completos a 844×390 y 667×280.
- Verificar que el indicador desaparezca al regresar a menú y que no haya recursos o listeners acumulados.
- Mantener los efectos y música de 05-F, verificar sincronización audiovisual y modo de movimiento reducido.
- Inspección comparativa de las ilustraciones y animaciones originales de las cuatro obras. Si se requieren nuevas ilustraciones o correcciones fotograma a fotograma, tratarlas como una revisión artística posterior; no se consideran realizadas en este ZIP.
