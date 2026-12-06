"""Publish reviewed complete road scenes as pixel-exact local WebP."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,sys
root=Path(__file__).resolve().parent.parent
source=root/'art-source/road44';out=root/'public/assets/road44';doc=root/'docs/road44'
out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
def scene(path):
 im=Image.open(path);native=im.size
 if im.width not in (1670,1671,1672) or im.height not in (941,942):raise ValueError('Unexpected native size: '+str(path)+' '+str(im.size))
 if im.mode=='RGBA' and im.getchannel('A').getextrema()!=(255,255):raise ValueError('Scene must be opaque')
 return im.convert('RGB').resize((1920,1080),Image.Resampling.LANCZOS),native
def publish(im,name):
 path=out/name
 if not path.exists() or Image.open(path).convert(im.mode).tobytes()!=im.tobytes():im.save(path,lossless=True,exact=True,method=4)
 if Image.open(path).convert(im.mode).tobytes()!=im.tobytes():raise ValueError('Lossless publication failed')
 return dict(path='assets/road44/'+name,sha256=sha(path.read_bytes()),bytes=path.stat().st_size)
for src,name in [('key-0.png','terrain.webp'),('master.png','master.webp')]:publish(scene(source/src)[0],name)
medal=Image.open(source/'medal.png').convert('RGBA')
if medal.getchannel('A').getextrema()[0]!=0:raise ValueError('Medal must preserve alpha')
publish(medal,'medal.webp')
if '--references-only' in sys.argv:print('Published terrain, master and medal only; no film claim.');raise SystemExit()
if '--final-reviewed' not in sys.argv:raise SystemExit('Inspect the45 complete sources before --final-reviewed')
plan=json.loads((doc/'PRODUCTION_PLAN.json').read_text(encoding='utf-8-sig'))['frames']
missing=[f['source'] for f in plan if not (source/f['source']).is_file()]
if missing:raise SystemExit('Missing complete drawings: '+', '.join(missing))
frames=[];records=[];pixels=set()
contact=Image.new('RGB',(1920,9*236),'#12305a');draw=ImageDraw.Draw(contact)
for i,f in enumerate(plan):
 path=source/f['source'];im,native=scene(path);pixel=sha(im.tobytes())
 if pixel in pixels:raise ValueError('Duplicate full scene: '+str(path))
 pixels.add(pixel);name='terrain.webp' if i==0 else 'scene-'+pixel[:16]+'.webp';media=publish(im,name)
 frame={k:f[k] for k in ['id','stage','label','holdMs']};frame.update(path=media['path'],sha256=media['sha256'],complete=i==len(plan)-1);frames.append(frame)
 records.append(dict(**frame,source=path.relative_to(root).as_posix(),sourceSHA256=sha(path.read_bytes()),nativeSize=native,referenceSize=[1920,1080],referencePixelsSHA256=pixel,bytes=media['bytes']))
 im.thumbnail((384,216),Image.Resampling.LANCZOS);x=i%5*384;y=i//5*236;contact.paste(im,(x,y));draw.text((x+5,y+218),str(i)+' / '+f['id'],fill='white')
duration=sum(f['holdMs'] for f in frames)
if len(frames)!=45 or frames[-1]['id']!='key-7' or not 8000<=duration<=16000:raise ValueError('Incomplete road sequence')
manifest=dict(version=1,sceneId='road',completionRole='ready-for-first-journey',width=1920,height=1080,frames=frames,finalFrameId=frames[-1]['id'],finalGeometryVerified=True,geometryReference='art-source/road44/master.png',nativeGenerationSize=[1672,941],presentationConversion='One fixed whole-scene Lanczos adaptation to1920x1080; originals preserved, no extra native detail claimed.',reviewPolicy='Internal visual and structural review. Personal/institutional approval remains separate.')
(out/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(doc/'FRAME_SOURCES.json').write_text(json.dumps(dict(durationMs=duration,frameCount=45,method='45 separately drawn complete scenes. No layers, fades, optical interpolation, independently animated vehicle parts or geometric assembly. Pixel-exact lossless WebP after one fixed presentation conversion.',frames=records),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
used={Path(f['path']).name for f in frames}
for path in out.glob('scene-*.webp'):
 if path.name not in used:path.unlink()
evidence=root/'docs/evidencias/road44/authoring';evidence.mkdir(parents=True,exist_ok=True);contact.save(evidence/'contact.jpg',quality=95)
print(json.dumps(dict(frames=45,durationMs=duration,bytes=sum(f['bytes'] for f in records),losslessPixels=True)))
