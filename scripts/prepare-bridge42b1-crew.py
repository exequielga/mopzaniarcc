"""Register complete generated poses and encode atlases; never draw body parts."""
from pathlib import Path
import json,hashlib
import numpy as np
from PIL import Image,ImageFilter,ImageDraw
root=Path('public/assets/bridge42b1');root.mkdir(parents=True,exist_ok=True);doc=Path('docs/reconstruction/bridge-4-2b-1');manifest={'pages':[],'clips':{},'frames':[],'identities':{'A':'White helmet, slim male, pale blue shirt, orange vest; reviewing plans','B':'White helmet, female, long dark ponytail, purple shirt, orange vest; planning/pointing','C':'Cyan helmet, stocky male, medium-brown skin, dark beard, navy outfit, lime/silver vest; walking/turning'}}
for name,cols,rows,fps in [('idle',2,2,4),('walk-right',4,3,12),('walk-left',4,3,12),('turn',3,2,10)]:
 source=Path('art-source/bridge42b1/worker-c-'+name+'.png');sheet=Image.open(source).convert('RGBA');poses=[]
 for i in range(cols*rows):
  rect=(round(i%cols*sheet.width/cols),round(i//cols*sheet.height/rows),round((i%cols+1)*sheet.width/cols),round((i//cols+1)*sheet.height/rows));im=sheet.crop(rect);a=np.array(im)
  # RGBA generation stores colored RGB in transparent areas. Zero only absent
  # alpha and distant tiny alpha specks, preserving all complete body pixels.
  a[a[:,:,3]<=20]=0;core=Image.fromarray(np.where(a[:,:,3]>160,255,0).astype('uint8')).filter(ImageFilter.MaxFilter(9));a[np.array(core)==0]=0;im=Image.fromarray(a);b=im.getchannel('A').point(lambda v:255 if v>80 else 0).getbbox();solid=im.getchannel('A').point(lambda v:255 if v>180 else 0).getbbox();assert b and solid
  assert solid[0]>0 and solid[1]>0 and solid[2]<im.width and solid[3]<im.height,(source,i,'Clipped body',solid,im.size)
  # Permanent PPE and boots: require substantial cyan, lime and brown pixels
  # inside the correct vertical body regions, in addition to visual review.
  yy,xx=np.indices(a.shape[:2]);h=b[3]-b[1];opaque=a[:,:,3]>180
  helmet=opaque&(yy<b[1]+h*.22)&(a[:,:,2]>130)&(a[:,:,1]>95)&(a[:,:,0]<115)
  vest=opaque&(yy>b[1]+h*.23)&(yy<b[1]+h*.61)&(a[:,:,1]>130)&(a[:,:,0]>75)&(a[:,:,2]<150)
  boots=opaque&(yy>b[1]+h*.79)&(a[:,:,0]>65)&(a[:,:,0]>a[:,:,2]*1.2)&(a[:,:,1]<170)
  assert helmet.sum()>70 and vest.sum()>100 and boots.sum()>70,(name,i,'PPE missing')
  # Position the whole pose by trouser-hip median and boot ground. One uniform
  # scale per source sequence preserves natural crouch and turning proportions.
  hips=opaque&(yy>b[1]+h*.55)&(yy<b[1]+h*.67)&(a[:,:,0]<90)&(a[:,:,1]<120)&(a[:,:,2]>40)&(a[:,:,2]<180)
  center=float(np.median(xx[hips])) if hips.any() else (b[0]+b[2])/2
  poses.append((im,b,rect,center,{'helmetPixels':int(helmet.sum()),'vestPixels':int(vest.sum()),'bootPixels':int(boots.sum())}))
 factor=min(330/float(np.median([b[3]-b[1] for im,b,rect,c,ppe in poses])),350/max(b[3]-b[1] for im,b,rect,c,ppe in poses))
 atlas=Image.new('RGBA',(384*4,384*((len(poses)+3)//4)));atlas_frames={};review=Image.new('RGB',(384*4,384*((len(poses)+3)//4)),'#bcd5db');draw=ImageDraw.Draw(review);keys=[]
 for i,(im,b,rect,center,ppe) in enumerate(poses):
  cropped=im.crop(b);cropped=cropped.resize((round(cropped.width*factor),round(cropped.height*factor)),Image.Resampling.LANCZOS);frame=Image.new('RGBA',(384,384));px=round(192-(center-b[0])*factor);py=365-cropped.height;assert px>=0 and px+cropped.width<=384 and py>0;frame.alpha_composite(cropped,(px,py));vb=frame.getchannel('A').point(lambda v:255 if v>80 else 0).getbbox();key=f'crew-c-{name}-{i:02d}';keys.append(key);x=i%4*384;y=i//4*384;atlas.alpha_composite(frame,(x,y));atlas_frames[key]={'frame':{'x':x,'y':y,'w':384,'h':384},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':384,'h':384},'sourceSize':{'w':384,'h':384}}
  review.paste(frame,(x,y),frame);draw.text((x+12,y+365),key,fill='#092744');manifest['frames'].append({'key':key,'clip':name,'source':source.as_posix(),'sourceCell':list(rect),'scale':factor,'visibleBounds':list(vb),'baseline':365,'registration':'Complete pose; hip-centered, boot-grounded; one uniform scale per sequence','ppe':ppe,'sha256RGBA':hashlib.sha256(frame.tobytes()).hexdigest()})
 page='crew-c-'+name;atlas.save(root/(page+'.webp'),lossless=True,method=6);(root/(page+'.json')).write_text(json.dumps({'frames':atlas_frames,'meta':{'image':page+'.webp','size':{'w':atlas.width,'h':atlas.height},'scale':'1'}},indent=2),encoding='utf-8');review.save(doc/('contact-'+page+'.jpg'),quality=95);manifest['pages'].append({'key':page,'image':'assets/bridge42b1/'+page+'.webp','data':'assets/bridge42b1/'+page+'.json','source':source.as_posix(),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest()});manifest['clips'][name]={'page':page,'frames':keys,'fps':fps}
 (doc/('review-'+page+'.json')).write_text(json.dumps({'source':source.as_posix(),'sourceSize':list(sheet.size),'poses':len(poses),'uniformScale':factor},indent=2),encoding='utf-8')
background=Image.open('art-source/bridge42b1/worksite.png').convert('RGB');background.save(root/'worksite.webp',lossless=True,method=6)
manifest['background']={'path':'assets/bridge42b1/worksite.webp','source':'art-source/bridge42b1/worksite.png','size':list(background.size),'sha256':hashlib.sha256((root/'worksite.webp').read_bytes()).hexdigest()}
(root/'crew.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8');Path('src/bridge42b/crew.generated.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8');print(json.dumps({'pages':len(manifest['pages']),'completePoses':len(manifest['frames']),'PPEChecks':'all pass','background':list(background.size)}))
