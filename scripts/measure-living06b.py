"""Compare real browser pixels inside authored background regions, separately
from the independent cloud/bird/actor animations. Never generates game art.
"""
from pathlib import Path
import sys,json
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'.cache/python-tools'))
from PIL import Image,ImageChops
out=ROOT/'docs/evidencias/06b/living'
results=[]
for site in ['bridge','road','water','airport']:
    report=json.loads((out/(site+'.json')).read_text())
    a=Image.open(out/(site+'-a.png')).convert('RGB');b=Image.open(out/(site+'-b.png')).convert('RGB')
    difference=ImageChops.difference(a,b);rows=[]
    for region in report['final']['world']['worksite']['polish']['livingWorld']['artwork']['regions']:
        x,y,w,h=region['rect'];box=(round(x*a.width/1920),round(y*a.height/1080),round((x+w)*a.width/1920),round((y+h)*a.height/1080))
        samples=list(a.crop(box).getdata());diffs=list(difference.crop(box).getdata());material=[]
        for rgb,delta in zip(samples,diffs):
            r,g,blue=rgb
            selected=(g-r>10 and blue-r>8) if region['kind']=='water' else (r-blue>30 or blue-r>38 and blue-g>12) if region['kind']=='fabric' else (g-r>8 and g-blue>8)
            if selected:material.append(delta)
        changed=sum(max(v)>=5 for v in material)
        rows.append(dict(id=region['id'],kind=region['kind'],materialPixels=len(material),changedPixels=changed,meanMaxChannelDifference=round(sum(max(v) for v in material)/max(1,len(material)),3)))
    fps=sorted(s['fps'] for s in report['samples'])
    results.append(dict(site=site,seconds=report['video']['durationMs']/1000,engineFPSMedian=fps[len(fps)//2],regions=rows,pauseVerified=any(m['phase']=='pause verified' for m in report['markers']),errors=report['errors']))
(out/'MEASUREMENTS.json').write_text(json.dumps(dict(method='Two actual1280x720 browser screenshots750ms apart on the unchanged initial painting; differences restricted to authored rect/materials. Other animations may cross a region, so these are observations, not an isolated GPU benchmark.',results=results),indent=2)+'\n')
print(json.dumps(results))
