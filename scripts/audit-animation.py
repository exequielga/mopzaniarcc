"""Measure existing rendered pixels and atlas metadata; does not create or edit artwork."""
from pathlib import Path
from PIL import Image
import numpy as np,json,sys,hashlib
from animation_geometry import face_span
stage=sys.argv[1]if len(sys.argv)>1 else'after'
manifest=json.loads(Path('public/data/animations.json').read_text(encoding='utf-8'))
frames=[]
for f in manifest['frames']:
 clip=f['key'].rsplit('-',1)[0];base=Path('docs/reconstruction/evidence/before/frames')if stage=='before'else Path('public/assets/characters/hormigon/frames');im=Image.open(base/clip/(f['key'].rsplit('-',1)[1]+'.png')).convert('RGBA');a=np.asarray(im);bbox=im.getbbox()
 width,x,y=face_span(im)
 actual_hash=hashlib.sha256(im.tobytes()).hexdigest();expected=f['normalization']['sourceHash']if stage=='before'else f['hash'];assert actual_hash==expected,('Image/metadata mismatch',f['key'])
 frames.append({'key':f['key'],'logical':list(im.size),'bbox':bbox,'faceSpan':width,'faceAnchor':[x+width/2,y],'ground':im.height-20,'pivot':f.get('pivot'),'trim':f.get('trim')if stage!='before'else None,'hash':actual_hash})
clips={}
for name,clip in manifest['clips'].items():
 values=[f for f in frames if f['key']in clip['frames']];widths=[f['faceSpan']for f in values];clips[name]={'frames':len(values),'minFaceSpan':min(widths),'maxFaceSpan':max(widths),'ratio':max(widths)/min(widths),'logicalSizes':sorted(set(tuple(f['logical'])for f in values))}
out={'method':'Width of the largest connected orange face envelope in the upper 67% of drawn alpha bounds, measured in logical pixels; not anatomical or artistic approval.','frames':frames,'clips':clips,'atlasBytes':sum(p['bytes']for p in manifest['pages']),'decodedBytes':sum(p['width']*p['height']*4 for p in manifest['pages'])}
path=Path('docs/reconstruction/evidence')/stage/'animation-audit.json';path.parent.mkdir(parents=True,exist_ok=True);path.write_text(json.dumps(out,indent=2),encoding='utf-8')
for name,c in clips.items():print(f"{name}: {c['minFaceSpan']}..{c['maxFaceSpan']} px, ratio {c['ratio']:.3f}")
