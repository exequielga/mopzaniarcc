"""Face calibration from an existing pose; never changes individual body parts."""
import numpy as np

def face_span(image):
 a=np.asarray(image);box=image.getbbox();assert box
 mask=(a[:,:,0]>170)&(a[:,:,1]>55)&(a[:,:,1]<210)&(a[:,:,2]<110)&(a[:,:,3]>160)
 mask[int(box[1]+(box[3]-box[1])*.67):]=False
 # Keep the largest connected orange region: the face, not a distant hand/antenna.
 remaining=mask.copy();largest=[]
 while remaining.any():
  y,x=np.argwhere(remaining)[0];stack=[(int(y),int(x))];remaining[y,x]=False;points=[]
  while stack:
   y,x=stack.pop();points.append((y,x))
   for ny,nx in [(y-1,x),(y+1,x),(y,x-1),(y,x+1)]:
    if 0<=ny<remaining.shape[0]and 0<=nx<remaining.shape[1]and remaining[ny,nx]:remaining[ny,nx]=False;stack.append((ny,nx))
  if len(points)>len(largest):largest=points
 mask[:]=False
 for y,x in largest:mask[y,x]=True
 ys,xs=np.where(mask)
 # A nose/eye stroke can split a horizontal scanline. The connected face envelope
 # remains stable when resampling moves that stroke by a fraction of a pixel.
 return int(xs.max()-xs.min()+1),int(xs.min()),int(np.median(ys))
