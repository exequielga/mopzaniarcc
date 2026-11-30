"""Locate the existing helmet patch for a material overlay that preserves color order.
The renderer samples original atlas pixels; no character art is redrawn.
"""
from pathlib import Path
from PIL import Image
import numpy as np
import json, math
path=Path('public/data/animations.json')
m=json.loads(path.read_text())
for f in m['frames']:
 name,index=f['key'].rsplit('-',1)
 im=np.asarray(Image.open(Path('public/assets/characters/hormigon/frames')/name/(index+'.png'))).astype(float)
 blue=(im[:,:,2]>155)&(im[:,:,0]<105)&(im[:,:,1]<145)&(im[:,:,3]>180)
 blue[max(300,f['height']-190):,:]=False
 # A raised trophy has a blue base. Select the helmet component next to its red half.
 if f['key'].startswith('trophy-'):
  remaining=blue.copy();components=[]
  while remaining.any():
   yy,xx=np.argwhere(remaining)[0];stack=[(int(yy),int(xx))];remaining[yy,xx]=False;points=[]
   while stack:
    yy,xx=stack.pop();points.append((yy,xx))
    for ny,nx in [(yy-1,xx),(yy+1,xx),(yy,xx-1),(yy,xx+1)]:
     if 0<=ny<im.shape[0] and 0<=nx<im.shape[1] and remaining[ny,nx]:remaining[ny,nx]=False;stack.append((ny,nx))
   if len(points)<3:continue
   coords=np.array(points);ys,xs=coords[:,0],coords[:,1]
   area=im[max(0,ys.min()-7):min(max(300,f['height']-190),ys.max()+8),xs.max():min(im.shape[1],xs.max()+18)]
   red_count=np.count_nonzero((area[:,:,0]>155)&(area[:,:,1]<110)&(area[:,:,2]<110)&(area[:,:,3]>180))
   components.append((red_count,points))
  if components:
   _,points=max(components,key=lambda c:c[0]);blue[:]=False
   for yy,xx in points:blue[yy,xx]=True
 by,bx=np.where(blue)
 if len(bx)<3:raise ValueError('Patch missing: '+f['key'])
 x0,y0=max(0,int(bx.min())-3),max(0,int(by.min())-3)
 x1=min(im.shape[1],int(bx.max())+int(bx.max()-bx.min())+8);y1=min(im.shape[0],int(by.max())+4)
 roi=im[y0:y1,x0:x1]
 red=(roi[:,:,0]>155)&(roi[:,:,1]<135)&(roi[:,:,2]<135)&(roi[:,:,3]>180)
 ry,rx=np.where(red)
 angle=math.atan2(float(ry.mean()+y0-by.mean()),float(rx.mean()+x0-bx.mean())) if len(rx) else 0
 f['badge']={'x':x0,'y':y0,'width':x1-x0,'height':y1-y0,'angle':round(angle,4)}
for target in [path,Path('docs/animation/FRAME_MANIFEST.json')]:target.write_text(json.dumps(m,indent=2)+'\n',encoding='utf-8')
print(f'{len(m["frames"])} original helmet patches located')
