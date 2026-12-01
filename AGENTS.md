# MOPzania · mantenimiento del repositorio

- Mantener las cuatro misiones, reglas, diseño, audio, controles y diagnóstico operativos. El puente usa 45 escenas completas y construcción interactiva; no sustituirlas por piezas superpuestas.
- Antes de retirar recursos, comprobar cargadores Phaser, manifiestos, claves, rutas interpoladas, scripts de autoría, pruebas y referencias indirectas. Conservar lo incierto con su motivo documentado.
- Cada fase debe retirar sus propuestas descartadas y recursos reemplazados comprobados. No acumular respaldos, copias completas, ZIP/RAR/7Z ni entregables anteriores. No crear duplicados como respaldo.
- Conservar una fuente canónica por contenido SHA-256, junto con licencias, atribuciones, calibración y datos de regeneración. No reducir calidad, resolución, fotogramas, tiempos ni fluidez para reducir peso.
- `public/` contiene recursos servidos; `art-source/` contiene fuentes de autoría. `dist/`, dependencias, capturas, vídeos y reportes de pruebas son regenerables y no deben incorporarse a Git.
- Verificar `npm ci`, `npm run typecheck`, `npm test`, `npm run build` y `npm run test:e2e`. Las pruebas sirven producción bajo `/mopzania/`; verificar también desarrollo y preview. Comprobar victoria completa, misión incompleta, todos los fotogramas, interacción de construcción, medallas, audio, pausa y controles.
- Los casos de victoria deben accionar los tres botones de construcción como un jugador. No inyectar puntuación ni estados y no eliminar aserciones para ocultar fallos.
- Generar evidencias solo cuando sean necesarias; mantenerlas ignoradas, retirar salidas redundantes al terminar y conservar resultados compactos verificables.
- Medir por separado árbol de trabajo, archivos versionados presentes, dependencias, distribución publicada e historial Git. El tamaño de `.git` no es descarga del navegador.
- No eliminar `.git`, reescribir historial, hacer commits, push ni despliegues sin autorización expresa. Respetar modificaciones locales existentes.
