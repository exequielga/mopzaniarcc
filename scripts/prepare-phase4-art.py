"""Package independently generated sources into verified frame rectangles and runtime WebP."""
from pathlib import Path
from PIL import Image
import numpy as np,json
root=Path('public/assets/production/fase4');assets=[]
specs={
 'powerups':(4,2,['magnet','slow','double','shield','magnet-field','slow-field','shield-field','shards']),
 'recognitions4':(3,2,['bridge','road','water','airport','combo','journey']),
 'secondary':(4,4,[f'engineer-review-{i}'for i in range(4)]+[f'engineer-point-{i}'for i in range(4)]+[f'worker-walk-{i}'for i in range(4)]+[f'worker-wave-{i}'for i in range(4)]),
}
for name,(cols,rows,names)in specs.items():
 source=root/(name+'.png')
 if not source.exists():continue
 im=Image.open(source).convert('RGBA');w,h=im.size;frames=[]
 for i,frame in enumerate(names):
  box=(round(i%cols*w/cols),round(i//cols*h/rows),round((i%cols+1)*w/cols),round((i//cols+1)*h/rows))
  x0,y0,x1,y1=box;arr=np.asarray(im.crop(box));ys,xs=np.where(arr[:,:,3]>160)
  if not len(xs):raise ValueError(name+'/'+frame)
  x,y=max(x0,x0+int(xs.min())-2),max(y0,y0+int(ys.min())-2)
  right,bottom=min(x1,x0+int(xs.max())+3),min(y1,y0+int(ys.max())+3)
  frames.append(dict(name=frame,x=x,y=y,w=right-x,h=bottom-y))
 if name=='secondary':
  normalized=Image.new('RGBA',(1280,1600),(0,0,0,0));newframes=[]
  for i,frame in enumerate(frames):
   crop=im.crop((frame['x'],frame['y'],frame['x']+frame['w'],frame['y']+frame['h']))
   a=np.asarray(crop);mask=(a[:,:,0]>180)&(a[:,:,1]>180)&(a[:,:,2]>175)&(a[:,:,3]>160)
   mask[round(crop.height*.36):,:]=False;ys,xs=np.where(mask)
   center=float(np.median(xs))if len(xs)>8 else crop.width*.5
   scale=min(310/crop.height,280/crop.width);cut=crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.LANCZOS)
   normalized.alpha_composite(cut,(i%4*320+round(160-center*scale),i//4*400+384-cut.height))
   newframes.append(dict(name=frame['name'],x=i%4*320,y=i//4*400,w=320,h=400))
  im=normalized;frames=newframes;w,h=im.size
 # Production masters stay untouched. Atlas metadata follows a single uniform runtime scale.
 scale=min(1,1024/w)if'landscape'not in name and name!='secondary'else 1
 if scale<1:
  im=im.resize((round(w*scale),round(h*scale)),Image.Resampling.LANCZOS)
  for frame in frames:
   for field in ['x','y','w','h']:frame[field]=round(frame[field]*scale)
 path=root/(name+'.webp');im.save(path,'WEBP',lossless=True,method=6)
 assets.append(dict(key=name,label=name,path=str(path.relative_to('public')).replace('\\','/'),width=im.width,height=im.height,frames=frames))
Path('public/data/phase4-art.json').write_text(json.dumps(assets,indent=2),encoding='utf-8')
Path('src/phase4-art.ts').write_text('export const PHASE4_ART = '+json.dumps(assets,indent=2)+';\n',encoding='utf-8')
print([(a['key'],len(a['frames']))for a in assets])
