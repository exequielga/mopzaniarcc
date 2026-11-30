from pathlib import Path
import json,hashlib,zipfile,sys
root=Path('.')
manifest=Path('docs/assets/ORIGINAL_CHECKSUMS.json')
if len(sys.argv)>1:
 with zipfile.ZipFile(sys.argv[1])as z:
  entries=[]
  for name in z.namelist():
   rel='/'.join(name.split('/')[1:])
   if rel.startswith('referencias/')or(rel.startswith('public/')and rel!='public/data/asset-manifest.json')or rel in ['docs/GDD.md','docs/ACEPTACION.md','docs/PLAN_FASES.md','PROMPT_CODEX.md','PROMPT_MAESTRO_REFERENCIA.md']:
    if name.endswith('/'):continue
    if(root/rel).is_file():entries.append(dict(path=rel,sha256=hashlib.sha256(z.read(name)).hexdigest()))
 manifest.write_text(json.dumps(entries,indent=2),encoding='utf-8')
entries=json.loads(manifest.read_text(encoding='utf-8'))
bad=[e['path']for e in entries if not(root/e['path']).is_file()or hashlib.sha256((root/e['path']).read_bytes()).hexdigest()!=e['sha256']]
if bad:raise SystemExit('Originals changed: '+str(bad))
print(f'{len(entries)} original resources verified byte-for-byte')
