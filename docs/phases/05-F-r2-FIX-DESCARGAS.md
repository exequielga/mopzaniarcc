# Corrección del instalador 05-F-r2

Aplicar encima del ZIP 05-F-r2 ya extraído, desde la raíz del repositorio. No cambia package.json ni archivos de juego, ni la versión del catálogo instalado.

```powershell
npm run audio:install
npm run audio:verify
npm run typecheck
npm run test:unit
npm run build
```

El error «ZIP inválido» al llegar a `tap` ocurre durante la extracción de Interface Sounds. La URL de descarga puede devolver HTML o un archivo que el lector no reconoce. Esta corrección evita depender de ese ZIP: primero reutiliza OGG existentes en el proyecto si coinciden con el hash del blob, después obtiene cada OGG de la copia independiente CC0 de Kenney (revisión fijada, ruta alternativa main con hash obligatorio, API de blobs), y finalmente intenta el ZIP de origen con verificación de bytes. Los ZIP o audios suministrados expresamente con `--from` siguen disponibles.

Los originales descargados y validados por formato se conservan fuera de Git, en `%LOCALAPPDATA%\MOPzania\audio-originals-r2` (o la ruta de `MOPZANIA_AUDIO_CACHE`), incluso ante un fallo posterior. El instalador previo eliminaba los temporales: puede ser necesario descargar las canciones una vez más. Se conserva la normalización FFmpeg, la atribución y la comprobación de los 33 recursos. No se publica una instalación incompleta.

Si una fuente falla, el error señala archivo y alternativas. Para descarga manual de los paquetes originales: https://kenney.nl/assets/interface-sounds , https://kenney.nl/assets/impact-sounds , https://kenney.nl/assets/music-jingles . Guardar los ZIP con el nombre que indica el instalador, o los OGG sueltos con su nombre original, en una carpeta externa al repositorio. Para OpenGameArt, descargar el archivo indicado en `src/audio/licensed-catalog.json` desde su página. Ejecutar `npm run audio:install -- --from "C:\ruta\audio-original"`. Se pueden combinar archivos locales y descargas. No incluir las fuentes o caché en Git.

Validación: `node --check` y ejecución completa con 33 recursos de prueba offline (incluidos tres paquetes ZIP), FFmpeg y `--verify` aprobadas. Los archivos de prueba no se distribuyen. No se ha comprobado la descarga efectiva desde los proveedores en este entorno sin red de salida. Fuente de la copia independiente y licencias: https://github.com/Mcamento8/open-game-sfx-index/blob/34bbe8b525b5ceff3804915ea745532af11f6055/ATTRIBUTION.md .
