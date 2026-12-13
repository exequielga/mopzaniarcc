"""Lossless whole-pose packing. Only transparent padding is trimmed; full
registration is retained through standard Phaser atlas sourceSize metadata.
"""
from pathlib import Path
import sys
sys.path.insert(0,str(Path(__file__).resolve().parent.parent/'.cache/python-tools'))
from PIL import Image
import json, hashlib, math
ROOT=Path(__file__).resolve().parent.parent
WORK=ROOT/'.cache/aircraft06b';OUT=ROOT/'public/assets/airport43';AUTHOR=ROOT/'art-source/aircraft06b'
timing=json.loads((AUTHOR/'TIMING.json').read_text(encoding='utf8'))['poses']
cal=json.loads((WORK/'render-calibration.json').read_text(encoding='utf8'))
assert len(cal['renders'])==len(timing)==104,'All whole views must be rendered before packing'
assert cal['style'].startswith('MOPzania illustrated')
digest=lambda data:hashlib.sha256(data).hexdigest()
pages=[];poses=[];hashes=set();page=None;frames={};page_index=-1;x=y=row_height=0
def save_page():
 global page,frames
 if page is None:return
 height=y+row_height+2;page=page.crop((0,0,2048,height));name=f'passenger-a320-{page_index:02}'
 page.save(OUT/(name+'.webp'),lossless=True,exact=True,method=4)
 decoded=Image.open(OUT/(name+'.webp')).convert('RGBA');assert decoded.tobytes()==page.tobytes()
 (OUT/(name+'.json')).write_text(json.dumps({'frames':frames,'meta':{'image':name+'.webp','size':{'w':page.width,'h':page.height},'scale':'1'}},indent=2)+'\n',encoding='utf8')
 pages.append(dict(key=f'airport43-aircraft-{page_index}',image=f'assets/airport43/{name}.webp',data=f'assets/airport43/{name}.json',width=page.width,height=page.height,sha256=digest((OUT/(name+'.webp')).read_bytes())))
for i,(t,c) in enumerate(zip(timing,cal['renders'])):
 rendered=Image.open(WORK/'renders'/f'{i:03}.png').convert('RGBA');assert rendered.size==(1024,640)
 # Freestyle can retain RGB beneath alpha zero. Canonicalize only invisible
 # pixels before hashing; every nonzero-alpha edge pixel remains byte-exact.
 image=Image.new('RGBA',rendered.size);image.paste(rendered,(0,0),rendered.getchannel('A').point(lambda a:255 if a else 0))
 assert image.getchannel('A').getextrema()[0]==0,'Transparent background required'
 sha=digest(image.tobytes());assert sha not in hashes,f'Duplicate whole view {i}';hashes.add(sha)
 bounds=image.getchannel('A').getbbox();assert bounds and bounds[0]>0 and bounds[1]>0 and bounds[2]<1024 and bounds[3]<640,'Clipped airframe'
 crop=image.crop(bounds);w,h=crop.size
 if page is None or x+w+2>2048 and y+row_height+2+h+2>2048 or x+w+2<=2048 and y+h+2>2048:
  save_page();page_index+=1;page=Image.new('RGBA',(2048,2048));frames={};x=y=2;row_height=0
 if x+w+2>2048:x=2;y+=row_height+2;row_height=0
 if y+h+2>2048:
  save_page();page_index+=1;page=Image.new('RGBA',(2048,2048));frames={};x=y=2;row_height=0
 name=f'aircraft-cine-{i:03}';page.paste(crop,(x,y));frames[name]={'frame':{'x':x,'y':y,'w':w,'h':h},'rotated':False,'trimmed':True,'spriteSourceSize':{'x':bounds[0],'y':bounds[1],'w':w,'h':h},'sourceSize':{'w':1024,'h':640}}
 restored=Image.new('RGBA',(1024,640));restored.paste(crop,bounds[:2]);assert restored.tobytes()==image.tobytes(),'Transparent trimming changed pixels'
 poses.append(dict(t,id=name,frame=name,page=f'airport43-aircraft-{page_index}',pixelSHA256=sha,bounds=list(bounds),pivot=c['mainGear'],mainGear=c['mainGear'] if t['onGround']!='none' else None,noseGear=c['noseGear'] if t['onGround']=='all' else None))
 x+=w+2;row_height=max(row_height,h)
save_page()
last=poses[-1];exit_x=1920-(last['bounds'][0]-last['pivot'][0])*.51+8
routes={'park':[[1030,580]],'taxi':[[1030,580],[1100,587],[1160,589],[1200,603],[1212,627],[1200,653]],'runway':[[1200,653],[1280,648.5],[1360,644],[1450,639]],'air':[[1450,639],[1550,617],[1660,582],[1770,537],[1900,467],[2060,404],[exit_x,355]]}
manifest=dict(version=1,calibration='06-B',facing='right',scale=.51,frameSize=[1024,640],pages=pages,poses=poses,routes=routes,pavedAreas=[[[700,495],[1480,495],[1465,640],[1110,700],[900,670]],[[0,672],[1920,563],[1920,659],[0,770]]])
(OUT/'flight.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
(AUTHOR/'CALIBRATION.json').write_text(json.dumps(dict(cal,logicalScene=[1920,1080],baseScale=.51,transparentRGB='Only alpha-zero RGB normalized to zero; all visible and antialiased RGBA pixels retained exactly.',routes=routes,poses=[{'id':p['id'],'renderFileSHA256':digest((WORK/'renders'/f'{i:03}.png').read_bytes()),'pixelSHA256':p['pixelSHA256'],'pivot':p['pivot'],'mainGear':p['mainGear'],'noseGear':p['noseGear']} for i,p in enumerate(poses)]),indent=2)+'\n',encoding='utf8')
credits='''A320 de pasajeros ilustrado — MOPzania, fase06-B.
Fuente: IDG-A32X, FlightGear / it0uchpods Design Group.
Copyright (c) Joshua Davidson (it0uchpods) y colaboradores; avisos originales conservados.
https://github.com/FGDATA/IDG-A32X/tree/3764d88a8863f2833706fe3abdc89a8b8307581d
Licencia de la geometría y sus derivados: GNU GPL versión2, reproducida debajo.
Cambios: conversión AC3D a Blender, pintura blanca/azul sin marcas, sombreado ilustrado y contornos,
ajuste geométrico de envergadura y tren bajo carga, rig de giro/rotación/retracción,
104 poses completas y atlas RGBA sin pérdida. Blender es herramienta de autoría; no hay motor3D en el juego.
Fuentes completas y modelo editable en source/aircraft06b/ dentro de la distribución.
Receta e inventario: SOURCE.json, TIMING.json y CALIBRATION.json. Scripts incluidos con las fuentes.

'''
(OUT/'CREDITS-aircraft06b.txt').write_text(credits+(AUTHOR/'source/LICENSE').read_text(encoding='utf8'),encoding='utf8')
print(json.dumps(dict(poses=len(poses),uniquePixelHashes=len(hashes),pages=len(pages),durationMs=sum(p['holdMs'] for p in poses),decodedBytes=sum(p['width']*p['height']*4 for p in pages),bytes=sum((ROOT/'public'/p['image']).stat().st_size for p in pages))))
