"""Compare real browser pixels inside authored background regions, separately
from the independent cloud/bird/actor animations. Never generates game art.
"""
from pathlib import Path
from hashlib import sha256
import sys,json
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'.cache/python-tools'))
from PIL import Image,ImageChops
out=ROOT/'docs/evidencias/06b/living'
results=[]
for site in ['bridge','road','water','airport']:
    report=json.loads((out/(site+'.json')).read_text())
    rows=[]
    for phase,suffixes in [('collection',('-a.png','-b.png')),('celebration',('-final.png','-final-b.png'))]:
        a=Image.open(out/(site+suffixes[0])).convert('RGB');b=Image.open(out/(site+suffixes[1])).convert('RGB')
        difference=ImageChops.difference(a,b)
        for region in report['final']['world']['worksite']['polish']['livingWorld']['artwork']['regions']:
            x,y,w,h=region['rect'];box=(round(x*a.width/1920),round(y*a.height/1080),round((x+w)*a.width/1920),round((y+h)*a.height/1080))
            samples=list(a.crop(box).getdata());diffs=list(difference.crop(box).getdata());material=[]
            for index,(rgb,delta) in enumerate(zip(samples,diffs)):
                r,g,blue=rgb
                selected=(g-r>10 and blue-r>8) if region['kind']=='water' else (r-blue>30 or blue-r>76 and blue-g>92 and g<128) if region['kind']=='fabric' else (g-r>8 and g-blue>8)
                if selected and region['kind']=='water':
                    world_x=(box[0]+index%(box[2]-box[0]))*1920/a.width;world_y=(box[1]+index//(box[2]-box[0]))*1080/a.height
                    selected=abs(world_y-(780-world_x*.223))<105-world_x*.065
                if selected:material.append(delta)
            changed=sum(max(v)>=5 for v in material)
            rows.append(dict(phase=phase,id=region['id'],kind=region['kind'],materialPixels=len(material),changedPixels=changed,meanMaxChannelDifference=round(sum(max(v) for v in material)/max(1,len(material)),3)))
    fps=sorted(s['fps'] for s in report['samples'])
    video=out/(site+'.webm')
    results.append(dict(site=site,seconds=report['video']['durationMs']/1000,videoSHA256=sha256(video.read_bytes()).hexdigest(),videoBytes=video.stat().st_size,engineFPSMedian=fps[len(fps)//2],engineFPSP10=fps[int(len(fps)*.1)],regions=rows,pauseVerified=any(m['phase']=='pause verified' for m in report['markers']),errors=report['errors']))
(out/'MEASUREMENTS.json').write_text(json.dumps(dict(method='Actual1280x720 browser screenshot pairs750ms apart during collection and celebration; differences restricted to authored rect/materials and river corridor. Blue fabric excludes sky as in the rendering mask. A missing flag has no required movement in its empty initial painting. Other animations may cross a region, so these are observations, not an isolated GPU benchmark.',results=results),indent=2)+'\n')
print(json.dumps(results))
