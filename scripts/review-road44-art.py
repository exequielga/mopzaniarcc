"""Technical contact sheets, not production art or runtime evidence."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,sys
root=Path(__file__).resolve().parent.parent;source=root/'art-source/road44';out=root/'docs/evidencias/road44/authoring';out.mkdir(parents=True,exist_ok=True)
keys='--keys' in sys.argv
plan=[dict(id='key-'+str(i),source='key-'+str(i)+'.png') for i in range(8)] if keys else json.loads((root/'docs/road44/PRODUCTION_PLAN.json').read_text(encoding='utf-8-sig'))['frames']
columns=2 if keys else 5;width=836 if keys else 384;height=490 if keys else 236
sheet=Image.new('RGB',(columns*width,((len(plan)+columns-1)//columns)*height),'#12305a');draw=ImageDraw.Draw(sheet);missing=[]
for i,p in enumerate(plan):
 file=source/p['source'];x=i%columns*width;y=i//columns*height
 if file.exists():
  image=Image.open(file).convert('RGB');image.thumbnail((width,height-20));sheet.paste(image,(x,y))
 else:missing.append(p['id'])
 draw.text((x+6,y+height-18),str(i)+' / '+p['id'],fill='white')
sheet.save(out/('keys.jpg' if keys else 'contact.jpg'),quality=95)
print(json.dumps(dict(existing=len(plan)-len(missing),missing=missing)))
