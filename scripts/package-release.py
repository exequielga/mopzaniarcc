"""Source release with explicit roots; never includes git, dependencies, secrets or build caches."""
from pathlib import Path
import zipfile,hashlib,json,sys
root=Path('.').resolve();phase=sys.argv[1]if len(sys.argv)>1 else'03'
if phase not in ['03','04','04_Validacion','04_1_Estabilizacion','04_2A_Inicio','04_2B_Partida','04_2A_1_CorreccionesMenu','04_2B_1_Reconstruccion']:raise SystemExit('Unknown release phase')
name=f'RCC.Mopzania_Fase_{phase}.zip';target=root/name
compiled=phase in ['04_Validacion','04_1_Estabilizacion','04_2A_Inicio','04_2B_Partida','04_2A_1_CorreccionesMenu','04_2B_1_Reconstruccion']
folders=['src','public','referencias','scripts','tests','docs','art-source']+(['dist']if compiled else[])
files=[p for folder in folders for p in(root/folder).rglob('*')if p.is_file()]
files +=[p for p in root.iterdir()if p.is_file()and(p.suffix in['.json','.ts','.md','.html','.bat']or p.name in['.nvmrc','.gitignore'])]
files=[p for p in files if not any(part in ['__pycache__','node_modules','.git','.codex','.agents']for part in p.relative_to(root).parts)and not p.name.startswith('.env')and p.suffix not in['.pyc','.zip','.log','.tmp']]
if phase=='03':files=[p for p in files if not p.name.startswith('phase-4-')]
files=[p for p in files if p.name not in['WORK_IN_PROGRESS.md','phase-4-pending-generations.json',f'PACKAGE_{phase}.json']]
if phase in ['04_2B_Partida','04_2A_1_CorreccionesMenu']:
 files=[p for p in files if p.name!='ESTADO_TRABAJO.md']
if phase=='04_2B_1_Reconstruccion':
 files=[p for p in files if not p.name.startswith('ESTADO_')]
if phase=='04_2A_Inicio':
 files=[p for p in files if p.name not in ['bridge-qa.png','water-qa.png','idle-review.jpg','kenney-source.html'] and not p.name.startswith(('capture-probe','first-run'))]
# Preserve each unique source; omit only verified byte-identical production copies.
canonical={hashlib.sha256(p.read_bytes()).hexdigest():p for p in(root/'public/assets/characters/hormigon/source').glob('*.png')}
aliases={};unique=[]
for p in files:
 if p.suffix=='.png'and p.is_relative_to(root/'public/assets/production'):
  other=canonical.get(hashlib.sha256(p.read_bytes()).hexdigest())
  if other:aliases[p.relative_to(root).as_posix()]=other.relative_to(root).as_posix();continue
 unique.append(p)
alias_path=root/'docs/assets/SOURCE_ALIASES.json';alias_path.write_text(json.dumps(aliases,indent=2),encoding='utf-8');files=unique+[alias_path]
with zipfile.ZipFile(target,'w',zipfile.ZIP_DEFLATED,compresslevel=6)as z:
 for p in sorted(set(files)):z.write(p,p.relative_to(root).as_posix())
with zipfile.ZipFile(target)as z:
 if z.testzip():raise SystemExit('ZIP CRC failure')
 names=z.namelist()
 phase_doc='docs/reconstruction/bridge-4-2b-1/VALIDACION.md'if phase=='04_2B_1_Reconstruccion'else'docs/reconstruction/menu-4-2a-1/VALIDACION.md'if phase=='04_2A_1_CorreccionesMenu'else'docs/reconstruction/bridge-4-2b/VALIDACION.md'if phase=='04_2B_Partida'else'docs/reconstruction/menu-4-2a/implementation/VALIDACION.md'if phase=='04_2A_Inicio'else'docs/reconstruction/FASE_04_1.md'if phase=='04_1_Estabilizacion'else'docs/phases/FASE_'+phase[:2]+'.md'
 for required in ['package.json','package-lock.json','.nvmrc','src/main.ts',phase_doc,'docs/assets/ASSET_MANIFEST.json']+(['dist/index.html','INICIAR_JUEGO.bat']if compiled else[])+(['docs/testing/FASE_04_VALIDACION.md']if phase=='04_Validacion'else[]):
  if required not in names:raise SystemExit('Missing '+required)
 if any(n.startswith(('node_modules/','.git/'))or'/.env'in n for n in names):raise SystemExit('Forbidden content')
with target.open('rb')as stream:
 digest=hashlib.sha256()
 for chunk in iter(lambda:stream.read(4*1024*1024),b''):digest.update(chunk)
report={'file':name,'files':len(names),'bytes':target.stat().st_size,'sha256':digest.hexdigest(),'crc':'all entries passed','compiledDistributionIncluded':compiled,'deduplicatedSources':aliases,'exclusions':['node_modules','.git','test-results','secrets','caches','temporary files']+([]if compiled else['dist'])}
(root/'docs/testing'/f'PACKAGE_{phase}.json').write_text(json.dumps(report,indent=2),encoding='utf-8')
print(json.dumps(report,indent=2))
