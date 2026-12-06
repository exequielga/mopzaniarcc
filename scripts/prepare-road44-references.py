"""Technical identity crops and measured reference palette; no new artwork."""
from pathlib import Path
from PIL import Image
import json,hashlib
root=Path(__file__).resolve().parent.parent
sources=root/'art-source/road44';doc=root/'docs/road44'
master=Image.open(sources/'master.png').convert('RGB')
rectangles={'bus-reference.png':[510,528,716,640],'car-reference.png':[1135,455,1300,553]}
record=[]
for name,rect in rectangles.items():
 crop=master.crop(rect);crop.save(sources/name)
 record.append(dict(path='art-source/road44/'+name,source='art-source/road44/master.png',rect=rect,pixelsSHA256=hashlib.sha256(crop.tobytes()).hexdigest(),use='Identity reference only; never a runtime vehicle crop'))
palette=[]
for path in ['public/assets/bridge42b1/cinema/frame-044-1cd12b4f2a.webp','art-source/airport43/master.png']:
 image=Image.open(root/path).convert('RGB');quant=image.resize((256,144)).quantize(colors=12);colors=quant.getpalette()
 palette.append(dict(source=path,sha256=hashlib.sha256((root/path).read_bytes()).hexdigest(),colors=[dict(hex='#'+''.join(format(c,'02x') for c in colors[index*3:index*3+3]),samples=count) for count,index in sorted(quant.getcolors(),reverse=True)]))
(doc/'REFERENCES.json').write_text(json.dumps(dict(masterNativeSize=master.size,logicalSize=[1920,1080],masterSHA256=hashlib.sha256((sources/'master.png').read_bytes()).hexdigest(),identityCrops=record,measuredPalettes=palette),indent=2)+'\n',encoding='utf8')
print(json.dumps(dict(native=master.size,crops=len(record),paletteSources=len(palette))))
