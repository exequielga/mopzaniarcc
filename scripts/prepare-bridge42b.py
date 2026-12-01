"""Technical packing of whole ImageGen entities. Never draws or assembles anatomy.
Sources remain untouched. Uniform helmet registration happens at authoring time;
runtime uses a constant scale. Asset metadata records every transformation.
"""
from pathlib import Path
import ast, json, hashlib
import numpy as np
from PIL import Image, ImageDraw
from bridge_aperture import measure_aperture

ROOT=Path(__file__).resolve().parents[1]
SOURCE=ROOT/'art-source/bridge42b'
OUT=ROOT/'public/assets/bridge42b'
DOC=ROOT/'docs/reconstruction/bridge-4-2b'
OUT.mkdir(parents=True,exist_ok=True)
DOC.mkdir(parents=True,exist_ok=True)
# Reuse only technical helper definitions, never execute the menu build.
tree=ast.parse((ROOT/'scripts/prepare-menu42a.py').read_text(encoding='utf-8'))
for node in tree.body:
    if isinstance(node,ast.FunctionDef) and node.name in ['clean','bbox','largest_component','white_helmet','register_machine']:
        if node.name=='white_helmet':
            for value in ast.walk(node):
                if isinstance(value,ast.Constant):
                    if value.value==156:value.value=100
                    elif value.value==65:value.value=80
                    elif value.value==.58:value.value=.43
        exec(compile(ast.Module(body=[node],type_ignores=[]),'technical-helpers','exec'))
manifest={'version':1,'pages':[],'clips':{},'images':{},'frames':[],'rejected':[]}

def cells(name,cols,rows):
    im=clean(Image.open(SOURCE/(name+'.png')))
    # This generated sheet has uneven rows. Measured transparent gaps preserve
    # the complete feet/antennae; equal-height slicing would cut row-one feet.
    edges=[0,300,588,847,1086] if name=='hero-hit-recover' else [round(r*im.height/rows) for r in range(rows+1)]
    return [im.crop((round(c*im.width/cols),edges[r],round((c+1)*im.width/cols),edges[r+1])) for r in range(rows) for c in range(cols)]

def person(im,key):
    b=bbox(im);h=white_helmet(im)
    scale=96.5/(h[2]-h[0])
    dx=192-(h[0]+h[2])/2*scale
    dy=365-b[3]*scale
    result=Image.new('RGBA',(384,384))
    result.alpha_composite(im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS),(round(dx),round(dy)))
    a=np.array(result);yy,xx=np.indices(a.shape[:2])
    # Dark open interior of the woven basket, below the face. Detect the broad
    # horizontal ellipse, not the narrow vest stripe or mouth above it.
    bounds=bbox(result);low=round(bounds[1]+(bounds[3]-bounds[1])*.58);high=round(bounds[1]+(bounds[3]-bounds[1])*.80)
    mask=(a[:,:,3]>180)&(a[:,:,0]>45)&(a[:,:,0]<120)&(a[:,:,1]<80)&(a[:,:,2]<55)&(yy>low)&(yy<high)&(xx>122)&(xx<262)
    counts=mask.sum(axis=1)
    candidates=np.where(counts>=max(20,counts.max()*.7))[0]
    rim=int(candidates[0])
    xs=np.where(mask[max(low,rim-2):rim+3].any(axis=0))[0]
    assert len(xs)>25,(b,h,rim,counts.max())
    left,right=int(xs.min()),int(xs.max())
    visible=bbox(result);assert visible[0]>0 and visible[1]>0 and visible[2]<384 and visible[3]<384,visible
    opening,measurement=measure_aperture(result,visible,(left+right)/2,key)
    return result,{'sourceBounds':list(b),'helmetBounds':h,'registrationScale':scale,'registrationOffset':[round(dx),round(dy)],'basket':opening,'apertureMeasurement':measurement,'visibleBounds':list(visible)}

def pack(name,images,specs,cols=4):
    w,h=images[0][0].size;rows=(len(images)+cols-1)//cols
    page=Image.new('RGBA',(w*cols,h*rows));entries={}
    review=Image.new('RGB',(cols*320,rows*350),'#bed5ce');draw=ImageDraw.Draw(review)
    for i,(im,meta) in enumerate(images):
        key=f'{name}-{i:02}';x=i%cols*w;y=i//cols*h
        page.alpha_composite(im,(x,y));entries[key]={'frame':{'x':x,'y':y,'w':w,'h':h},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':w,'h':h},'sourceSize':{'w':w,'h':h}}
        manifest['frames'].append({'key':key,'page':'bridge42-'+name,'sha256':hashlib.sha256(im.tobytes()).hexdigest(),**meta})
        thumb=im.copy();thumb.thumbnail((310,310));tx=i%cols*320+(320-thumb.width)//2;ty=i//cols*350
        review.paste(thumb,(tx,ty),thumb)
        if 'basket' in meta:
            q=meta['basket'];s=thumb.width/w;draw.line((tx+(q['x']-q['width']/2)*s,ty+q['y']*s,tx+(q['x']+q['width']/2)*s,ty+q['y']*s),fill='#fa0060',width=2)
        draw.text((i%cols*320+8,ty+325),key,fill='#123354')
    page.save(OUT/(name+'.webp'),lossless=True,method=6)
    atlas_data={'frames':entries,'meta':{'image':name+'.webp','size':{'w':page.width,'h':page.height},'scale':'1'}}
    data_path=f'assets/bridge42b/{name}.json'
    shared=ROOT/f'public/assets/menu42a/{name}.json'
    if name in ['excavator','truck'] and shared.exists() and json.loads(shared.read_text(encoding='utf-8'))==atlas_data:
        data_path=f'assets/menu42a/{name}.json'
    else:
        (OUT/(name+'.json')).write_text(json.dumps(atlas_data,indent=2),encoding='utf-8')
    review.save(DOC/('contact-'+name+'.jpg'),quality=93)
    manifest['pages'].append({'key':'bridge42-'+name,'image':'assets/bridge42b/'+name+'.webp','data':data_path})
    for clip,(indices,fps,repeat) in specs.items():manifest['clips'][clip]={'page':'bridge42-'+name,'frames':[f'{name}-{i:02}' for i in indices],'fps':fps,'repeat':repeat}

for name,cols,rows,specs in [
 ('hero-idle',4,3,{'idle':(range(12),7,-1),'blink':(range(3,8),12,0)}),
 ('hero-run-right',4,3,{'run-right':(range(12),16,-1)}),
 ('hero-run-left',4,3,{'run-left':(range(12),16,-1)}),
 ('hero-catch',4,3,{'catch':(range(12),30,0)}),
 ('hero-special',4,3,{'special':(range(12),30,0)}),
 ('hero-transitions',6,3,{'start':(range(6),24,0),'stop':(range(6,12),24,0),'turn':(range(12,18),28,0),'turn-right':(range(17,11,-1),28,0)}),
 ('hero-left-transitions',6,2,{'start-left':(range(6),24,0),'stop-left':(range(6,12),24,0)}),
 ('hero-hit-recover',4,4,{'hit':(range(8),24,0)}),
 ('hero-recover',4,3,{'recover':(range(8),24,0)}),
 ('hero-celebrate',4,4,{'celebrate':(range(16),16,0)})]:
    source_cells=cells(name,cols,rows)
    if name in ['hero-hit-recover','hero-recover']:source_cells=source_cells[:8]
    # Uniform whole-entity registration corrects generator camera-size drift;
    # the fixed 384px frame and runtime scale never change during playback.
    pack(name,[person(im,f'{name}-{i:02}') for i,im in enumerate(source_cells)],specs,cols)

objects=[]
for i,im in enumerate(cells('objects-spanish',4,4)):
    b=bbox(im);crop=im.crop(b);crop.thumbnail((116,116),Image.Resampling.LANCZOS)
    dest=Image.new('RGBA',(128,128));dest.alpha_composite(crop,((128-crop.width)//2,(128-crop.height)//2))
    objects.append((dest,{'sourceBounds':list(b),'visibleBounds':list(bbox(dest))}))
pack('objects',objects,{})
for name,index in {'profesionales':0,'experiencia':1,'recursos':2,'documentos':3,'banana':4,'calcetin':5,'lata':6,'pez':7,'power-magnet':8,'power-shield':9,'estrella':10,'power-slow':11,'power-double':12}.items():
    objects[index][0].save(OUT/(name+'.webp'),lossless=True)
    manifest['images'][name]={'path':'assets/bridge42b/'+name+'.webp','encodedSize':[128,128],'source':'objects-spanish.png','cell':index}
manifest['items']={'profesionales':0,'experiencia':1,'recursos':2,'documentos':3,'banana':4,'calcetin':5,'lata':6,'pez':7,'power-magnet':8,'power-shield':9,'estrella':10,'power-slow':11,'power-double':12}
ui=clean(Image.open(SOURCE/'ui.png'))
for name,rect in zip(['count3','count2','count1','vamos','pause','gold','blue','board'],[(0,0,.24,.52),(.24,0,.48,.52),(.48,0,.705,.52),(.705,0,1,.52),(0,.52,.205,1),(.205,.52,.485,1),(.485,.52,.755,1),(.755,.52,1,1)]):
    cell=ui.crop(tuple(round(v*(ui.width if i%2==0 else ui.height)) for i,v in enumerate(rect)))
    cell=cell.crop(bbox(cell));cell.save(OUT/(name+'.webp'),lossless=True,method=6)
    manifest['images'][name]={'path':'assets/bridge42b/'+name+'.webp','encodedSize':list(cell.size),'source':'ui.png','sourceCropFractions':list(rect)}
im=Image.open(SOURCE/'background.png');im.save(OUT/'background.webp',quality=95,method=6)
manifest['images']['background']={'path':'assets/bridge42b/background.webp','nativeSize':list(im.size),'upscaled':False}
worker=[]
for im in cells('worker-walk',4,3):
    b=bbox(im);h=white_helmet(im);scale=100/(h[2]-h[0]);dest=Image.new('RGBA',(384,384))
    offset=(round(192-(h[0]+h[2])/2*scale),round(365-b[3]*scale))
    dest.alpha_composite(im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS),offset)
    worker.append((dest,{'sourceBounds':list(b),'registrationScale':scale,'registrationOffset':list(offset),'visibleBounds':list(bbox(dest))}))
pack('worker-walk',worker,{'worker-walk':(range(12),6,-1)})
pack('excavator',[register_machine(im,(512,512),486,490)for im in cells('excavator',4,3)],{'dig':(range(12),4,0)})
pack('truck',[register_machine(im,(512,320),480,300,False)for im in cells('truck',4,2)[:4]],{'drive':(range(4),8,-1)})
# Share the exact accepted menu files, retaining bridge-specific texture keys.
menu=json.loads((ROOT/'public/assets/menu42a/manifest.json').read_text(encoding='utf-8'))
for name in ['workers','environment']:
    manifest['pages'].append({'key':'bridge42-'+name,'image':f'assets/menu42a/{name}.webp','data':f'assets/menu42a/{name}.json'})
    for clip,data in menu['clips'].items():
        if data['page']=='menu42-'+name:manifest['clips'][clip]={**data,'page':'bridge42-'+name}
    for frame in menu['frames']:
        if frame['page']=='menu42-'+name:manifest['frames'].append({**frame,'page':'bridge42-'+name,'reusedSource':f'assets/menu42a/{name}.webp'})
    manifest.setdefault('reusedWholeEntities',[]).append({'source':f'public/assets/menu42a/{name}.webp','reason':'Accepted complete entity, same V3 art direction; no anatomical or mechanical assembly'})
manifest['rejected'].append({'source':'hero-hit-recover.png','cells':[14,15],'reason':'Near-identical terminal recovery holds excluded from the six-frame clip'})
manifest['rejected'].extend([{'source':name,'reason':'Brown alpha haze; never loaded into runtime'}for name in ['hero-recover-v2.png','hero-recover-clean.png']])
manifest['rejected'].extend([{'source':'truck.png','cells':[4,5,6,7],'reason':'Second row changes cab perspective; excluded from atlas'},{'source':'worker-walk-v1.png','reason':'Brown haze and inconsistent folder hand; replaced by v2'}])
manifest['rejected'].extend([{'source':'hero-hit-v2.png','reason':'Curved nose lost in several frames; do not integrate'},{'source':'hero-hit-recover.png','cells':list(range(8,16)),'reason':'Recovery replaced by independent newly drawn sequence'},{'source':'hero-recover.png','cells':[8,9,10,11],'reason':'Unneeded terminal blink/hold poses; not included in production atlas'}])
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(ROOT/'src/bridge42b').mkdir(exist_ok=True)
(ROOT/'src/bridge42b/manifest.generated.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'pages':len(manifest['pages']),'frames':len(manifest['frames']),'clips':list(manifest['clips'])}))
