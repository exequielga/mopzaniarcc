"""Five separate storage measures; Git history is never browser download size."""
from pathlib import Path
import os,json,subprocess,sys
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
def main(mission,out_dir=None):
 if mission not in ['airport43','road44','water45','controls51','animation52','water52a2']:raise ValueError('Unknown asset namespace')
 tracked=subprocess.check_output(['git','ls-files','-z'],cwd=root).decode('utf8').split('\0')
 present=[root/name for name in tracked if name and (root/name).is_file()]
 label={'airport43':'airport','road44':'road','water45':'water','controls51':'controls','animation52':'animation','water52a2':'waterCorrection'}[mission]
 report=dict(method='Logical file bytes, no symlinks. Working tree excludes .git but includes dependencies/dist/evidence; categories intentionally overlap. Tracked-present uses the existing Git index, so new untracked assets are only in the working-tree total.',workingTree=measure(root,True),trackedPresent=dict(bytes=sum(p.stat().st_size for p in present),files=len(present)),dependencies=measure(root/'node_modules'),publishedDistribution=measure(root/'dist'),gitHistory=measure(root/'.git'))
 if mission not in ['controls51','animation52','water52a2']:
  report[label+'Sources']=measure(root/'art-source'/mission);report[label+'Served']=measure(root/'public/assets'/mission)
 out=(root/out_dir).resolve() if out_dir else root/'docs/evidencias'/mission
 if not out.is_relative_to(root):raise ValueError('Report must stay inside the workspace')
 out.mkdir(parents=True,exist_ok=True);(out/'storage.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8');print(json.dumps(report))
if __name__=='__main__':main(sys.argv[1] if len(sys.argv)>1 else 'road44',next((a[6:] for a in sys.argv if a.startswith('--out=')),None))
