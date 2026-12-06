"""Read-only color/road-width probe for visual calibration, never edits artwork."""
from PIL import Image
import numpy as np
from itertools import groupby
a=np.array(Image.open('art-source/road44/key-7.png').convert('RGB'))
for x in [50,75,100,125,145,190,250,300,380,520,650,760,920,1000,1160,1250,1370,1440,1480,1520,1580]:
 rgb=a[:,x].astype(float)
 ys=np.flatnonzero((abs(rgb[:,0]-rgb[:,1])<28)&(abs(rgb[:,1]-rgb[:,2])<28)&(rgb[:,0]>30)&(rgb[:,0]<170)&(np.arange(a.shape[0])>410)&(np.arange(a.shape[0])<700))
 groups=[]
 for _,g in groupby(enumerate(ys),lambda p:p[1]-p[0]):
  group=[int(p[1]) for p in g]
  if len(group)>12:groups.append((group[0],group[-1]))
 print(x,groups)
