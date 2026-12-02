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
def preserved(entry):
 path=root/entry['path']
 if not path.is_file():return False
 data=path.read_bytes();variants=[data]
 # Git checks these original text files out as CRLF on Windows. Accept only
 # line-ending variants, never changed text or any changed binary media bytes.
 if path.suffix.lower() in {'.json','.md'}:
  lf=data.replace(b'\r\n',b'\n');variants.extend([lf,lf.replace(b'\n',b'\r\n')])
 return any(hashlib.sha256(value).hexdigest()==entry['sha256'] for value in variants)
bad=[e['path']for e in entries if not preserved(e)]
if bad:raise SystemExit('Originals changed: '+str(bad))
print(f'{len(entries)} original resources verified: binary bytes exact; text accepts LF/CRLF only')
