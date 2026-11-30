"""Encode original generated layers and register tight atlas bounds, without redrawing art."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path('public/assets/production/fase3')
specs={
 'woodland':('woodland',1,1,['band']),
 'bridgekit':('bridge-parts',3,3,['foundation','pier','girder','deck','pavement','rail','abutment','sign','bollard']),
 'excavator':('excavator-parts',3,2,['tracks','cab','boom','stick','bucket','cylinder']),
 'machines':('machines',3,3,['truck','dump','wheel','roller','drum','rear-wheel','van','car','tires']),
 'crane':('crane-parts',3,2,['mast','jib','cab','trolley','hook','counterweight']),
 'ambient':('ambient',4,3,['foam-0','foam-1','foam-2','foam-3','flag-0','flag-1','flag-2','flag-3','bird-up','bird-down','branch','splash']),
 'recognitions':('recognitions',2,2,['explorer','expert','master','guardian']),
}
assets=[]
for source,(key,cols,rows,names) in specs.items():
 im=Image.open(root/(source+'.png')).convert('RGBA')
 path=root/(source+'.webp');im.save(path,'WEBP',lossless=True,method=6)
 frames=[]
 for i,name in enumerate(names):
  x0,y0=round(i%cols*im.width/cols),round(i//cols*im.height/rows)
  x1,y1=round((i%cols+1)*im.width/cols),round((i//cols+1)*im.height/rows)
  if source=='bridgekit':
   boxes=[(0,0,450,450),(450,0,790,450),(790,0,1254,450),(0,450,425,820),(425,450,824,820),(824,450,1254,820),(0,820,430,1254),(430,820,820,1254),(820,820,1254,1254)]
   x0,y0,x1,y1=boxes[i]
  if source=='excavator':
   boxes=[(0,0,520,510),(520,0,965,510),(970,0,1536,510),(0,512,510,1024),(512,512,960,1024),(965,512,1536,1024)]
   x0,y0,x1,y1=boxes[i]
  # Generated vehicle sheet has unequal column widths; use visually verified gutters.
  if source=='machines':
   boxes=[(0,0,462,440),(463,0,927,440),(928,0,1254,440),(0,450,528,850),(530,450,930,850),(932,450,1254,850),(0,900,460,1254),(461,900,925,1254),(927,900,1254,1254)]
   x0,y0,x1,y1=boxes[i]
  if source=='crane':
   boxes=[(0,0,410,510),(411,0,1030,510),(1031,0,1536,510),(0,511,510,1024),(511,511,1024,1024),(1025,511,1536,1024)]
   x0,y0,x1,y1=boxes[i]
  cell=np.asarray(im.crop((x0,y0,x1,y1)));ys,xs=np.where(cell[:,:,3]>128)
  if not len(xs):raise ValueError(name)
  left,top=max(x0,x0+int(xs.min())-2),max(y0,y0+int(ys.min())-2)
  right,bottom=min(x1,x0+int(xs.max())+3),min(y1,y0+int(ys.max())+3)
  frames.append(dict(name=name,x=left,y=top,w=right-left,h=bottom-top))
 # A pair of small vehicle tires is separated at its actual transparent center.
 if source=='machines':
  f=frames[-1];f['w']=round(f['w']*.48);f['name']='tire'
 assets.append(dict(key=key,label=key,path=str(path.relative_to('public')).replace('\\','/'),width=im.width,height=im.height,frames=frames))
Path('public/data/phase3-art.json').write_text(json.dumps(assets,indent=2),encoding='utf-8')
Path('src/phase3-art.ts').write_text('export const PHASE3_ART = '+json.dumps(assets,indent=2)+';\n',encoding='utf-8')
print([(a['key'],len(a['frames']))for a in assets])
