"""Publish complete airport paintings; no building/aircraft assembly or optical animation."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,sys

root=Path(__file__).resolve().parent.parent
sources=root/'art-source/airport43';dest=root/'public/assets/airport43';doc=root/'docs/airport43'
dest.mkdir(parents=True,exist_ok=True)
digest=lambda data:hashlib.sha256(data).hexdigest()

def scene_image(path):
 image=Image.open(path)
 if image.height not in (941,942) or image.width not in (1670,1671,1672):raise ValueError('Unexpected complete scene size: '+str(path)+' '+str(image.size))
 if image.mode=='RGBA' and image.getchannel('A').getextrema()!=(255,255):raise ValueError('Construction scenes must be opaque')
 native=image.size;image=image.convert('RGB')
 if image.width<1672:
  padded=Image.new('RGB',(1672,image.height));padded.paste(image,(0,0))
  for x in range(image.width,1672):padded.paste(image.crop((image.width-1,0,image.width,image.height)),(x,0))
  image=padded
 # One fixed presentation conversion for every full scene; no per-frame warps,
 # animation by rescaling, invented details or claim of higher native resolution.
 return image.resize((1920,1080),Image.Resampling.LANCZOS),native

def publish(image,name):
 path=dest/name
 if not path.exists() or Image.open(path).convert(image.mode).tobytes()!=image.tobytes():image.save(path,lossless=True,method=4,exact=True)
 decoded=Image.open(path).convert(image.mode)
 if decoded.size!=image.size or decoded.tobytes()!=image.tobytes():raise ValueError('Lossless pixel mismatch: '+name)
 return {'path':'assets/airport43/'+name,'sha256':digest(path.read_bytes()),'bytes':path.stat().st_size}

for source,name in [('key-0.png','terrain.webp'),('master.png','master.webp')]:
 image,_=scene_image(sources/source);publish(image,name)
medal=Image.open(sources/'medal.png').convert('RGBA')
if medal.getchannel('A').getextrema()[0]!=0:raise ValueError('Medal needs a transparent outer background')
publish(medal,'medal.webp')
if '--reference-only' in sys.argv:
 print(json.dumps({'referenceSize':[1920,1080],'nativeSceneSize':[1672,941],'medalSize':medal.size,'mode':'references only; no cinematic manifest published'}));raise SystemExit()
if '--final-reviewed' not in sys.argv:raise SystemExit('Inspect all full scenes and the final airport before --final-reviewed')
plan=json.loads((doc/'PRODUCTION_PLAN.json').read_text(encoding='utf-8-sig'))['frames']
missing=[f['source'] for f in plan if not (sources/f['source']).is_file()]
if missing:raise SystemExit('Missing complete scenes: '+', '.join(missing))
frames=[];review=[];pixels=set();contact=Image.new('RGB',(5*384,9*236),'#12305a');draw=ImageDraw.Draw(contact)
for index,f in enumerate(plan):
 source=sources/f['source'];image,native=scene_image(source);pixel_hash=digest(image.tobytes())
 if pixel_hash in pixels:raise ValueError('Duplicate painted scene: '+str(source))
 pixels.add(pixel_hash)
 name='terrain.webp' if f['source']=='key-0.png' else 'master.webp' if f['source']=='master.png' else 'scene-'+pixel_hash[:16]+'.webp'
 media=publish(image,name)
 frame={key:f[key] for key in ['id','stage','label','holdMs']}
 frame.update({key:media[key] for key in ['path','sha256']});frame['complete']=index==len(plan)-1
 if 'operation' in f:frame['operation']=f['operation']
 frames.append(frame);review.append({**frame,'source':source.relative_to(root).as_posix(),'sourceSHA256':digest(source.read_bytes()),'nativeSize':native,'referenceSize':[1920,1080],'referencePixelsSHA256':pixel_hash,'bytes':media['bytes']})
 image.thumbnail((384,216),Image.Resampling.LANCZOS);x=index%5*384;y=index//5*236;contact.paste(image,(x,y));draw.text((x+5,y+218),str(index)+' / '+f['id'],fill='white')
duration=sum(f['holdMs'] for f in frames)
if len(frames)!=45 or not 8000<=duration<=16000 or frames[-1]['id']!='inauguration-03':raise ValueError('Incomplete airport film')
manifest={'version':1,'sceneId':'airport','completionRole':'ready-for-first-flight','width':1920,'height':1080,'frames':frames,'finalFrameId':frames[-1]['id'],'finalGeometryVerified':True,'geometryReference':'art-source/airport43/master.png','nativeGenerationSize':[1672,941],'presentationConversion':'Fixed whole-scene Lanczos adaptation; native sources preserved, no extra native detail claimed.','reviewPolicy':'Internal structural review; personal/institutional approval remains separate.'}
(dest/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(doc/'FRAME_SOURCES.json').write_text(json.dumps({'durationMs':duration,'frameCount':len(frames),'method':'Full painted scenes generated individually. No structural/aircraft sprites, fades or optical interpolation. Fixed reference-size conversion then pixel-exact lossless WebP.','frames':review},ensure_ascii=False,indent=2),encoding='utf8')
used={Path(frame['path']).name for frame in frames}
for path in dest.glob('scene-*.webp'):
 if path.name not in used:path.unlink()
evidence=root/'docs/evidencias/airport43/authoring';evidence.mkdir(parents=True,exist_ok=True);contact.save(evidence/'contact.jpg',quality=95)
print(json.dumps({'frames':len(frames),'durationMs':duration,'bytes':sum(f['bytes'] for f in review),'size':[1920,1080],'nativeSize':[1672,941],'losslessPixels':'all reference pixels verified'}))
