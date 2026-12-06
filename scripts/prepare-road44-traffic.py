"""Technical packing and surveyed wheel contacts. Never resizes or assembles vehicles."""
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
import hashlib,json
root=Path(__file__).resolve().parent.parent;source=root/'art-source/road44';out=root/'public/assets/road44';doc=root/'docs/road44'
out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
survey_size=Image.open(source/'key-7.png').size
logical=lambda p:[round(p[0]*1920/survey_size[0],5),round(p[1]*1080/survey_size[1],5)]
# Surveyed on the actual final empty painting, in native reference coordinates.
routes={
 'bus':[(95,435),(77,461),(145,516),(380,616),(650,635),(920,629),(1160,594),(1370,555),(1520,488),(1480,453),(1400,432),(1320,416),(1320,416)],
 'car':[(1215,405),(1415,445),(1440,479),(1250,541),(1000,579),(760,599),(520,599),(300,559),(140,490),(116,451),(145,430),(165,419),(165,419)],
}
holds=[400,450,650,650,600,600,600,550,450,450,500,600]
outer=[(0,432),(0,477),(22,517),(65,554),(130,591),(225,623),(350,642),(520,652),(730,657),(940,647),(1150,624),(1340,596),(1480,542),(1578,500),(1600,469),(1565,444),(1500,431),(1400,420),(1280,410)]
inner=[(1280,424),(1335,439),(1360,453),(1350,472),(1300,497),(1210,526),(1090,550),(950,570),(790,585),(650,583),(490,565),(350,539),(245,508),(176,477),(159,453),(166,437),(187,423),(216,415),(213,404),(150,404),(90,417),(35,425)]
paved=[outer+inner,[(1198,394),(1286,399),(1380,422),(1360,448),(1270,427),(1198,420)]]
vehicles=[];pages=[];records=[];contact=Image.new('RGB',(4*320,6*320),'#294f63');draw=ImageDraw.Draw(contact)
tile=768
for vi,model in enumerate(['bus','car']):
 page=Image.new('RGBA',(tile*3,tile*4));atlas={};poses=[]
 for i in range(12):
  sheet=source/(model+'-'+str(i//4)+'.png');im=Image.open(sheet).convert('RGBA')
  if im.size!=(1254,1254):raise ValueError('Unexpected sheet: '+str(sheet))
  cell=i%4;rect=[cell%2*627,cell//2*627,(cell%2+1)*627,(cell//2+1)*627]
  # The generated SUV lower row has an offset gutter. Cut in its real empty
  # gutter, preserving the entire right pose and all original vehicle pixels.
  if model=='car' and i==2:rect=[0,627,570,1254]
  if model=='car' and i==3:rect=[570,627,1254,1254]
  crop=im.crop(rect)
  if crop.getchannel('A').getextrema()[0]!=0:raise ValueError('Opaque sprite background')
  complete=Image.new('RGBA',(tile,tile));complete.paste(crop,(6,6))
  alpha=np.array(complete.getchannel('A'));bounds=complete.getchannel('A').point(lambda a:255 if a>16 else 0).getbbox()
  if not bounds:raise ValueError('Empty vehicle')
  x0,y0,x1,y1=bounds;w=x1-x0
  # Measure two lower tire-support extrema from the original alpha, one per
  # side of the silhouette. Review these annotations against the actual art.
  wheels=[]
  for lo,hi in [(x0+int(w*.12),x0+int(w*.46)),(x0+int(w*.54),x0+int(w*.9))]:
   ys,xs=np.nonzero(alpha[y0:y1,lo:hi]>128);bottom=int(ys.max()+y0);columns=xs[ys+ y0>=bottom-1]+lo
   wheels.append([int(np.median(columns)),bottom])
  # Correct perspective contacts after inspecting the original tire drawings;
  # the rear axle falls outside a naive left/right half in these poses.
  overrides={('bus',0):[[297,475],[391,447]],('bus',9):[[202,405],[291,459]],('car',0):[[248,390],[346,424]],('car',2):[[288,479],[487,428]],('car',3):[[312,507],[584,455]]}
  wheels=overrides.get((model,i),wheels)
  pivot=[round(sum(p[0] for p in wheels)/2,2),round(sum(p[1] for p in wheels)/2,2)]
  frame=model+'-'+str(i).zfill(2);x=i%3*tile;y=i//3*tile;page.paste(complete,(x,y))
  atlas[frame]=dict(frame=dict(x=x,y=y,w=tile,h=tile),rotated=False,trimmed=False,spriteSourceSize=dict(x=0,y=0,w=tile,h=tile),sourceSize=dict(w=tile,h=tile))
  start,end=routes[model][i:i+2]
  label=('¡El minibús conecta la escuela con la comunidad!' if model=='bus' else '¡Una familia llega a su destino!') if i<11 else '¡Llegamos a nuestra comunidad!'
  pose=dict(id=frame,frame=frame,page='road44-vehicle-'+str(vi),pixelSHA256=sha(complete.tobytes()),bounds=bounds,pivot=pivot,wheels=wheels,path=[logical(start),logical(end)],holdMs=holds[i],label=label)
  poses.append(pose);records.append(dict(id=frame,source=sheet.relative_to(root).as_posix(),sourceSHA256=sha(sheet.read_bytes()),sourceRect=rect,packedOffset=[6,6],packedPixelsSHA256=pose['pixelSHA256'],bounds=bounds,wheels=wheels,pivot=pivot))
  reviewed=complete.copy();rd=ImageDraw.Draw(reviewed)
  for a,b in wheels:rd.ellipse((a-6,b-6,a+6,b+6),fill='#ff3355')
  reviewed.thumbnail((320,320));cx=i%4*320;cy=(i//4+vi*3)*320;contact.paste(reviewed,(cx,cy),reviewed);draw.text((cx+8,cy+8),frame,fill='white')
 name='vehicle-'+str(vi);path=out/(name+'.webp');page.save(path,lossless=True,exact=True,method=4)
 if Image.open(path).convert('RGBA').tobytes()!=page.tobytes():raise ValueError('Vehicle pixel loss')
 (out/(name+'.json')).write_text(json.dumps(dict(frames=atlas,meta=dict(image=path.name,size=dict(w=page.width,h=page.height),scale='1')),indent=2)+'\n',encoding='utf8')
 pages.append(dict(key='road44-'+name,image='assets/road44/'+name+'.webp',data='assets/road44/'+name+'.json',width=page.width,height=page.height))
 vehicles.append(dict(id=model,scale=.32 if model=='bus' else .23,lane='outbound' if model=='bus' else 'inbound',poses=poses))
occlusions=[dict(id='left-sign',polygon=[logical(p) for p in [(124,496),(153,523),(153,527),(129,555),(129,626),(122,626),(121,555),(97,528),(97,523)]]),dict(id='right-sign',polygon=[logical(p) for p in [(1491,458),(1519,484),(1519,488),(1495,513),(1495,578),(1488,578),(1488,513),(1465,489),(1465,484)]])]
manifest=dict(version=1,frameSize=[tile,tile],pages=pages,vehicles=vehicles,pavedAreas=[[logical(p) for p in poly] for poly in paved],foregroundOcclusions=occlusions,policy='Traffic starts only after all45 construction drawings. Sequential safe journeys. Two whole models, fixed calibrated scale, no rotation, flipping, body assembly or scale animation. Last pose is held at destination, never removed. Foreground sign occlusion reuses the exact final full-scene canvas pixels, no duplicate image or redrawn sign.')
(out/'traffic.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(doc/'TRAFFIC_CALIBRATION.json').write_text(json.dumps(dict(version=1,background='art-source/road44/key-7.png',backgroundSHA256=sha((source/'key-7.png').read_bytes()),nativeReferenceSize=survey_size,logicalSize=[1920,1080],nativeRoutes=routes,nativePavedAreas=paved,foregroundOcclusions=occlusions,holdsMs=holds,vehicles=vehicles,policy=manifest['policy']),ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(doc/'TRAFFIC_SOURCES.json').write_text(json.dumps(dict(method='Original RGBA rectangles packed without any resizing, rotation, recoloring or vehicle assembly. Nonuniform gutter is surveyed explicitly. Pixel-exact lossless publication.',poses=records,atlases=[dict(path=p['image'],sha256=sha((root/'public'/p['image']).read_bytes()),bytes=(root/'public'/p['image']).stat().st_size,decodedBytes=p['width']*p['height']*4) for p in pages]),indent=2)+'\n',encoding='utf8')
evidence=root/'docs/evidencias/road44/authoring';evidence.mkdir(parents=True,exist_ok=True);contact.save(evidence/'traffic-contact.jpg',quality=95)
survey=Image.open(source/'key-7.png').convert('RGB');d=ImageDraw.Draw(survey)
d.line(paved[0]+[paved[0][0]],fill='#ff30ff',width=2)
for model,color in [('bus','#ffdc33'),('car','#00ccff')]:
 d.line(routes[model],fill=color,width=3)
 for i,(x,y) in enumerate(routes[model][:-1]):d.ellipse((x-4,y-4,x+4,y+4),fill=color);d.text((x+4,y+4),model+str(i),fill=color)
survey.save(evidence/'lane-survey.png')
print(json.dumps(dict(poses=len(records),bytes=sum((root/'public'/p['image']).stat().st_size for p in pages),durationPerVehicle=sum(holds),originalPixelRectangles=True)))
