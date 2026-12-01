"""Verify and extract one immutable release inside the workspace test directory."""
from pathlib import Path,PurePosixPath
import zipfile,hashlib,json,sys

workspace=Path('.').resolve()
archive=(workspace/(sys.argv[1] if len(sys.argv)>1 else 'RCC.Mopzania_Fase_04_2B_1_Reconstruccion.zip')).resolve()
if archive.parent!=workspace:raise SystemExit('Archive must be in the active workspace')
with archive.open('rb') as stream:
 digest=hashlib.sha256()
 for chunk in iter(lambda:stream.read(4*1024*1024),b''):digest.update(chunk)
 sha=digest.hexdigest()
target=(workspace/'test-results'/('zip-check-b1-'+sha[:12])).resolve()
if not target.is_relative_to(workspace/'test-results'):raise SystemExit('Unsafe extraction target')
records=[];executable=[]
with zipfile.ZipFile(archive) as z:
 bad=z.testzip()
 if bad:raise SystemExit('CRC failure: '+bad)
 for entry in z.infolist():
  path=PurePosixPath(entry.filename)
  if path.is_absolute() or '..' in path.parts or '\\' in entry.filename or ':' in entry.filename:raise SystemExit('Unsafe ZIP path')
  if any(p in ['node_modules','.git','.aws','.codex','.agents','__pycache__'] for p in path.parts) or path.name.startswith('.env'):raise SystemExit('Forbidden ZIP content')
  if entry.is_dir():continue
  dest=(target/entry.filename).resolve()
  if not dest.is_relative_to(target):raise SystemExit('Outside extraction target')
  data=z.read(entry.filename);digest=hashlib.sha256(data).hexdigest()
  if dest.exists():
   if hashlib.sha256(dest.read_bytes()).hexdigest()!=digest:raise SystemExit('Existing extraction differs; refusing overwrite')
  else:
   dest.parent.mkdir(parents=True,exist_ok=True);dest.write_bytes(data)
  if hashlib.sha256(dest.read_bytes()).hexdigest()!=digest:raise SystemExit('Extraction mismatch')
  records.append([entry.filename,digest])
  if path.parts[0] in ['src','public','scripts','dist'] or entry.filename in ['package.json','package-lock.json','.nvmrc','index.html','tsconfig.json','vite.config.ts','vitest.config.ts','playwright.config.ts','INICIAR_JUEGO.bat']:
   executable.append([entry.filename,digest])
required=['dist/index.html','INICIAR_JUEGO.bat','src/bridge42b/CinemaBridgeWorld.ts','src/bridge42b/WholeSceneCinema.ts','src/bridge42b/cinema.generated.json','public/assets/bridge42b1/cinema/manifest.json','public/data/object-catalog.json','docs/reconstruction/bridge-4-2b-1/VALIDACION.md','docs/reconstruction/bridge-4-2b-1/CORRECCION_VICTORIA.md']
names={r[0] for r in records}
for p in required:
 if p not in names:raise SystemExit('Missing '+p)
meta=json.loads((target/'package.json').read_text(encoding='utf-8'))
if meta['version']!='0.4.2-b.1':raise SystemExit('Wrong project version')
cinema=json.loads((target/'public/assets/bridge42b1/cinema/manifest.json').read_text(encoding='utf-8'))
if len(cinema['frames'])!=45 or not cinema['frames'][-1]['complete']:raise SystemExit('Missing complete cinematic sequence')
for frame in cinema['frames']:
 for folder in ['public','dist']:
  path=target/folder/frame['path']
  if not path.is_file() or hashlib.sha256(path.read_bytes()).hexdigest()!=frame['sha256']:raise SystemExit('Missing or corrupt packaged frame: '+str(path))
def tree_hash(items):return hashlib.sha256(''.join(p+'\0'+h+'\n' for p,h in sorted(items)).encode()).hexdigest()
report={'archive':archive.name,'sha256':sha,'bytes':archive.stat().st_size,'files':len(records),'crc':'all entries passed','allExtractedBytesVerified':True,'target':str(target),'executableFiles':len(executable),'executableTreeSHA256':tree_hash(executable),'allFilesTreeSHA256':tree_hash(records),'version':meta['version'],'cinemaFrames':len(cinema['frames']),'packagedCinemaHashes':'45 public and 45 compiled frames matched','status':'Construction-on-win restored; E/new F and personal approval pending'}
out=workspace/'test-results'/('bridge42b1-package-'+sha[:12]+'.json');out.write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report,indent=2))
