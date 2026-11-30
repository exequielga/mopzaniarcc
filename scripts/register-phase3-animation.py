from pathlib import Path
import json,shutil
p=Path('docs/animation-generation-progress.json')
m=json.loads(p.read_text())
specs=[('review-documents','review',12,12,False),('approval-stamp','stamp',12,12,False),('start-construction','start',10,10,False),('watch-construction','watch',8,8,True),('clap','clap',12,12,False),('victory-jump','jump',12,12,False),('trophy','trophy',10,10,False)]
for name,sheet,count,fps,loop in specs:
  dst=Path('public/assets/characters/hormigon/source')/(sheet+'.png')
  src=Path('public/assets/production/fase3')/(sheet+'.png')
  if src.exists():shutil.copyfile(src,dst)
  elif not dst.exists():raise FileNotFoundError(dst)
  if not any(s['name']==name for s in m['specs']):m['specs'].append(dict(name=name,sheet=sheet,start=0,count=count,fps=fps,loop=loop))
m['status']='194 production frames; artistic and institutional review pending'
p.write_text(json.dumps(m,indent=2),encoding='utf-8')
