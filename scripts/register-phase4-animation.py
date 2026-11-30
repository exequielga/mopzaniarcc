from pathlib import Path
import json,shutil
p=Path('docs/animation-generation-progress.json');m=json.loads(p.read_text(encoding='utf-8'))
for name,count,fps,loop in [('powerup-activate',8,14,False),('magnet-catch',10,16,False),('shield-impact',8,16,False),('super-combo',10,16,False),('star-catch',8,16,False),('record-celebration',12,12,False),('mission-complete',12,12,False),('tired-idle',8,10,False)]:
 dst=Path('public/assets/characters/hormigon/source')/(name+'.png');src=Path('public/assets/production/fase4')/(name+'.png')
 if src.exists():shutil.copyfile(src,dst)
 elif not dst.exists():raise FileNotFoundError(dst)
 if not any(s['name']==name for s in m['specs']):m['specs'].append(dict(name=name,sheet=name,start=0,count=count,fps=fps,loop=loop))
m['status']='270 production frames / 29 clips; artistic and institutional review pending'
p.write_text(json.dumps(m,indent=2),encoding='utf-8')
