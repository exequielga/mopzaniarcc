"""Measure working files, index-present files, dependencies, dist and history separately."""
from pathlib import Path
import os,json,subprocess
root=Path(__file__).resolve().parent.parent
def measure(base,skip_git=False):
 total=0;count=0
 for directory,names,files in os.walk(base):
  if skip_git and Path(directory)==base:names[:]=[name for name in names if name!='.git']
  for name in files:
   path=Path(directory)/name
   if path.is_symlink():continue
   try:total+=path.stat().st_size;count+=1
   except FileNotFoundError:pass
 return dict(bytes=total,files=count)
tracked=subprocess.check_output(['git','ls-files','-z'],cwd=root).decode('utf8').split('\0')
present=[root/name for name in tracked if name and (root/name).is_file()]
report=dict(method='Logical file byte counts, without following symlinks. Working tree excludes .git and includes dependencies/dist/evidence; categories intentionally overlap. Tracked-present uses the existing Git index: new uncommitted/untracked assets are only in the working-tree total.',workingTree=measure(root,True),trackedPresent=dict(bytes=sum(p.stat().st_size for p in present),files=len(present)),dependencies=measure(root/'node_modules'),publishedDistribution=measure(root/'dist'),gitHistory=measure(root/'.git'),airportSources=measure(root/'art-source/airport43'),airportServed=measure(root/'public/assets/airport43'))
out=root/'docs/evidencias/airport43';out.mkdir(parents=True,exist_ok=True);(out/'storage.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8');print(json.dumps(report))
