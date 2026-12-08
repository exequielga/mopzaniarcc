# 05-F-r4 — Recompensas de combo

Parche incremental compatible con 05-F-r2 instalado, con o sin 05-F-r3. No toca las canciones, las grabaciones ambientales, la física, los umbrales ni los puntos. La muestra normal `correct.wav` permanece intacta. Se derivan dos recompensas del mismo acierto licenciado de Kenney (CC0 1.0), mediante edición y transposición ascendente; no se descargan nuevos archivos ni se genera sonido con osciladores. El combo usa dos ataques ascendentes; el súper combo, tres. En una captura que completa una categoría y activa un combo se evita el sello adicional. Si un nuevo recurso no está cargado, se usa el acierto normal o silencio; nunca el jingle anterior ni el error.

## Instalación (PowerShell, raíz del proyecto)

```powershell
node scripts/install-05f-combos.mjs --check-code
node scripts/install-05f-combos.mjs
npm run audio:verify:combos
npm run typecheck
npm run test:unit
npm run build
npm run dev
```

El instalador exige FFmpeg y el `correct.wav` registrado en `public/assets/audio/phase05f-r2/installed.json`. Valida SHA-256, conserva el archivo fuente y escribe los dos nuevos WAV y sus créditos en `public/assets/audio/phase05f-combos`. No utiliza red. No ejecutar los instaladores r2/r3 de nuevo salvo necesidad independiente; la comprobación de compilación conserva los verificadores previos. Si r3 sigue incompleto, se debe resolver esa instalación por separado.

## Aceptación

Escuchar captura normal, distractor, combo y súper combo en las cuatro obras; verificar que el sello no suene simultáneamente al combo de categoría, que el volumen de efectos y pausa funcionen y que no se alteren puntos ni medallas. Verificar recursos nuevos en el repositorio antes de publicar. No se afirma aprobación artística sin escucha del audio real del usuario.
