"""Extract our release into a bounded test directory, checking every byte and path."""
from pathlib import Path
import hashlib,json,sys,zipfile
root=Path('.').resolve();archive=root/(sys.argv[1]if len(sys.argv)>1 else'RCC.Mopzania_Fase_04_1_Estabilizacion.zip')
digest=hashlib.sha256(archive.read_bytes()).hexdigest();base=(root/'test-results').resolve();dest=(base/('zip-check-'+digest[:12])).resolve()
if not dest.is_relative_to(base)or not base.is_relative_to(root):raise SystemExit('Extraction escaped workspace test directory')
tree=[]
with zipfile.ZipFile(archive)as z:
 if z.testzip():raise SystemExit('CRC error')
 if len(z.namelist())!=len(set(z.namelist())):raise SystemExit('Duplicate archive entries')
 for entry in z.infolist():
  target=(dest/entry.filename).resolve()
  if not target.is_relative_to(dest):raise SystemExit('Unsafe archive path')
  if entry.is_dir():target.mkdir(parents=True,exist_ok=True);continue
  data=z.read(entry);target.parent.mkdir(parents=True,exist_ok=True)
  if target.exists():
   if target.read_bytes()!=data:raise SystemExit('Different file already exists: '+str(target))
  else:target.write_bytes(data)
  if target.read_bytes()!=data:raise SystemExit('Extracted bytes differ')
  if entry.filename.startswith(('src/','public/','scripts/','tests/','dist/'))or entry.filename in ['package.json','package-lock.json','vite.config.ts','tsconfig.json','INICIAR_JUEGO.bat']:
   tree.append(entry.filename+' '+hashlib.sha256(data).hexdigest())
report={'archive':archive.name,'archiveSHA256':digest,'directory':dest.relative_to(root).as_posix(),'crc':'all entries passed','entries':len(z.namelist()),'extractedBytes':'every entry compared','executableTreeSHA256':hashlib.sha256('\n'.join(sorted(tree)).encode()).hexdigest(),'installation':'pending','build':'pending','browserSmoke':'pending'}
report_path=root/(sys.argv[2]if len(sys.argv)>2 else'docs/reconstruction/evidence/package-extraction.json')
if not report_path.resolve().is_relative_to(root):raise SystemExit('Report escaped workspace')
report_path.parent.mkdir(parents=True,exist_ok=True)
report_path.write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
