"""Technical registration of complete A/B walk poses; no anatomy is drawn."""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
root=Path('public/assets/bridge42b1');doc=Path('docs/reconstruction/bridge-4-2b-1');result={'pages':[],'clips':{},'frames':[]}
for role in ['a','b']:
 source=Path(f'art-source/bridge42b1/worker-{role}-walk-left.png');sheet=Image.open(source).convert('RGBA');poses=[]
 for i in range(12):
  box=(round(i%4*sheet.width/4),round(i//4*sheet.height/3),round((i%4+1)*sheet.width/4),round((i//4+1)*sheet.height/3));im=sheet.crop(box);a=np.array(im);a[a[:,:,3]<=20]=0;core=Image.fromarray(np.where(a[:,:,3]>160,255,0).astype('uint8')).filter(ImageFilter.MaxFilter(9));a[np.array(core)==0]=0;im=Image.fromarray(a);b=im.getchannel('A').point(lambda v:255 if v>80 else 0).getbbox();solid=im.getchannel('A').point(lambda v:255 if v>180 else 0).getbbox();assert b and solid and solid[0]>0 and solid[1]>0 and solid[2]<im.width and solid[3]<im.height,(role,i,'Clipped figure',solid,im.size)
  yy,xx=np.indices(a.shape[:2]);height=b[3]-b[1];opaque=a[:,:,3]>180;rgb=a[:,:,:3].astype(float)
  helmet=opaque&(yy<b[1]+height*.22)&(rgb[:,:,0]>165)&(rgb[:,:,1]>165)&(rgb[:,:,2]>155)
  vest=opaque&(yy>b[1]+height*.24)&(yy<b[1]+height*.62)&(rgb[:,:,0]>170)&(rgb[:,:,1]>65)&(rgb[:,:,1]<200)&(rgb[:,:,2]<120)
  boots=opaque&(yy>b[1]+height*.78)&(rgb[:,:,0]>65)&(rgb[:,:,0]>rgb[:,:,2]*1.2)&(rgb[:,:,1]<170)
  assert helmet.sum()>70 and vest.sum()>70 and boots.sum()>70,(role,i,'PPE missing')
  hips=opaque&(yy>b[1]+height*.56)&(yy<b[1]+height*.68)&(rgb[:,:,0]<100)&(rgb[:,:,1]<125)&(rgb[:,:,2]>40)&(rgb[:,:,2]<180)
  center=float(np.median(xx[hips])) if hips.any() else (b[0]+b[2])/2;poses.append((im,b,box,center,{'helmetPixels':int(helmet.sum()),'vestPixels':int(vest.sum()),'bootPixels':int(boots.sum())}))
 scale=min(330/float(np.median([b[3]-b[1] for im,b,box,c,ppe in poses])),350/max(b[3]-b[1] for im,b,box,c,ppe in poses));atlas=Image.new('RGBA',(1536,1152));review=Image.new('RGB',atlas.size,'#bcd5db');draw=ImageDraw.Draw(review);data={};keys=[]
 for i,(im,b,box,center,ppe) in enumerate(poses):
  crop=im.crop(b);crop=crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.LANCZOS);frame=Image.new('RGBA',(384,384));x=round(192-(center-b[0])*scale);y=365-crop.height;assert x>=0 and x+crop.width<=384 and y>0;frame.alpha_composite(crop,(x,y));key=f'crew-{role}-walk-left-{i:02d}';keys.append(key);px=i%4*384;py=i//4*384;atlas.alpha_composite(frame,(px,py));review.paste(frame,(px,py),frame);draw.text((px+8,py+365),key,fill='#123352');data[key]={'frame':{'x':px,'y':py,'w':384,'h':384},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':384,'h':384},'sourceSize':{'w':384,'h':384}};result['frames'].append({'key':key,'role':role,'source':source.as_posix(),'sourceCell':list(box),'uniformScale':scale,'baseline':365,'visibleBounds':list(frame.getchannel('A').point(lambda v:255 if v>80 else 0).getbbox()),'ppe':ppe,'sha256RGBA':hashlib.sha256(frame.tobytes()).hexdigest()})
 page=f'crew-{role}-walk-left';atlas.save(root/(page+'.webp'),lossless=True,method=6);(root/(page+'.json')).write_text(json.dumps({'frames':data,'meta':{'image':page+'.webp','size':{'w':1536,'h':1152},'scale':'1'}},indent=2),encoding='utf-8');review.save(doc/f'contact-{page}.jpg',quality=95);result['pages'].append({'key':page,'image':'assets/bridge42b1/'+page+'.webp','data':'assets/bridge42b1/'+page+'.json','source':source.as_posix(),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest()});result['clips'][role]={'page':page,'frames':keys,'fps':12}
(root/'staging.json').write_text(json.dumps(result,indent=2),encoding='utf-8');Path('src/bridge42b/staging.generated.json').write_text(json.dumps(result,indent=2),encoding='utf-8');print(json.dumps({'fullPoses':len(result['frames']),'PPE':'all pass'}))
