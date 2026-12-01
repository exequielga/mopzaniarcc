"""Package complete painted scenes losslessly; never draws or assembles structures."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,subprocess,sys

if '--final-reviewed' not in sys.argv:raise SystemExit('Review the final full-scene geometry before --final-reviewed')
source_dir=Path('art-source/bridge42b1/cinema');dest=Path('public/assets/bridge42b1/cinema');doc=Path('docs/reconstruction/bridge-4-2b-1')
plan=json.loads(subprocess.check_output(['node','scripts/cinema-native-plan.mjs'],encoding='utf-8'))
items=[]
for frame in plan:
 items.append(frame)
 if frame['id']==14:
  items.extend([{'id':'setup-01','stage':3,'label':'Preparando la grúa','source':'crane-setup-01.png'},{'id':'setup-02','stage':3,'label':'Preparando la grúa','source':'crane-setup-02.png'}])
sources=[];pixels=set()
for f in items:
 path=source_dir/f['source']
 if not path.exists():raise SystemExit('Missing full scene: '+str(path))
 image=Image.open(path)
 native_size=image.size
 if image.height!=941 or image.width not in (1670,1671,1672):raise SystemExit('Wrong full-scene dimensions: '+str(path)+' '+str(image.size))
 if image.mode=='RGBA' and image.getchannel('A').getextrema()!=(255,255):raise SystemExit('Scene must be fully opaque: '+str(path))
 image=image.convert('RGB')
 # The image tool sometimes returns one or two fewer edge columns. Preserve all
 # original coordinates/pixels; extend only the far-right edge, never rescale art.
 if image.width<1672:
  padded=Image.new('RGB',(1672,941));padded.paste(image,(0,0))
  for column in range(image.width,1672):padded.paste(image.crop((image.width-1,0,image.width,941)),(column,0))
  image=padded
 pixel_sha=hashlib.sha256(image.tobytes()).hexdigest()
 if pixel_sha in pixels:raise SystemExit('Duplicate painted scene: '+str(path))
 pixels.add(pixel_sha);sources.append((f,path,image,pixel_sha,hashlib.sha256(path.read_bytes()).hexdigest(),native_size))
dest.mkdir(parents=True,exist_ok=True);frames=[];review=[]
contact=Image.new('RGB',(5*334,9*208),'#143250');draw=ImageDraw.Draw(contact)
for index,(f,path,image,pixel_sha,source_sha,native_size) in enumerate(sources):
 name=f'frame-{index:03d}-{source_sha[:10]}.webp';output=dest/name
 if not output.exists():image.save(output,lossless=True,method=4)
 decoded=Image.open(output).convert('RGB')
 if decoded.size!=image.size or decoded.tobytes()!=image.tobytes():raise SystemExit('Lossless conversion mismatch: '+str(output))
 final=index==len(sources)-1;hold=700 if final else 300 if f['id']==0 else 260 if f['id'] in [13,14] else 200 if isinstance(f['id'],str) else 180
 label='Puente terminado' if final else 'Terminaciones' if f['stage']==7 else f['label']
 frame={'id':f'frame-{index:03d}','path':'assets/bridge42b1/cinema/'+name,'sha256':hashlib.sha256(output.read_bytes()).hexdigest(),'holdMs':hold,'stage':f['stage'],'label':label,'complete':final}
 frames.append(frame);review.append({**frame,'source':path.as_posix(),'sourceSHA256':source_sha,'pixelsSHA256':pixel_sha,'bytes':output.stat().st_size,'nativeSize':native_size,'rightEdgePadding':1672-native_size[0],'conversion':'WebP lossless, exact decoded RGB equality after at most 2 right edge columns; source coordinates unchanged'})
 thumb=image.resize((334,188),Image.Resampling.LANCZOS);x=index%5*334;y=index//5*208;contact.paste(thumb,(x,y));draw.text((x+5,y+190),str(index)+' / '+str(f['id'])+' / '+str(f['stage']),fill='white')
total=sum(f['holdMs'] for f in frames)
if len(frames)<42 or not 8000<=total<=12000:raise SystemExit('Insufficient continuity or wrong duration')
manifest={'version':1,'width':1672,'height':941,'frames':frames,'finalFrameId':frames[-1]['id'],'finalGeometryVerified':True,'geometryReference':'art-source/bridge42b1/cinema/final-master-v3-worksite.png','reviewPolicy':'Internal structural review; personal/institutional artistic approval remains separate'}
payload=json.dumps(manifest,ensure_ascii=False,indent=2)+'\n'
(dest/'manifest.json').write_text(payload,encoding='utf-8');Path('src/bridge42b/cinema.generated.json').write_text(payload,encoding='utf-8')
contact.save(doc/'contact-cinema-native.jpg',quality=95)
(doc/'D_MANIFEST_REVIEW.json').write_text(json.dumps({'method':'Every complete native scene preserved; lossless conversion verified by exact decoded RGB equality. No optical warps, fades, structural part sprites or interpolated artwork.','nominalDurationMs':total,'frameCount':len(frames),'geometryReference':manifest['geometryReference'],'personalApproval':'pending','frames':review},ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'frames':len(frames),'durationMs':total,'compressedBytes':sum(f['bytes'] for f in review),'finalFrameId':frames[-1]['id'],'lossless':'all decoded pixels identical'}))
