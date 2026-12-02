"""Pack complete drawn airplane poses losslessly, with surveyed anchors and routes."""
from pathlib import Path
from PIL import Image,ImageDraw
import json,hashlib,math

root=Path(__file__).resolve().parent.parent
source=root/'art-source/airport43';out=root/'public/assets/airport43';docs=root/'docs/airport43'
cal=json.loads((docs/'FLIGHT_CALIBRATION.json').read_text(encoding='utf8'))
tile=640;page=Image.new('RGBA',(tile*4,tile*5));frames={};poses=[];sources=[]
digest=lambda data:hashlib.sha256(data).hexdigest()
contact=Image.new('RGB',(1280,1600),'#275b66');draw=ImageDraw.Draw(contact)
for i,p in enumerate(cal['poses']):
    path=source/p['source'];image=Image.open(path).convert('RGBA')
    if image.size!=(1254,1254):raise ValueError('Unexpected original sheet size: '+str(path))
    cell=p['cell'];crop=image.crop((cell%2*627,cell//2*627,(cell%2+1)*627,(cell//2+1)*627))
    if crop.getchannel('A').getextrema()[0]!=0:raise ValueError('Pose background is opaque')
    complete=Image.new('RGBA',(tile,tile));complete.paste(crop,(6,6))
    bounds=complete.getchannel('A').point(lambda value:255 if value>16 else 0).getbbox()
    if not bounds:raise ValueError('Empty whole-aircraft pose')
    name='aircraft-'+str(i).zfill(2);x=i%4*tile;y=i//4*tile
    page.paste(complete,(x,y));frames[name]={'frame':{'x':x,'y':y,'w':tile,'h':tile},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':tile,'h':tile},'sourceSize':{'w':tile,'h':tile}}
    pose={k:v for k,v in p.items() if k not in ('source','cell')}
    pose.update(id=name,page='airport43-aircraft-0',frame=name,bounds=list(bounds),pixelSHA256=digest(complete.tobytes()))
    poses.append(pose);sources.append({'id':name,'source':path.relative_to(root).as_posix(),'sourceSHA256':digest(path.read_bytes()),'cell':cell,'originalCellSize':[627,627],'packedOffset':[6,6],'packedPixelsSHA256':pose['pixelSHA256']})
    thumb=complete.resize((320,320),Image.Resampling.LANCZOS);contact.paste(thumb,(i%4*320,i//4*320),thumb);draw.text((i%4*320+8,i//4*320+8),name+' / '+p['phase'],fill='white')
imagepath=out/'aircraft-0.webp';page.save(imagepath,lossless=True,exact=True,method=4)
decoded=Image.open(imagepath).convert('RGBA')
assert decoded.tobytes()==page.tobytes(),'Atlas pixel loss'
assert len({p['pixelSHA256'] for p in poses})==20,'Duplicate pose'
atlas={'frames':frames,'meta':{'image':imagepath.name,'size':{'w':page.width,'h':page.height},'scale':'1'}}
(out/'aircraft-0.json').write_text(json.dumps(atlas,indent=2)+'\n',encoding='utf8')
manifest={k:v for k,v in cal.items() if k!='poses'}
manifest.update(frameSize=[tile,tile],pages=[{'key':'airport43-aircraft-0','image':'assets/airport43/aircraft-0.webp','data':'assets/airport43/aircraft-0.json','width':page.width,'height':page.height}],poses=poses)
(out/'flight.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(docs/'FLIGHT_SOURCES.json').write_text(json.dumps({'method':'Complete original cell pixels; no pose rotation/resizing/assembly; lossless pixel-exact WebP','sourceSheets':len(set(p['source'] for p in sources)),'poses':sources,'atlasBytes':imagepath.stat().st_size,'atlasSHA256':digest(imagepath.read_bytes()),'decodedBytes':page.width*page.height*4},indent=2)+'\n',encoding='utf8')
evidence=root/'docs/evidencias/airport43/authoring';evidence.mkdir(parents=True,exist_ok=True);contact.save(evidence/'aircraft-contact.jpg',quality=95)
print(json.dumps({'poses':len(poses),'bytes':imagepath.stat().st_size,'size':page.size,'durationMs':sum(p['holdMs'] for p in poses),'losslessPixels':True}))
