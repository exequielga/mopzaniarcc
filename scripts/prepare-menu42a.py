"""Technical extraction/registration/atlas packing of complete ImageGen entities.

No anatomy is drawn or assembled here. Original PNGs remain in art-source/menu42a.
Requires Pillow and numpy in the authoring environment, never in the browser.
"""
from pathlib import Path
import json, hashlib
import numpy as np
from PIL import Image, ImageDraw

SOURCE = Path('art-source/menu42a')
OUT = Path('public/assets/menu42a')
DOC = Path('docs/reconstruction/menu-4-2a/implementation')
OUT.mkdir(parents=True, exist_ok=True)
DOC.mkdir(parents=True, exist_ok=True)
manifest = {'version': 1, 'origin': 'ImageGen integrated; complete entities', 'pages': [], 'clips': {}, 'images': {}, 'frames': []}

def clean(im):
    a = np.array(im.convert('RGBA'))
    # The generator leaves invisible RGB fringe at alpha=1. Remove near-zero alpha
    # before bounds measurement; retain real antialiasing and original source.
    a[a[:, :, 3] <= 12] = 0
    return Image.fromarray(a)

def bbox(im):
    return im.getchannel('A').point(lambda a: 255 if a > 32 else 0).getbbox()

def largest_component(mask):
    mask=mask.copy()
    best=[]
    for sy,sx in zip(*np.where(mask)):
        if not mask[sy,sx]:continue
        stack=[(int(sx),int(sy))]
        mask[sy,sx]=False
        comp=[]
        while stack:
            x,y=stack.pop()
            comp.append((x,y))
            for nx,ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
                if 0<=nx<mask.shape[1] and 0<=ny<mask.shape[0] and mask[ny,nx]:
                    mask[ny,nx]=False
                    stack.append((nx,ny))
        if len(comp)>len(best):best=comp
    return best

def white_helmet(im):
    a = np.array(im)
    b = bbox(im)
    assert b
    ylimit = int(b[1] + (b[3] - b[1]) * .58)
    mask = (a[:, :, 3] > 180) & (a[:, :, :3].min(axis=2) > 156) & (np.ptp(a[:, :, :3].astype(int), axis=2) < 65)
    mask[ylimit:, :] = False
    best = []
    for sy, sx in zip(*np.where(mask)):
        if not mask[sy, sx]:
            continue
        stack = [(int(sx), int(sy))]
        mask[sy, sx] = False
        component = []
        while stack:
            x, y = stack.pop()
            component.append((x, y))
            for nx, ny in ((x-1,y),(x+1,y),(x,y-1),(x,y+1)):
                if 0 <= ny < mask.shape[0] and 0 <= nx < mask.shape[1] and mask[ny, nx]:
                    mask[ny, nx] = False
                    stack.append((nx, ny))
        if len(component) > len(best):
            best = component
    assert len(best) > 100, 'Helmet not detected'
    xs, ys = zip(*best)
    return [min(xs), min(ys), max(xs)+1, max(ys)+1]

def cells(name, cols, rows):
    im = clean(Image.open(SOURCE / f'{name}.png'))
    return [im.crop((round(c*im.width/cols),round(r*im.height/rows),round((c+1)*im.width/cols),round((r+1)*im.height/rows))) for r in range(rows) for c in range(cols)]

def register_person(im, size, helmet_width, baseline):
    b = bbox(im)
    assert b
    helmet = white_helmet(im)
    scale = helmet_width / (helmet[2]-helmet[0])
    alpha = np.array(im.getchannel('A'))
    foot = np.where((alpha > 128) & (np.indices(alpha.shape)[0] >= b[3]-18))
    foot_center = (int(foot[1].min()) + int(foot[1].max())) / 2
    resized = im.resize((round(im.width*scale),round(im.height*scale)), Image.Resampling.LANCZOS)
    dest = Image.new('RGBA', size)
    offset = (round(size[0]/2-foot_center*scale), round(baseline-b[3]*scale))
    dest.alpha_composite(resized, offset)
    visible = bbox(dest)
    assert visible and visible[0] > 0 and visible[1] > 0 and visible[2] < size[0], (visible, size)
    return dest, {'sourceBounds': list(b), 'helmetBounds': helmet, 'registrationScale': scale, 'registrationOffset': list(offset)}

def register_machine(im, size, target_width, baseline, anchor_right=True):
    b = bbox(im)
    assert b
    # Uniform fit of each complete entity; no mechanical part is separated.
    scale = target_width / (b[2]-b[0])
    if anchor_right:
        a=np.array(im)
        yy,xx=np.indices(a.shape[:2])
        track=(a[:,:,3]>180)&(a[:,:,:3].max(axis=2)<165)&(yy>b[3]-55)&(xx>im.width*.32)
        # Bucket pixels can enter the same horizontal strip while scooping.
        # Register against the connected track body, not those detached pixels.
        points=largest_component(track)
        tx=np.array([p[0] for p in points]);ty=np.array([p[1] for p in points])
        assert len(tx)>100
        scale=310/(int(tx.max())-int(tx.min())+1)
        resized=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS)
        dest=Image.new('RGBA',size)
        x=round(size[0]-12-(int(tx.max())+1)*scale)
        y=round(baseline-(int(ty.max())+1)*scale)
        dest.alpha_composite(resized,(x,y))
        assert bbox(dest)[0]>0 and bbox(dest)[1]>0,(bbox(dest),b)
        return dest,{'sourceBounds':list(b),'trackBounds':[int(tx.min()),int(ty.min()),int(tx.max())+1,int(ty.max())+1],'registrationScale':scale,'registrationOffset':[x,y]}
    crop = im.crop(b)
    dest = Image.new('RGBA', size)
    resized = crop.resize((round(crop.width*scale),round(crop.height*scale)),Image.Resampling.LANCZOS)
    x = size[0]-12-resized.width if anchor_right else (size[0]-resized.width)//2
    y = baseline-resized.height
    dest.alpha_composite(resized,(x,y))
    assert y > 0, (y,b)
    return dest, {'sourceBounds': list(b), 'registrationScale': scale, 'registrationOffset': [x,y]}

def atlas(name, frames, cols, clip_specs):
    w,h = frames[0][0].size
    rows = (len(frames)+cols-1)//cols
    page = Image.new('RGBA',(w*cols,h*rows))
    page_key = f'menu42-{name}'
    entries = {}
    review = Image.new('RGB',(cols*240,rows*280),'#cadfc1')
    draw = ImageDraw.Draw(review)
    for i,(im,meta) in enumerate(frames):
        x,y=(i%cols)*w,(i//cols)*h
        page.alpha_composite(im,(x,y))
        key = f'{name}-{i:02}'
        b = bbox(im)
        entries[key] = {'frame': {'x':x,'y':y,'w':w,'h':h},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':w,'h':h},'sourceSize':{'w':w,'h':h}}
        manifest['frames'].append({'key': key,'page':page_key,'visibleBounds':list(b),'sha256':hashlib.sha256(im.tobytes()).hexdigest(),**meta})
        thumb = im.copy()
        thumb.thumbnail((225,245))
        review.paste(thumb,((i%cols)*240+(240-thumb.width)//2,(i//cols)*280+15),thumb)
        draw.text(((i%cols)*240+12,(i//cols)*280+260),key,fill='#123354')
    page.save(OUT/f'{name}.webp',lossless=True,method=6)
    (OUT/f'{name}.json').write_text(json.dumps({'frames':entries,'meta':{'image':name+'.webp','size':{'w':page.width,'h':page.height},'scale':'1'}},indent=2),encoding='utf-8')
    review.save(DOC/f'contact-{name}.jpg',quality=92)
    manifest['pages'].append({'key':page_key,'image':f'assets/menu42a/{name}.webp','data':f'assets/menu42a/{name}.json','width':page.width,'height':page.height,'bytes':(OUT/f'{name}.webp').stat().st_size})
    for clip,(indices,fps,repeat) in clip_specs.items():
        manifest['clips'][clip]={'page':page_key,'frames':[f'{name}-{i:02}' for i in indices],'fps':fps,'repeat':repeat,'frameSize':[w,h]}

for name,rows,fps,repeat in [('idle',3,7,-1),('wave',4,10,0),('invite',3,9,0),('celebrate',3,10,0)]:
    frames=[register_person(im,(384,384),140,365) for im in cells('hormigon-'+name,4,rows)]
    atlas('hormigon-'+name,frames,4,{name:(range(len(frames)),fps,repeat)})

excavator=[register_machine(im,(512,512),486,490) for im in cells('excavator',4,3)]
atlas('excavator',excavator,4,{'dig':(range(12),4,0)})
# The second generated row changed the cab perspective. Preserve it in source,
# but do not load or play these four rejected production candidates.
truck=[register_machine(im,(512,320),480,300,False) for im in cells('truck',4,2)[:4]]
atlas('truck',truck,4,{'drive':(range(4),8,-1)})
workers=[]
for im in cells('workers',3,4):
    b=bbox(im)
    h=white_helmet(im)
    # Equal full human height across the pair, then fixed planted feet. Their
    # different head silhouettes must not determine their relative world scale.
    workers.append(register_person(im,(384,384),(h[2]-h[0])*330/(b[3]-b[1]),365))
atlas('workers',workers,3,{'worker-man':(range(6),2.4,-1),'worker-woman':(range(6,12),2,-1)})

fx=[]
for im in cells('environment',4,3):
    b=bbox(im)
    crop=im.crop(b)
    crop.thumbnail((340,340),Image.Resampling.LANCZOS)
    dest=Image.new('RGBA',(384,384))
    dest.alpha_composite(crop,((384-crop.width)//2,(384-crop.height)//2))
    fx.append((dest,{'sourceBounds':list(b)}))
atlas('environment',fx,4,{'butterfly':(range(4),10,-1),'river':(range(4,8),5,-1)})

for name in ['background','logo']:
    im=Image.open(SOURCE/f'{name}.png')
    if name=='logo':
        im=clean(im)
        im=im.crop(bbox(im))
    im.save(OUT/f'{name}.webp',quality=94,lossless=name=='logo',method=6)
    manifest['images'][name]={'path':f'assets/menu42a/{name}.webp','nativeSourceSize':list(Image.open(SOURCE/f'{name}.png').size),'encodedSize':list(im.size),'upscaled':False}

# Copy the painted foreground bridge pixels as an occlusion layer. Nothing is
# redrawn: the truck goes BEHIND the existing illustrated front rails/deck.
bridge=np.array(Image.open(SOURCE/'background.png').convert('RGBA'))
yy,xx=np.indices(bridge.shape[:2])
rgb=bridge[:,:,:3].astype(float)
neutral=(rgb.max(axis=2)-rgb.min(axis=2))<rgb.max(axis=2)*.27
band=(xx>=370)&(xx<=1437)
rail_top=397-(xx-370)*.044
deck_top=422-(xx-370)*.030
rails=band&(yy>=rail_top-5)&(yy<deck_top)&neutral&(rgb.max(axis=2)>110)
deck=band&(yy>=deck_top)&(yy<495)
bridge[:,:,3]=np.where(rails|deck,255,0).astype('uint8')
Image.fromarray(bridge).save(OUT/'bridge-front.webp',lossless=True,method=6)
manifest['images']['bridge-front']={'path':'assets/menu42a/bridge-front.webp','nativeSourceSize':[bridge.shape[1],bridge.shape[0]],'encodedSize':[bridge.shape[1],bridge.shape[0]],'upscaled':False,'method':'Exact background pixels, foreground occlusion alpha mask; no generated bridge parts'}

for name,im in zip(['play','how','choose','sound'],cells('buttons-v2',2,2)):
    im=im.crop(bbox(im))
    im.save(OUT/f'{name}.webp',lossless=True,method=6)
    manifest['images'][name]={'path':f'assets/menu42a/{name}.webp','encodedSize':list(im.size),'upscaled':False}

manifest['hormigonScale']={'v3ManualVisibleBounds':[180,621,382,870],'v3NativeCanvas':[1672,941],'v3LogicalHeight':249/941*1080,'targetLogicalVisibleHeight':228,'reductionPercent':100*(1-228/(249/941*1080)),'registration':'helmet white-region width140; feet baseline365; whole entity uniform scaling during packing only','automaticOriginalSegmentation':False}
manifest['rejected']=[{'source':'art-source/menu42a/truck.png','cells':[4,5,6,7],'reason':'Cab perspective changes between rows; excluded from runtime atlas'}]
(OUT/'manifest.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(DOC/'ASSETS.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
Path('src/menu/manifest.generated.json').write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
print(json.dumps({'pages':len(manifest['pages']),'frames':len(manifest['frames']),'clips':{k:len(v['frames']) for k,v in manifest['clips'].items()},'hormigonScale':manifest['hormigonScale']},ensure_ascii=False))
