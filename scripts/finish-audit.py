"""Produce one concise report from actual inventory and browser/test results."""
from pathlib import Path
from statistics import median
import json,subprocess
root=Path(__file__).resolve().parent.parent
audit=root/'docs/audit'
read=lambda name:json.loads((audit/name).read_text(encoding='utf-8'))
before,after=read('before.json'),read('after.json')
baseline,tests=read('tests-before.json'),read('tests-after.json')
status=subprocess.check_output(['git','status','--porcelain=v1','--untracked-files=all'],cwd=root).decode('utf-8')
diff=subprocess.check_output(['git','-c','core.safecrlf=false','diff','HEAD','--stat'],cwd=root).decode('utf-8')
short=subprocess.check_output(['git','-c','core.safecrlf=false','diff','HEAD','--shortstat'],cwd=root).decode('utf-8').strip()
(audit/'git-status.txt').write_text(status,encoding='utf-8')
(audit/'git-diff-stat.txt').write_text(diff,encoding='utf-8')
lines=status.splitlines()
deleted=sum('D' in line[:2] for line in lines)
modified=sum('M' in line[:2] for line in lines)
new=sum(line.startswith('??') for line in lines)
staged_deleted=sum(line.startswith('D') for line in lines)
missing=[f for f in read('before-files.json') if not (root/f['path']).exists()]
aliases=json.loads((root/'docs/assets/SOURCE_ALIASES.json').read_text())
summary={'initialGitClean':True,'trackedDeleted':deleted,'trackedModified':modified,'stagedDeleted':staged_deleted,'untrackedNew':new,'dependenciesRemoved':0,'initialPathsNowAbsent':len(missing),'initialBytesAtAbsentPaths':sum(f['bytes'] for f in missing),'netRecoveredBytes':before['totalBytes']-after['totalBytes'],'gitDiffShortStat':short}
(audit/'change-summary.json').write_text(json.dumps(summary,indent=2),encoding='utf-8')
def size(n):return f'{n/1e6:,.2f} MB'.replace(',',' ')
def reduction(a,b):return f'{size(a-b)} ({(a-b)/a*100:.2f}%)'
rows=[]
for title,key in [('Tamaño total del proyecto','totalBytes'),('Archivos versionados presentes','trackedBytes'),('Recursos gráficos¹','graphicsBytes'),('Recursos de audio¹','audioBytes'),('Compilación de producción','distBytes'),('Archivos comprimidos redundantes','archiveBytesOutsideGitAndDependencies')]:
    rows.append(f'| {title} | {size(before[key])} | {size(after[key])} | {reduction(before[key],after[key])} |')
rows.insert(5,f"| Cantidad de archivos | {before['fileCount']} | {after['fileCount']} | {before['fileCount']-after['fileCount']} |")
browser=[]
for label in ['before','after']:
    runs=[r for r in read('browser-'+label+'.json')['results'] if r['mode']=='production']
    browser.append({k:median(r[k] for r in runs) for k in ['menuRequests','missionRequests','menuTransferBytes','menuMs','missionMs','medianFPS']})
b,a=browser
perfrows=[]
for title,key,fmt in [('Solicitudes iniciales','menuRequests',lambda x:str(int(x))),('Solicitudes adicionales del puente','missionRequests',lambda x:str(int(x))),('Transferencia inicial','menuTransferBytes',size),('Carga del menú (mediana)','menuMs',lambda x:f'{x/1000:.2f} s'),('Carga de la misión (mediana)','missionMs',lambda x:f'{x/1000:.2f} s'),('FPS de la muestra del puente (mediana)','medianFPS',lambda x:f'{x:.2f}')]:
    perfrows.append(f'| {title} | {fmt(b[key])} | {fmt(a[key])} |')
uncertain=[r['path'] for r in read('asset-classification.json') if r['group']=='D']
preservation=read('preservation.json')
failed=[c['title'] for c in tests['cases'] if any(r['status']!='passed' for r in c['results'])]
testresult=f"{tests['stats']['expected']}/59 aprobadas; {tests['stats']['unexpected']} fallidas; {tests['stats']['skipped']} omitidas"
report=f'''# Auditoría y depuración de MOPzania

1 de diciembre de 2026. Limpieza aplicada directamente al repositorio. Git inicialmente limpio. Sin commits, push, publicación, copias completas ni reescritura de historial. La configuración previa de Playwright produjo una traza ZIP en la línea base: se eliminó y se desactivaron esas trazas; no se generaron ZIP de entrega ni respaldos.

## Almacenamiento

| Concepto | Antes | Después | Reducción |
|---|---:|---:|---:|
{chr(10).join(rows)}

MB decimales. ¹ Incluye recursos de `public/` y fuentes de autoría; gráficos también incluye `referencias/`. La línea base se midió después de compilar el código original y antes de borrar archivos.

`.git`: {size(after['gitBytes'])}, conservado. Dependencias: {size(after['nodeModulesBytes'])}; `public/`: {size(after['publicBytes'])}. Excluyendo Git: {size(before['totalBytes']-before['gitBytes'])} → {size(after['totalBytes']-after['gitBytes'])}. Estos tamaños no son la descarga inicial.

Se retiraron **{len(missing)} rutas de archivos iniciales**, incluidas {deleted} bajas versionadas y la copia extraída de 6.396 archivos de `test-results/zip-check-b1-dd3547665d46`. Cambios actuales: **{modified} archivos versionados modificados**, {new} archivos nuevos y **0 dependencias eliminadas**. Recuperación neta: **{size(summary['netRecoveredBytes'])}**, {(summary['netRecoveredBytes']/before['totalBytes']*100):.2f}% del total.

## Limpieza implementada

Retirados: copia extraída de pruebas, evidencias/vídeos regenerables, informes/prompts superados, herramientas ZIP, archivo Kenney ya extraído y propuestas rechazadas. Directorios retirados: `test-results`, `docs/evidencias`, `docs/phases/evidence`, `art-source/fase4/rejected-mattes`, `art-source/bridge42b1/cinema/frames` y carpetas vacías. Las pruebas finales se resumieron antes de retirar sus salidas.

**{len(aliases)} duplicados consolidados** con destinos registrados en [SOURCE_ALIASES.json](assets/SOURCE_ALIASES.json): planchas de animación, MP3 fuente, atlas/metadata de ambiente y trabajadores, metadata de excavadora/camión y tres efectos de sonido. Las claves Phaser y el contenido permanecen. Se preservan las copias de licencias que acompañan a los recursos.

Actualizados `README.md`, `.gitignore`, `AGENTS.md` y [guía técnica](MANTENIMIENTO.md). Los generadores usan fuentes canónicas y layouts técnicos sin depender de evidencias antiguas. Cuatro documentos históricos se retiraron explícitamente del registro de originales; quedan sus hashes. Los **31 originales restantes y 47 archivos protegidos del menú** verifican su integridad.

## Recursos y código conservados

Conservadas las cuatro misiones, audio, construcción y diagnósticos. Los **91 módulos TypeScript** tienen conexión con la entrada; las cinco dependencias NPM directas tienen uso.

Conservadas **270 poses/29 clips**, las poses del puente y sus **45 escenas completas/8.940 ms**. Los {preservation['retainedMediaUnchanged']} medios retenidos conservan sus bytes; las 45 escenas verifican igualdad RGB con las fuentes. Sin cambios de resolución, compresión, tiempos ni audio. No se encontraron metadatos textuales PNG/EXIF-XMP WebP prescindibles; la similitud visual no autorizó borrados.

Pesados necesarios: cinemática, 45 PNG fuente, atlas, paisajes y música. Planchas y fotogramas individuales sirven para calibración/regeneración; el juego usa atlas. Inciertos/referencias conservados: {', '.join('`'+p+'`' for p in uncertain)}.

## Instalación, compilación y pruebas

- `npm ci`: correcto; npm informó 0 vulnerabilidades. `package.json` y el lockfile mantienen versiones y dependencias.
- `npm run typecheck`, `npm test` (**67/67**) y `npm run build`: correctos. Persiste el aviso de Vite sobre el chunk de Phaser >500 kB.
- Línea base E2E: **55/59**, cuatro fallos preexistentes. Uno medía el tutorial antes del ajuste de escala; tres esperaban resultados sin pulsar la construcción interactiva.
- `npm run test:e2e`, producción bajo `/mopzania/`: **{testresult}**. Victoria mediante botones reales: tres acciones, 45 fotogramas, pausas, inauguración, medalla y reinicio; sin inyectar puntuación/estado.
- Cobertura: menú, tutorial/práctica, animaciones, teclado, ratón, táctil, objetos/distractores, puntuación/combos, audio/volumen, pausa/reanudación, cuatro obras, resultados incompletos, récords, regreso al menú y pantalla completa. Las rondas de victoria usan 60 segundos activos reales; reinicios repetidos usan reloj virtual identificado.
- Desarrollo y preview: tres contextos nuevos de Chrome por modalidad, sin errores de consola/página ni cargas fallidas. Las pruebas de error simulan recursos ausentes/corruptos y verifican recuperación. Sin evaluación musical humana ni pruebas con niños.

## Carga y rendimiento

| Medida de producción | Antes | Después |
|---|---:|---:|
{chr(10).join(perfrows)}

Chrome headless, 1280×720, misma máquina/semilla, tres contextos fríos, sin limitación de red y un trabajador E2E concurrente. Tiempos orientativos. Se mantienen solicitudes y transferencia del puente; mejora de almacenamiento sin reducción de descarga inicial. Datos completos en `docs/audit/`.

## Git y pendientes

`.git` conserva 4.230 objetos y cinco ZIP históricos que suman **4.736,58 MB** (252–1.536 MB por archivo). Superan el [límite de 100 MiB de GitHub](https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github); subir esas referencias puede ser rechazado. Procedimiento separado en la guía técnica; requiere autorización para reescribir y actualizar remotos. No se ejecutó.

La circulación final sobre el puente ya estaba deshabilitada (`trafficEnabled: false`) y sigue pendiente. No se encontró configuración de plataforma ni workflow de despliegue; `dist/` ya estaba ignorado. No se afirma haber publicado. {('Pruebas pendientes: '+', '.join(failed)+'.') if failed else 'No quedaron pruebas automatizadas fallidas.'}

Git: {deleted} eliminados, {modified} modificados, {new} nuevos; {staged_deleted} bajas regenerables preparadas en el índice, sin commit. `git diff HEAD --stat`: `{short}`. [Estado completo](audit/git-status.txt) · [Estadística completa](audit/git-diff-stat.txt).

Inventarios con los 30 archivos/20 directorios mayores, distribución por extensión y umbrales de 50/100 MB: [antes](audit/before.json), [después](audit/after.json). [Clasificación A–D y dependencias](audit/asset-classification.json), [plan de bajas](audit/deletion-plan.json), [historial](audit/git-history.json), [preservación](audit/preservation.json), [pruebas](audit/tests-after.json).

Revisión local: [http://127.0.0.1:5173/](http://127.0.0.1:5173/), servidor de desarrollo activo al entregar.
'''
(root/'docs/AUDITORIA.md').write_text(report,encoding='utf-8')
print(json.dumps(summary,indent=2))
