"""Heuristic review candidates only. Consecutive animation poses are preserved."""
from pathlib import Path
from PIL import Image
import json
rows=[]
for base in ['art-source','public/assets/characters/hormigon/frames']:
    for p in Path(base).rglob('*.png'):
        im=Image.open(p).convert('L').resize((9,8))
        a=list(im.getdata())
        h=sum(int(a[y*9+x]>a[y*9+x+1])<<(y*8+x) for y in range(8) for x in range(8))
        rows.append((p.as_posix(),h))
pairs=[]
for i,(p,h) in enumerate(rows):
    for q,k in rows[i+1:]:
        distance=(h^k).bit_count()
        if distance<=2:pairs.append(dict(a=p,b=q,distance=distance))
Path('docs/audit/similarity.json').write_text(json.dumps(dict(method='8x8 horizontal difference hash; candidates only, never deletion authority',images=len(rows),candidatePairs=len(pairs),samplePairs=pairs[:100]),indent=2))
print(len(rows),'images;',len(pairs),'review candidates; no deletions')
