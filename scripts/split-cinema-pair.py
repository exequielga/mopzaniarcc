"""Extract complete scene panels and discard contact-sheet white gutters only."""
from pathlib import Path
import sys,json,hashlib
import numpy as np
from PIL import Image
number=int(sys.argv[1]);assert 1<=number<=28
root=Path('art-source/bridge42b1/cinema');source=root/f'sequence-{number:02d}.png';im=Image.open(source).convert('RGB');frames=root/'frames';frames.mkdir(exist_ok=True);records=[]
for i in range(2):
 part=im.crop((0,i*im.height//2,im.width,(i+1)*im.height//2));a=np.array(part);ink=(a.min(axis=2)<242);rows=np.where(ink.mean(axis=1)>.015)[0];cols=np.where(ink.mean(axis=0)>.015)[0];assert len(rows) and len(cols);box=(int(cols[0]),int(rows[0]),int(cols[-1]+1),int(rows[-1]+1));part=part.crop(box);assert abs(part.width/part.height-16/9)<.045,(number,i,part.size)
 target=frames/f'frame-{(number-1)*2+i+1:03d}.png';part.save(target);records.append({'source':source.as_posix(),'panel':i,'cropWithinPanel':list(box),'path':target.as_posix(),'nativeSize':list(part.size),'sha256':hashlib.sha256(target.read_bytes()).hexdigest()})
 if i==1:part.save(root/f'sequence-{number:02d}-last.png')
doc=Path('docs/reconstruction/bridge-4-2b-1');(doc/f'SPLIT_SEQUENCE_{number:02d}.json').write_text(json.dumps(records,indent=2),encoding='utf-8');print(json.dumps({'pair':number,'completeFrames':[r['nativeSize']for r in records]}))
