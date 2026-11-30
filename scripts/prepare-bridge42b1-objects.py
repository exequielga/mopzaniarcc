"""Technical alpha cleanup/cropping of complete generated objects, no drawn art."""
from pathlib import Path
import json,hashlib
import numpy as np
from collections import deque
from PIL import Image,ImageFilter,ImageDraw
out=Path('public/assets/bridge42b1/items');out.mkdir(parents=True,exist_ok=True);doc=Path('docs/reconstruction/bridge-4-2b-1');records=[];review=Image.new('RGB',(1200,650),'#184f69');draw=ImageDraw.Draw(review)
for name,kinds in [('requirements',['profesionales','experiencia','recursos','documentos']),('distractors',['banana','calcetin','lata','pez'])]:
 path=Path(f'art-source/bridge42b1/{name}.png');sheet=Image.open(path).convert('RGBA')
 solid=np.array(sheet)[:,:,3]>100;seen=np.zeros_like(solid);components=[]
 for yy,xx in zip(*np.where(solid)):
  if seen[yy,xx]:continue
  todo=deque([(int(xx),int(yy))]);seen[yy,xx]=True;pixels=[]
  while todo:
   x,y=todo.popleft();pixels.append((x,y))
   for nx,ny in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
    if 0<=nx<sheet.width and 0<=ny<sheet.height and solid[ny,nx] and not seen[ny,nx]:seen[ny,nx]=True;todo.append((nx,ny))
  if len(pixels)>5000:components.append(pixels)
 assert len(components)==4,(name,'Expected four separate complete objects',list(map(len,components)))
 components.sort(key=lambda p:(int(np.mean([y for x,y in p])>sheet.height/2),np.mean([x for x,y in p])))
 for i,kind in enumerate(kinds):
  # Extend quadrant boundaries only into transparent gutters, preserving halos
  # that cross the nominal half-pixel split. Never reconstruct missing pixels.
  pixels=components[i];xs,ys=zip(*pixels);left=max(0,min(xs)-20);top=max(0,min(ys)-20);right=min(sheet.width,max(xs)+21);bottom=min(sheet.height,max(ys)+21);im=sheet.crop((left,top,right,bottom));a=np.array(im);a[a[:,:,3]<=12]=0
  # Remove distant low-alpha generation specks, preserving the original halo
  # within12native pixels of substantial painted object/approval marks.
  mask=np.zeros((im.height,im.width),dtype='uint8')
  for x,y in pixels:mask[y-top,x-left]=255
  core=Image.fromarray(mask).filter(ImageFilter.MaxFilter(25));a[np.array(core)==0]=0;im=Image.fromarray(a);b=im.getchannel('A').point(lambda v:255 if v>32 else 0).getbbox();assert b
  painted=im.getchannel('A').point(lambda v:255 if v>180 else 0).getbbox();assert painted[0]>0 and painted[1]>0 and painted[2]<im.width and painted[3]<im.height,(kind,'Clipped solid painting',painted,im.size)
  im=im.crop(b);factor=300/max(im.size);im=im.resize((round(im.width*factor),round(im.height*factor)),Image.Resampling.LANCZOS);canvas=Image.new('RGBA',(320,320));canvas.alpha_composite(im,((320-im.width)//2,(320-im.height)//2));target=out/(kind+'.webp');canvas.save(target,lossless=True,method=6)
  records.append({'kind':kind,'source':path.as_posix(),'nativeSheetSize':list(sheet.size),'sourceCrop':[left+b[0],top+b[1],left+b[2],top+b[3]],'sourcePaintedBounds':[left+painted[0],top+painted[1],left+painted[2],top+painted[3]],'path':target.relative_to('public').as_posix(),'encodedSize':[320,320],'visibleBounds':list(canvas.getchannel('A').point(lambda v:255 if v>32 else 0).getbbox()),'sha256':hashlib.sha256(target.read_bytes()).hexdigest(),'sourceSHA256':hashlib.sha256(path.read_bytes()).hexdigest()})
  index=len(records)-1;thumb=canvas.resize((250,250));review.paste(thumb,(index%4*300+25,index//4*325+15),thumb);draw.text((index%4*300+12,index//4*325+285),kind,fill='white')
(doc/'OBJECT_SOURCES.json').write_text(json.dumps(records,indent=2),encoding='utf-8');review.save(doc/'contact-canonical-objects.jpg',quality=94);print(json.dumps({'objects':len(records),'solidShapesNotClipped':True}))
