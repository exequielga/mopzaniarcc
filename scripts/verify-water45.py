"""Read-only pixel/provenance checks; compact ignored evidence, no asset rewriting."""
from pathlib import Path
from PIL import Image
import hashlib,json
root=Path(__file__).resolve().parent.parent
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
sha=lambda b:hashlib.sha256(b).hexdigest()
film=read(root/'public/assets/water45/manifest.json');sources=read(root/'docs/water45/FRAME_SOURCES.json')
pixels=set()
for frame,record in zip(film['frames'],sources['frames'],strict=True):
 native=root/record['source'];public=root/'public'/frame['path']
 assert sha(native.read_bytes())==record['sourceSHA256']
 assert sha(public.read_bytes())==frame['sha256']
 image=Image.open(native).convert('RGB');assert list(image.size)==record['nativeSize']
 expected=image.resize((1920,1080),Image.Resampling.LANCZOS)
 decoded=Image.open(public).convert('RGB');assert decoded.size==expected.size and decoded.tobytes()==expected.tobytes()
 digest=sha(decoded.tobytes());assert digest not in pixels;pixels.add(digest)
assert len(pixels)==60 and sum(f['holdMs'] for f in film['frames'])==11040
ceremony=read(root/'public/assets/water45/ceremony.json');actors=read(root/'docs/water45/ACTOR_SOURCES.json');native_pages=0
for record in actors['records']:
 if 'rgbaPixelExact' not in record:continue
 source=root/record['source'];public=root/'public'/record['published']
 assert sha(source.read_bytes())==record['sourceSHA256'] and sha(public.read_bytes())==record['publishedSHA256']
 a=Image.open(source).convert('RGBA');b=Image.open(public).convert('RGBA')
 assert a.size==b.size and a.tobytes()==b.tobytes();native_pages+=1
drawings=set()
for actor in ceremony['actors']:
 for pose in actor['poses']:
  page=next(p for p in ceremony['pages'] if p['key']==pose['page']);atlas=read(root/'public'/page['data']);f=atlas['frames'][pose['frame']]['frame']
  image=Image.open(root/'public'/page['image']).convert('RGBA').crop((f['x'],f['y'],f['x']+f['w'],f['y']+f['h']))
  digest=sha(image.tobytes());assert digest==pose['sha256'] and digest not in drawings;drawings.add(digest)
assert len(drawings)==117 and native_pages==22
files=list((root/'art-source/water45').glob('*.png'));hashes=[sha(p.read_bytes()) for p in files];assert len(hashes)==len(set(hashes))
audit=read(root/'docs/water45/AUDIT.json')
for record in audit['retainedSources']:assert sha((root/record['path']).read_bytes())==record['sha256'],record['path']
report=dict(fullScenes=60,sceneDurationMs=11040,nativeActorPages=22,uniqueWholeActorDrawings=117,allPixelsExact=True,duplicateSourceFiles=0,preservedPreviousArt=len(audit['retainedSources']),nativeSceneRange=dict(width=[min(r['nativeSize'][0] for r in sources['frames']),max(r['nativeSize'][0] for r in sources['frames'])],height=[min(r['nativeSize'][1] for r in sources['frames']),max(r['nativeSize'][1] for r in sources['frames'])]),approval='Technical integrity only; personal artistic acceptance remains pending')
out=root/'docs/evidencias/water45';out.mkdir(parents=True,exist_ok=True);(out/'integrity.json').write_text(json.dumps(report,indent=2)+'\n',encoding='utf8');print(json.dumps(report))
