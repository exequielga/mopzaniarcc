# 05-F-r6 — Corrección del selector y mezcla constante

Base: 05-E `8dc283cc227c092b98aace1a6a4326938be2ddeb` más parches locales 05-F-r2, r3, r4 y r5. No contiene audio nuevo ni reinstala recursos. Copiar estos archivos sobre el proyecto con r5 instalado. Se conservan créditos, música de victoria, sonidos semánticos y combos. No ejecutar de nuevo los instaladores anteriores salvo necesidad de recuperar recursos faltantes. Se conserva el identificador de r5 para no invalidar su verificador.

- Botón original `play.webp` completo, `object-fit:contain`, caja independiente con proporción 813:261, sin recorte ni estiramiento. Tarjetas azul marino y oro, título y récord centrados, mismo estilo de portada. Correcciones de contraste y espacio. En horizontal de hasta 340 px de alto, dos columnas con tarjetas de 112 px y desplazamiento interno. Vertical: dos columnas desplazables. No modifica portada ni datos de progreso.
- `SharedMixer`: música = preferencia; efectos de interfaz y recompensas = preferencia × 0,75, común a todas las escenas para margen de mezcla; ambiente y maquinaria conservan un balance fijo por grabación, independiente de pantalla. Sin cambios automáticos de ganancia al iniciar, terminar cuenta regresiva, comenzar construcción, ganar o pasar a resultados. Los cambios de tema se hacen sin fundido de volumen; la victoria conserva su pista al mostrar resultados. `play({volume})` utiliza el valor efectivo desde la llamada de reproducción, evitando volver a la configuración inicial. Pausar/ocultar o desactivar una categoría conserva los niveles y detiene o pausa el audio según corresponda. Las preferencias existentes no se reescriben al entrar a una escena. El selector reproduce la misma pista Carefree precargada por r5 (reinicia la pista al entrar, sin modificar su nivel).
- No se remezclaron los archivos originales, por lo que la dinámica natural y sonoridad percibida de distintas grabaciones pueden variar. No se modifican las condiciones de victoria, animaciones, licencias, rutas semánticas ni archivos de audio. No se añade ninguna dependencia.

## Validar localmente

```
npm run audio:verify
npm run audio:verify:world
npm run audio:verify:combos
npm run audio:verify:victory
npm run typecheck
npm run test:unit
npm run build
npx playwright test tests/selector-mixer-r6.spec.ts
npm run dev
```

Comprobaciones efectuadas fuera del repositorio completo: TypeScript estricto del modelo de mezcla, sintaxis de archivos editados, 83 aserciones de ejecución con sustituto del sistema de audio (41 llamadas de reproducción), geometría DOM de tarjetas en ocho resoluciones en Chromium con fixture ilustrativo (no capturas de juego real). Verificadores r3/r4/r5 ejecutados con archivos de prueba de las fases previas. Verificador r2 y compilación integral pendientes: el fixture de las fases anteriores no tiene todos los archivos del repositorio y no permite validar el proyecto entero. Las pruebas Playwright incluidas deben ejecutarse en el repositorio real; no se ha escuchado el resultado con las grabaciones instaladas por el usuario.
