"""Authoring contact sheet only; never runtime evidence or production artwork."""
from pathlib import Path
from PIL import Image,ImageDraw
import json
root=Path(__file__).resolve().parent.parent
plan=json.loads((root/'docs/airport43/PRODUCTION_PLAN.json').read_text(encoding='utf8'))['frames']
sheet=Image.new('RGB',(1920,2124),'#12305a');draw=ImageDraw.Draw(sheet)
missing=[]
for i,frame in enumerate(plan):
 path=root/'art-source/airport43'/frame['source'];x=i%5*384;y=i//5*236
 if path.exists():
  image=Image.open(path).convert('RGB');image.thumbnail((384,216));sheet.paste(image,(x,y))
 else:missing.append(frame['id'])
 draw.text((x+5,y+219),str(i)+' / '+frame['id'],fill='white')
out=root/'docs/evidencias/airport43/authoring';out.mkdir(parents=True,exist_ok=True);sheet.save(out/'contact.jpg',quality=95)
print(json.dumps({'existing':len(plan)-len(missing),'missing':missing}))
