"""Package the generated, genuinely distinct poses; no synthetic animation frames are drawn.

The source sheets remain untouched. Frames are extracted, aligned by head scale/ground,
and packed with per-frame basket metadata. Sources and isolated PNGs are not runtime loads.
"""
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
import numpy as np
import json, hashlib, math
from animation_geometry import face_span

ROOT = Path('public/assets/characters/hormigon')
DOC = Path('docs/animation')
DOC.mkdir(parents=True, exist_ok=True)
(ROOT / 'atlas').mkdir(exist_ok=True)
progress = json.loads(Path('docs/animation-generation-progress.json').read_text())
grids = {'run': (4,3), 'idle': (4,2), 'blink': (2,2), 'transitions': (4,4),
         'catches': (6,3), 'hit-recover': (4,4), 'celebrate-wave': (5,4),
         'review':(4,3),'stamp':(4,3),'start':(5,2),'watch':(4,2),'clap':(4,3),'jump':(4,3),'trophy':(5,2),
         'powerup-activate':(4,2),'magnet-catch':(5,2),'shield-impact':(4,2),'super-combo':(5,2),'star-catch':(4,2),'record-celebration':(4,3),'mission-complete':(4,3),'tired-idle':(4,2)}
FRAME_W, FRAME_H, BASELINE = 320, 512, 492
frames, clips, rendered = [], {}, []

def source_cell(sheet, index):
    image = Image.open(ROOT / 'source' / (sheet + '.png')).convert('RGBA')
    if sheet in ['record-celebration','mission-complete']:
        rows=([0,424,875,image.height]if sheet=='record-celebration'else[0,435,880,image.height]);row=index//4;col=index%4
        return image.crop((round(col*image.width/4),rows[row],round((col+1)*image.width/4),rows[row+1]))
    if sheet=='magnet-catch':
        bounds=[0,300,580,920,1210,1536]if index<5 else[0,310,640,925,1220,1536]
        return image.crop((bounds[index%5],0 if index<5 else 520,bounds[index%5+1],510 if index<5 else 1024))
    if sheet == 'victory-encourage':
        if index < 18:
            cols, row, col = 6, index // 6, index % 6
            top, bottom = round(row * image.height * .75 / 3), round((row+1) * image.height * .75 / 3)
        else:
            cols, col = 8, index - 18
            top, bottom = round(image.height * .75), image.height
    else:
        cols, rows = grids[sheet]
        col, row = index % cols, index // cols
        top, bottom = round(row * image.height / rows), round((row+1) * image.height / rows)
    return image.crop((round(col * image.width / cols), top, round((col+1) * image.width / cols), bottom))

for spec in progress['specs']:
    name = spec['name']
    phase4=name in ['powerup-activate','magnet-catch','shield-impact','super-combo','star-catch','record-celebration','mission-complete','tired-idle']
    fw,fh,baseline=(480,600,580)if phase4 else(FRAME_W,FRAME_H,BASELINE)
    frame_dir = ROOT / 'frames' / name
    frame_dir.mkdir(parents=True, exist_ok=True)
    clip_frames = []
    contact = Image.new('RGB', (5*224, math.ceil(spec['count']/5)*355), '#12305a')
    draw = ImageDraw.Draw(contact)
    for i in range(spec['count']):
        source = source_cell(spec['sheet'], spec['start'] + i)
        data = np.asarray(source)
        solid = data[:,:,3] > 128
        ys, xs = np.where(solid)
        if not len(xs): raise ValueError(f'Empty frame: {name}/{i}')
        bbox = (max(0,int(xs.min())-2), max(0,int(ys.min())-2), min(source.width,int(xs.max())+3), min(source.height,int(ys.max())+3))
        crop = source.crop(bbox)
        c = np.asarray(crop).astype(np.float32)
        head = (c[:,:,0]>170) & (c[:,:,1]>55) & (c[:,:,1]<210) & (c[:,:,2]<110) & (c[:,:,3]>160)
        head[int(crop.height*.67):,:] = False
        if phase4:
            remaining=head.copy();largest=[]
            while remaining.any():
                hy,hx=np.argwhere(remaining)[0];stack=[(int(hy),int(hx))];remaining[hy,hx]=False;points=[]
                while stack:
                    hy,hx=stack.pop();points.append((hy,hx))
                    for ny,nx in [(hy-1,hx),(hy+1,hx),(hy,hx-1),(hy,hx+1)]:
                        if 0<=ny<remaining.shape[0]and 0<=nx<remaining.shape[1]and remaining[ny,nx]:remaining[ny,nx]=False;stack.append((ny,nx))
                if len(points)>len(largest):largest=points
            if largest:
                head[:]=False
                for hy,hx in largest:head[hy,hx]=True
        widths = [int(np.ptp(np.where(row)[0])) for row in head if np.count_nonzero(row)>10]
        head_width = max(widths) if widths else crop.width*.8
        scale = min(182/max(head_width,1), (524 if name=='record-celebration'else fh-48)/crop.height, (fw-28)/crop.width)
        size = (max(1,round(crop.width*scale)), max(1,round(crop.height*scale)))
        cut = crop.resize(size, Image.Resampling.LANCZOS)
        jump = 0
        if name == 'celebrate': jump = [0,0,0,8,24,32,25,12,0,0,0,0][i]
        if name == 'bonus': jump = [0,0,0,4,15,5,0,0,0,0][i]
        if name == 'victory-jump': jump = [0,0,0,8,28,48,34,18,0,0,0,0][i]
        if name == 'record-celebration': jump=[0,0,0,8,28,44,24,0,0,0,0,0][i]
        if name == 'super-combo': jump=[0,0,0,12,0,0,12,0,0,0][i]
        x, y = (fw-size[0])//2, baseline-size[1]-jump
        canvas = Image.new('RGBA',(fw,fh),(0,0,0,0))
        canvas.alpha_composite(cut,(x,y))
        output = frame_dir / f'{i:03d}.png'
        # Locate warm woven material below the face, then place the hitbox at the open rim.
        arr=np.asarray(cut).astype(np.float32)
        warm=(arr[:,:,0]>100)&(arr[:,:,1]>50)&(arr[:,:,2]<120)&(arr[:,:,3]>160)&(arr[:,:,1]>arr[:,:,0]*.49)&(arr[:,:,1]<arr[:,:,0]*.85)
        warm[:int(size[1]*.69),:]=False
        warm[int(size[1]*.93):,:]=False
        by,bx=np.where(warm)
        if len(bx)>20:
            mouth_y=float(np.percentile(by,10))
            mouth_x=float(np.median(bx))
            mouth_width=max(28,float(np.percentile(bx,95)-np.percentile(bx,5))*.73)
        else:
            mouth_y, mouth_x, mouth_width = size[1]*.80, size[0]*.52, size[0]*.35
        basket={'x': round(x+mouth_x,2),'y':round(y+mouth_y,2),'width':round(mouth_width,2),'height':12}
        post = spec['sheet'] in ['review','stamp','start','watch','clap','jump','trophy','record-celebration','mission-complete','tired-idle']
        if post: basket=None
        index=len(frames)
        atlas=index//16
        slot=index%16
        key=f'{name}-{i:03d}'
        # Normalize existing pixels uniformly, anchored to the face and the logical ground.
        # The connected face envelope excludes disconnected hands, antennae and trophies.
        original_hash=hashlib.sha256(canvas.tobytes()).hexdigest()
        original_path=Path('docs/reconstruction/evidence/before/frames')/name/f'{i:03d}.png';original_path.parent.mkdir(parents=True,exist_ok=True)
        if not original_path.exists():canvas.save(original_path)
        box=canvas.getbbox();assert box
        face_width,face_left,face_y=face_span(canvas);factor=182/face_width
        nx=320-(face_left+face_width/2)*factor;ny=620-baseline*factor
        normalization={'inputWidth':fw,'inputHeight':fh,'scale':factor,'x':nx,'y':ny,'sourceHash':original_hash,'sourceBounds':box,'faceSpan':face_width,'anchor':'face-center / logical ground'}
        canvas=canvas.transform((640,640),Image.Transform.AFFINE,(1/factor,0,-nx/factor,0,1/factor,-ny/factor),resample=Image.Resampling.BICUBIC)
        bounds=canvas.getbbox();assert bounds and bounds[0]>0 and bounds[1]>0 and bounds[2]<640 and bounds[3]<640,(key,bounds)
        if basket:basket={**basket,'x':round(nx+basket['x']*factor,3),'y':round(ny+basket['y']*factor,3),'width':round(basket['width']*factor,3),'height':round(basket['height']*factor,3)}
        canvas.save(output)
        frames.append({'key':key,'atlas':atlas,'x':(slot%4)*FRAME_W,'y':(slot//4)*FRAME_H,
                       'width':640,'height':640,'pivot':{'x':.5,'y':1},'ground':620,'normalization':normalization,
                       'basket':basket,'sourceSheet':spec['sheet'],'sourceIndex':spec['start']+i,
                       'actionAnchor':{'x':round(nx+fw/2*factor,3),'y':round(ny+(y+size[1]*.76)*factor,3)} if post else None,
                       'hash':hashlib.sha256(canvas.tobytes()).hexdigest()})
        rendered.append(canvas)
        clip_frames.append(key)
        thumb=canvas.copy();thumb.thumbnail((200,320),Image.Resampling.LANCZOS)
        pos=((i%5)*224+12,(i//5)*355+12)
        contact.paste(thumb,pos,thumb)
        draw.text((pos[0],pos[1]+322),f'{key} / {spec["fps"]} FPS',fill='#fff8e9')
    contact.save(DOC/f'contact-{name}.jpg',quality=90)
    clips[name]={'frames':clip_frames,'fps':spec['fps'],'loop':spec['loop']}

pages=[];page=Image.new('RGBA',(2048,2048),(0,0,0,0));px=py=row_h=used_w=used_h=0
def save_page():
    path=ROOT/'atlas'/f'hormigon-{len(pages)}.webp';cut=page.crop((0,0,used_w,used_h));cut.save(path,'WEBP',lossless=True,method=6)
    pages.append({'key':f'hormigon-anim-{len(pages)}','path':str(path.relative_to('public')).replace('\\','/'),'width':cut.width,'height':cut.height,'bytes':path.stat().st_size})
for frame,art in zip(frames,rendered):
    bbox=art.getbbox();assert bbox
    left,top,right,bottom=bbox;left=max(0,left-2);top=max(0,top-2);right=min(art.width,right+2);bottom=min(art.height,bottom+2)
    cut=art.crop((left,top,right,bottom));w,h=cut.size
    if px+w+2>2048:px=0;py+=row_h+4;row_h=0
    if py+h+2>2048:
        save_page();page=Image.new('RGBA',(2048,2048),(0,0,0,0));px=py=row_h=used_w=used_h=0
    frame.update(atlas=len(pages),x=px,y=py,trim={'x':left,'y':top,'width':w,'height':h})
    page.alpha_composite(cut,(px,py));used_w=max(used_w,px+w);used_h=max(used_h,py+h);row_h=max(row_h,h);px+=w+4
save_page()
for stale in(ROOT/'atlas').glob('hormigon-*.webp'):
    if int(stale.stem.rsplit('-',1)[1])>=len(pages):stale.unlink()

manifest={'version':1,'frameSize':{'width':640,'height':640},'baseline':620,
          'approval':'Candidate generated poses; artistic/institutional review pending',
          'origin':'Built-in ImageGen using original Hormigón references; deterministic atlas packaging',
          'pages':pages,'clips':clips,'frames':frames}
assert len(frames)==270
assert len(set(frame['hash'] for frame in frames))==270, 'Duplicate animation frames'
Path('public/data/animations.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
(DOC/'FRAME_MANIFEST.json').write_text(json.dumps(manifest,indent=2),encoding='utf-8')
print(f'{len(clips)} clips, {len(frames)} unique real frames, {len(pages)} atlas pages, {sum(p["bytes"] for p in pages):,} encoded bytes')
import subprocess,sys
subprocess.run([sys.executable,str(Path(__file__).with_name('annotate-badges.py'))],check=True)
subprocess.run([sys.executable,str(Path(__file__).with_name('calibrate-baskets.py'))],check=True)
