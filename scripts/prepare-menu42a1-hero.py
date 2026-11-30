"""Register whole high-resolution mascot drawings, preserving all source PNGs."""
from pathlib import Path
import hashlib,json
import numpy as np
from PIL import Image,ImageDraw
out=Path('public/assets/menu42a1');out.mkdir(parents=True,exist_ok=True)
doc=Path('docs/reconstruction/menu-4-2a-1');manifest=json.loads(Path('public/assets/menu42a/manifest.json').read_text(encoding='utf-8'))
manifest['frames']=[f for f in manifest['frames'] if not f['key'].startswith('hormigon-')]
manifest['pages']=[p for p in manifest['pages'] if not p['key'].startswith('menu42-hormigon-')]
def bounds(im):return im.getchannel('A').point(lambda a:255 if a>32 else 0).getbbox()
def helmet(im):
 a=np.array(im);box=bounds(im);mask=(a[:,:,3]>180)&(a[:,:,:3].min(axis=2)>156)&(np.ptp(a[:,:,:3].astype(int),axis=2)<65);mask[int(box[1]+(box[3]-box[1])*.58):]=False;best=[]
 for sy,sx in zip(*np.where(mask)):
  if not mask[sy,sx]:continue
  stack=[(int(sx),int(sy))];mask[sy,sx]=False;comp=[]
  while stack:
   x,y=stack.pop();comp.append((x,y))
   for nx,ny in [(x-1,y),(x+1,y),(x,y-1),(x,y+1)]:
    if 0<=nx<mask.shape[1] and 0<=ny<mask.shape[0] and mask[ny,nx]:mask[ny,nx]=False;stack.append((nx,ny))
  if len(comp)>len(best):best=comp
 assert len(best)>100;xs,ys=zip(*best);return[min(xs),min(ys),max(xs)+1,max(ys)+1]
sources=[];all_frames=[]
for name,groups,fps,repeat in [('idle',3,7,-1),('wave',4,10,0),('invite',3,9,0),('celebrate',3,10,0)]:
 frames=[];key='menu42-hormigon-'+name
 for group in range(groups):
  path=Path(f'art-source/menu42a1/{name}-{group}.png');sheet=Image.open(path).convert('RGBA');sources.append({'path':path.as_posix(),'nativeSize':list(sheet.size),'sha256':hashlib.sha256(path.read_bytes()).hexdigest()})
  for j in range(4):
   im=sheet.crop((round(j%2*sheet.width/2),round(j//2*sheet.height/2),round((j%2+1)*sheet.width/2),round((j//2+1)*sheet.height/2)));a=np.array(im);a[a[:,:,3]<=12]=0;im=Image.fromarray(a);b=bounds(im);h=helmet(im);scale=210/(h[2]-h[0]);alpha=np.array(im.getchannel('A'));ys,xs=np.where((alpha>128)&(np.indices(alpha.shape)[0]>=b[3]-18));center=(int(xs.min())+int(xs.max()))/2
   resized=im.resize((round(im.width*scale),round(im.height*scale)),Image.Resampling.LANCZOS);dest=Image.new('RGBA',(512,512));offset=[round(256-center*scale),round(490-b[3]*scale)];dest.alpha_composite(resized,tuple(offset));visible=bounds(dest);assert visible and min(visible)>0 and visible[2]<512 and visible[3]<=491,(name,group,j,visible)
   meta={'key':f'hormigon-{name}-{len(frames):02}','page':key,'visibleBounds':list(visible),'sha256':hashlib.sha256(dest.tobytes()).hexdigest(),'source':path.as_posix(),'sourceCell':j,'sourceBounds':list(b),'helmetBounds':h,'registrationScale':scale,'registrationOffset':offset,'baseline':490}
   frames.append((dest,meta));all_frames.append(meta)
 page=Image.new('RGBA',(2048,((len(frames)+3)//4)*512));entries={};review=Image.new('RGB',(1200,((len(frames)+3)//4)*420),'#bad8b0');draw=ImageDraw.Draw(review)
 for i,(im,meta) in enumerate(frames):
  x=i%4*512;y=i//4*512;page.alpha_composite(im,(x,y));entries[meta['key']]={'frame':{'x':x,'y':y,'w':512,'h':512},'rotated':False,'trimmed':False,'spriteSourceSize':{'x':0,'y':0,'w':512,'h':512},'sourceSize':{'w':512,'h':512}}
  thumb=im.resize((400,400),Image.Resampling.LANCZOS);thumb.thumbnail((290,395));review.paste(thumb,(i%4*300+(300-thumb.width)//2,i//4*420),thumb);draw.text((i%4*300+8,i//4*420+402),meta['key'],fill='#073b42')
 filename='hormigon-'+name;page.save(out/(filename+'.webp'),lossless=True,method=6);(out/(filename+'.json')).write_text(json.dumps({'frames':entries,'meta':{'image':filename+'.webp','size':{'w':page.width,'h':page.height},'scale':'1'}},indent=2),encoding='utf-8');review.save(doc/f'contact-{filename}.jpg',quality=94)
 manifest['pages'].append({'key':key,'image':f'assets/menu42a1/{filename}.webp','data':f'assets/menu42a1/{filename}.json','width':page.width,'height':page.height,'bytes':(out/(filename+'.webp')).stat().st_size})
 manifest['clips'][name]={'page':key,'frames':[m['key'] for _,m in frames],'fps':fps,'repeat':repeat,'frameSize':[512,512]}
manifest['frames']+=all_frames
manifest['hormigonScale'].update(frameSize=[512,512],baseline=490,targetLogicalVisibleHeight=400,correction='4.2-A.1 high-resolution whole redraws; constant uniform scale against real idle alpha bounds, foot baseline490; original sheets preserved')
for f in ['public/assets/menu42a/manifest.json','src/menu/manifest.generated.json']:Path(f).write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(doc/'SOURCE_IMAGES.json').write_text(json.dumps({'method':'Integrated ImageGen, full-frame regeneration only; no character parts assembled; all13 original PNGs preserved','sources':sources,'frames':len(all_frames)},indent=2),encoding='utf-8')
idle=[f['visibleBounds'][3]-f['visibleBounds'][1] for f in all_frames if 'idle' in f['key']];s=400/max(idle);print(json.dumps({'frames':len(all_frames),'scale':s,'visibleRange':[min((f['visibleBounds'][3]-f['visibleBounds'][1])*s for f in all_frames),max((f['visibleBounds'][3]-f['visibleBounds'][1])*s for f in all_frames)],'nativeHeightRange':[min(f['sourceBounds'][3]-f['sourceBounds'][1] for f in all_frames),max(f['sourceBounds'][3]-f['sourceBounds'][1] for f in all_frames)]}))
