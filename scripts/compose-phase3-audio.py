"""Original deterministic procedural cues and musical variations; no sampled music."""
from pathlib import Path
import math,random,struct,wave
RATE=22050
root=Path('public/assets/audio')
def save(path,a):
 peak=max(max(abs(s)for s in a),.01)
 with wave.open(str(path),'wb')as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(b''.join(struct.pack('<h',round(s/peak*19000))for s in a))
def tone(a,start,duration,note,gain=.15,decay=5):
 for j in range(round(duration*RATE)):
  i=round(start*RATE)+j
  if i>=len(a):break
  t=j/RATE;freq=440*2**((note-69)/12);env=min(1,t/.01)*min(1,(duration-t)/.03)*math.exp(-decay*t)
  a[i]+=gain*env*(math.sin(2*math.pi*freq*t)+.16*math.sin(4*math.pi*freq*t))
for name,notes in {'menu':[72,76,79,81,79,76,74,67], 'construction':[48,55,60,55,53,60,65,60], 'victory':[72,76,79,84,83,79,76,79], 'results':[79,76,72,67,74,77,76,72]}.items():
 beat=.43 if name=='construction'else .52
 a=[0.]*(round(16*beat*RATE))
 for i in range(16):
  tone(a,i*beat,.42,notes[i%8],.18,3 if name=='construction'else 5)
  tone(a,i*beat,.4,[48,53,55,48][i//4],.12,4)
  if name=='construction':tone(a,i*beat+.21,.1,85,.025,12)
 save(root/'music'/(name+'.wav'),a)
cues={'review':[67,72,76],'stamp':[40,48],'install':[48,60,67],'inauguration':[72,76,79,84,88],'record':[79,84,88,91,96],'hoist':[55,57,59],'dig':[36,40],'engine':[35,36]}
for name,notes in cues.items():
 a=[0.]*(round((len(notes)*.085+.3)*RATE))
 for i,n in enumerate(notes):tone(a,i*.085,.25,n,.18,9)
 rng=random.Random(312+len(name))
 if name in ['stamp','dig','install']:
  for j in range(min(len(a),int(.16*RATE))):a[j]+=(rng.random()*2-1)*.15*math.exp(-j/RATE*35)
 save(root/'sfx'/(name+'.wav'),a)
# Periodic, filtered water wash avoids an audible hard loop boundary.
a=[];rng=random.Random(713);filtered=0
for j in range(RATE*4):
 filtered=.94*filtered+.06*(rng.random()*2-1);t=j/RATE
 a.append(filtered*(.5+.15*math.sin(t*math.pi))*min(1,t/.08,(4-t)/.08))
save(root/'sfx'/'water.wav',a)
print('4 original music variations, 8 action cues and water ambience; mono22050Hz, peak below-4dBFS')
