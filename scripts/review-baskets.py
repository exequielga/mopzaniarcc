from pathlib import Path
from PIL import Image,ImageDraw
import json,math
m=json.loads(Path('public/data/animations.json').read_text(encoding='utf-8'))
names=['powerup-activate','magnet-catch','shield-impact','super-combo','star-catch']
rows=[]
for name in names:
 rows.extend([f for f in m['frames']if f['key'].startswith(name+'-')])
sheet=Image.new('RGB',(8*240,math.ceil(len(rows)/8)*330),'#12305a');draw=ImageDraw.Draw(sheet)
for i,f in enumerate(rows):
 name,index=f['key'].rsplit('-',1);im=Image.open(Path('public/assets/characters/hormigon/frames')/name/(index+'.png'))
 scale=min(240/im.width,300/im.height);im=im.resize((round(im.width*scale),round(im.height*scale)))
 x,y=i%8*240,i//8*330;sheet.paste(im,(x,y),im)
 b=f['basket'];draw.rectangle((x+(b['x']-b['width']/2)*scale,y+b['y']*scale,x+(b['x']+b['width']/2)*scale,y+(b['y']+b['height'])*scale),outline='#ff3333',width=2);draw.text((x+4,y+304),f['key'],fill='white')
sheet.save('docs/animation/basket-review-phase4.png')
