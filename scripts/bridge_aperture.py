"""Measure the visible basket interior, never the hands or front weave.

Coordinates are in the registered 384px whole-entity frame. A sustained central
brown band rejects isolated hand/back-rim contours. Five highlighted interiors
were measured explicitly from enlarged production frames rather than guessed.
This only writes collider/occlusion metadata; it never draws basket pixels.
"""
import numpy as np

MANUAL={
 'hero-left-transitions-06':{'x':174,'y':276.5,'width':58,'height':12},
 'hero-left-transitions-08':{'x':174,'y':275.5,'width':58,'height':12},
 'hero-celebrate-03':{'x':190,'y':293,'width':72,'height':12},
 'hero-celebrate-06':{'x':192,'y':292.5,'width':74,'height':12},
 'hero-celebrate-09':{'x':191,'y':297,'width':72,'height':12},
}
# Enlarged-frame review identified a forearm/vest band above the mouth in these
# poses. Use the next sustained interior band, rather than accepting that line.
SECOND_BAND={'hero-run-right-00','hero-celebrate-00','hero-celebrate-12'}|{f'hero-transitions-{i:02}'for i in [1,2,3,4,5,7,9,10,12,13,15,16]}

def measure_aperture(image,bounds,rough_center,key):
    if key in MANUAL:return dict(MANUAL[key]),{'method':'manual enlarged-frame measurement','frame':key}
    a=np.array(image);yy,xx=np.indices(a.shape[:2]);low=round(bounds[1]+(bounds[3]-bounds[1])*.58);high=round(bounds[1]+(bounds[3]-bounds[1])*.82)
    mask=(a[:,:,3]>180)&(a[:,:,0]>45)&(a[:,:,0]<150)&(a[:,:,1]<105)&(a[:,:,2]<70)&(yy>=low)&(yy<=high)&(xx>rough_center-40)&(xx<rough_center+40)
    counts=mask.sum(axis=1);start=None;bands=[]
    for y in range(low,high+2):
        ok=y<=high and counts[y]>=20
        if ok and start is None:start=y
        elif not ok and start is not None:
            if y-start>=5:bands.append((start,y-1))
            start=None
    selected=1 if key in SECOND_BAND else 0
    assert len(bands)>selected,('Interior needs manual review',key,bands)
    band=bands[selected]
    xs=np.where(mask[band[0]:band[1]+1].any(axis=0))[0];left,right=int(xs.min()),int(xs.max())
    result={'x':(left+right)/2,'y':(band[0]+band[1])/2,'width':right-left,'height':max(10,min(18,band[1]-band[0]+4))}
    i=int(key.rsplit('-',1)[1]);side=None
    if key.startswith('hero-run-right-')or key.startswith('hero-transitions-')and i in [1,2,3,4,5,6,7,8,9,10,12,13]:side='left'
    elif key.startswith('hero-run-left-')or key.startswith('hero-left-transitions-')and 1<=i<=9 or key.startswith('hero-transitions-')and i in [15,16,17]:side='right'
    if side=='left':result['x']+=6;result['width']-=12
    elif side=='right':result['x']-=8;result['width']-=16
    return result,{'method':'sustained interior band, enlarged-frame review and visible hand occlusion','band':list(band),'candidateBand':selected,'occludedSide':side}
