"""Read-only pixel measurements of whole-scene candidates; never changes art."""
from pathlib import Path
import json
import numpy as np
from PIL import Image
root=Path('art-source/bridge42b1/cinema');ref=np.array(Image.open(root/'key-01-foundations.png').convert('RGB')).astype('int16')
def concrete(a):
 r,g,b=a[:,:,0],a[:,:,1],a[:,:,2];return (r>125)&(abs(r-g)<45)&(abs(g-b)<55)&(b<220)
records=[]
for path in sorted((root/'frames').glob('frame-*.png')):
 im=Image.open(path).convert('RGB');a=np.array(im.resize((1672,941),Image.Resampling.LANCZOS)).astype('int16');number=int(path.stem.split('-')[-1]);offsets=[]
 if number>=7:
  for x0,x1 in [(575,680),(780,885)]:
   template=concrete(ref[560:587,x0:x1]);best=(-1,None,None)
   for dy in range(-15,16):
    for dx in range(-24,25):
     current=concrete(a[560+dy:587+dy,x0+dx:x1+dx]);score=float(2*(template&current).sum()/(template.sum()+current.sum()+1));
     if score>best[0]:best=(score,dx,dy)
   offsets.append({'overlapScore':round(best[0],3),'dx':best[1],'dy':best[2]})
 roi=a[590:720,1300:1650];dark=(roi.max(axis=2)-roi.min(axis=2)<32)&(roi[:,:,0]<145);counts=dark.sum(axis=1);ys=np.where(counts>=60)[0];support=int(ys[-1]+590) if len(ys) else None
 records.append({'frame':number,'nativeSourceSize':list(im.size),'footingOffsetsFromMaster':offsets,'excavatorSupportY':support})
out=Path('docs/reconstruction/bridge-4-2b-1/CINEMA_PIXEL_MEASUREMENTS.json');out.write_text(json.dumps({'method':'Read-only color/template matching; heuristic observations, not structural or artistic approval','frames':records},indent=2),encoding='utf-8');print(json.dumps(records[-4:]))
