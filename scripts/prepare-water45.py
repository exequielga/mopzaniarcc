"""Publish selected complete drawings; never generate or assemble creative art."""
from pathlib import Path
from PIL import Image
import hashlib,json,sys
import numpy as np

root=Path(__file__).resolve().parent.parent
source=root/'art-source/water45';out=root/'public/assets/water45';doc=root/'docs/water45'
sha=lambda value:hashlib.sha256(value).hexdigest()
def read(path):return json.loads(path.read_text(encoding='utf-8-sig'))
def write(path,value):path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(value,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
def publish(image,name):
 path=out/name;out.mkdir(parents=True,exist_ok=True)
 if not path.exists() or Image.open(path).convert(image.mode).tobytes()!=image.tobytes():image.save(path,lossless=True,exact=True,method=4)
 decoded=Image.open(path).convert(image.mode)
 assert decoded.size==image.size and decoded.tobytes()==image.tobytes(),f'Lossless mismatch: {path}'
 return dict(path='assets/water45/'+name,sha256=sha(path.read_bytes()),bytes=path.stat().st_size)
def scene(path):
 image=Image.open(path);native=image.size
 assert 1600<=image.width<=3840 and 900<=image.height<=2160 and 1.7<image.width/image.height<1.82,(path,native)
 assert image.mode!='RGBA' or image.getchannel('A').getextrema()==(255,255),'Complete scenes must be opaque'
 return image.convert('RGB').resize((1920,1080),Image.Resampling.LANCZOS),native
def reference_assets():
 for name,destination in [('key-0.png','terrain.webp'),('master.png','master.webp')]:publish(scene(source/name)[0],destination)
 medal=Image.open(source/'medal.png').convert('RGBA');assert medal.getchannel('A').getextrema()[0]==0
 publish(medal,'medal.webp')
def film():
 frames=[];records=[];pixels=set();plan=read(doc/'PRODUCTION_PLAN.json')['frames']
 assert len(plan)==60 and all((source/f['source']).is_file() for f in plan),'Incomplete construction sources'
 for index,f in enumerate(plan):
  path=source/f['source'];image,native=scene(path);digest=sha(image.tobytes());assert digest not in pixels,'Duplicate full scene';pixels.add(digest)
  media=publish(image,'terrain.webp' if index==0 else 'master.webp' if f['source']=='master.png' else 'scene-'+digest[:16]+'.webp')
  frame={k:f[k] for k in ['id','stage','label','holdMs']};frame.update(path=media['path'],sha256=media['sha256'],complete=index==len(plan)-1);frames.append(frame)
  records.append(dict(**frame,source=path.relative_to(root).as_posix(),sourceSHA256=sha(path.read_bytes()),nativeSize=native,referenceSize=[1920,1080],referencePixelsSHA256=digest,bytes=media['bytes']))
 duration=sum(f['holdMs'] for f in frames);assert duration==11040 and {f['stage'] for f in frames}==set(range(8))
 write(out/'manifest.json',dict(version=1,sceneId='water',completionRole='ready-for-inauguration',width=1920,height=1080,frames=frames,finalFrameId=frames[-1]['id'],finalGeometryVerified=True,geometryReference='art-source/water45/master.png',presentationConversion='One fixed whole-scene Lanczos adaptation to1920x1080. Native dimensions preserved in source records; no extra native detail claimed.',reviewPolicy='Internal visual review; personal and institutional approval remain separate.'))
 write(doc/'FRAME_SOURCES.json',dict(frameCount=len(frames),durationMs=duration,method='Distinct complete drawings; no fades, optical interpolation or structural-piece assembly. Pixel-exact lossless WebP after fixed presentation adaptation.',frames=records))
 used={Path(f['path']).name for f in frames}
 for path in out.glob('scene-*.webp'):
  if path.name not in used:path.unlink()
 return frames
def surveyed(tile,role):
 pixels=np.asarray(tile);rgb=pixels[:,:,:3].astype(np.int16);a=pixels[:,:,3];h,w=a.shape
 opaque=a>180;ys,xs=np.where(a>32);assert len(xs)>1000
 bounds=[int(xs.min()),int(ys.min()),int(xs.max()+1),int(ys.max()+1)]
 if role=='community':return dict(pivot=[w/2,h*480/512],bounds=bounds,stemHeight=None,groundContactX=w/2)
 blue=opaque&(rgb[:,:,2]>rgb[:,:,0]*1.3+5)&(rgb[:,:,1]>rgb[:,:,0]*1.1)&(rgb[:,:,2]>rgb[:,:,1]*1.05)&(rgb[:,:,2]<245)
 if role=='hero':blue[:,:int(w*.68)]=False
 else:blue[:,int(w*.28):]=False
 counts=blue.sum(axis=0);peak=int(counts.argmax());assert counts[peak]>h*.1,(role,'No complete blue tap')
 close=np.where((counts>=counts[peak]*.8)&(np.abs(np.arange(w)-peak)<w*.08))[0];stem=float(np.median(close))
 column=blue[:,int(close.min()):int(close.max())+1];pipe_y=np.where(column.any(axis=1))[0];assert len(pipe_y)>h*.1
 stem_height=int(pipe_y[-1]-pipe_y[0]+1)
 neutral=opaque&((rgb.max(axis=2)-rgb.min(axis=2))<70)&(rgb.mean(axis=2)>45)
 neutral[:int(h*.6),:]=False;neutral[:,:max(0,int(stem-w*.2))]=False;neutral[:,min(w,int(stem+w*.2)):]=False
 by=np.where(neutral.any(axis=1))[0];assert len(by)>0
 warm=opaque&((rgb[:,:,0]-rgb[:,:,1])>50)&((rgb[:,:,1]-rgb[:,:,2])>40)
 warm[:int(h*.65),:]=False;wy,wx=np.where(warm)
 contact=float(np.median(wx[wy>=wy.max()-max(3,int(h*.015))])) if len(wx) else w/2
 return dict(pivot=[stem,float(by[-1]+1)],bounds=bounds,stemHeight=stem_height,groundContactX=contact)
def actors():
 pages=[];records=[];actors=[]
 specs=[('hero',[f'hero-{i:02}' for i in range(1,15)],.9,[610,1020],18),('child',['child-00','child-01','child-fill-low','child-fill-mid','child-fill-high','child-03'],.65,[1280,1020],12),('community',['community-0','community-1'],.52,[1040,900],12)]
 for role,names,display_scale,position,fps in specs:
  poses=[];surveys=[];reference_stem=None
  for name in names:
   path=source/(name+'.png');image=Image.open(path).convert('RGBA');assert image.getchannel('A').getextrema()[0]==0
   single=name.startswith('child-fill-');cols,rows=(1,1) if single else (3,2);w,h=image.width//cols,image.height//rows;assert image.width%cols==image.height%rows==0 and w==h and image.width<=2048 and image.height<=2048
   cells=[image.crop((i%cols*w,i//cols*h,(i%cols+1)*w,(i//cols+1)*h)) for i in range(cols*rows)];data=[surveyed(tile,role) for tile in cells]
   stem=float(np.median([d['stemHeight'] for d in data if d['stemHeight'] is not None])) if role!='community' else None
   if reference_stem is None and role!='community':reference_stem=stem
   registration=reference_stem/stem if stem else 1
   assert .15<registration<2,'Unexpected authoring registration'
   key='water45-'+name;media=publish(image,name+'.webp');frames={}
   for i,(tile,survey) in enumerate(zip(cells,data)):
    frame='pose-'+str(i);frames[frame]=dict(frame=dict(x=i%cols*w,y=i//cols*h,w=w,h=h),rotated=False,trimmed=False,spriteSourceSize=dict(x=0,y=0,w=w,h=h),sourceSize=dict(w=w,h=h))
    index=len(poses);hold=1000/fps
    if role=='hero' and index==0:hold=400
    if role=='hero' and index==23:hold=400
    if role=='hero' and name=='hero-14' and i==len(cells)-1:hold=1100
    if role=='child' and single:hold=220
    if role=='child' and name=='child-03' and i==len(cells)-1:hold=350
    phase='expectation' if index<6 else 'opening' if index<12 else 'first-drops' if index<18 else 'benefit' if index<24 else 'care' if index<30 else 'jump' if index<48 else 'celebration' if index<66 else 'recognition'
    pose=dict(id=role+'-'+str(index).zfill(3),path=media['path'],sha256=sha(tile.tobytes()),holdMs=hold,stage=0 if role=='hero' and index<24 else 1 if role=='hero' else 0,label=phase if role=='hero' else 'El agua llega a la comunidad' if role=='child' else '¡Celebramos juntos!',complete=False,page=key,frame=frame,pivot=survey['pivot'],bounds=survey['bounds'],groundContactX=survey['groundContactX'],drawingScale=registration,phase=phase if role=='hero' else role)
    poses.append(pose);surveys.append(dict(id=pose['id'],source=path.relative_to(root).as_posix(),sourceRect=[i%cols*w,i//cols*h,w,h],sourceRGBAHash=pose['sha256'],**survey,drawingScale=registration))
   atlas=dict(frames=frames,meta=dict(image=name+'.webp',size=dict(w=image.width,h=image.height),scale='1'))
   write(out/(name+'.json'),atlas);pages.append(dict(key=key,image=media['path'],data='assets/water45/'+name+'.json',width=image.width,height=image.height,sha256=media['sha256']))
   records.append(dict(source=path.relative_to(root).as_posix(),sourceSHA256=sha(path.read_bytes()),nativeSize=list(image.size),published=media['path'],publishedSHA256=media['sha256'],rgbaPixelExact=True))
  poses[-1]['complete']=True
  actors.append(dict(id=role,scale=display_scale,position=position,fps=fps,poses=poses));records.extend(surveys)
 assert [len(actor['poses']) for actor in actors]==[84,21,12]
 write(out/'ceremony.json',dict(version=1,pages=pages,actors=actors,authoringRegistration='One surveyed whole-drawing scale per source page registers the same physical blue tap across differing native generation sizes. Original RGBA pixels preserved; not a body-animation scale effect.',victoryPolicy='Construction and third button authorize inauguration; all complete hero/child/community drawings and final holds require visible post-render acknowledgement before results.'))
 write(doc/'ACTOR_SOURCES.json',dict(method='Native complete RGBA sources, no resizing/rotation/limb assembly. Source-page coordinate registration aligns the same physical tap; compressed publication preserves every pixel.',records=records))
 return actors
if __name__=='__main__':
 reference_assets()
 if '--references-only' in sys.argv:print('Reference assets only; no complete mission claim.');raise SystemExit()
 if '--actors-only' in sys.argv:print(json.dumps(dict(actors=[len(a['poses']) for a in actors()])));raise SystemExit()
 if '--final-reviewed' not in sys.argv:raise SystemExit('Review all full sources before --final-reviewed')
 frames=film();cast=actors();print(json.dumps(dict(constructionFrames=len(frames),cinemaDurationMs=11040,actorFrames=[len(a['poses']) for a in cast],losslessPixels=True)))
