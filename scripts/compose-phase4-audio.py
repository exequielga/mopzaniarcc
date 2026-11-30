"""Original mission variations and power-up cues. No external recordings or music."""
from pathlib import Path
import math,random,wave,struct
RATE=22050;root=Path('public/assets/audio')
def save(path,a):
 peak=max(.01,max(abs(x)for x in a))
 with wave.open(str(path),'wb')as f:f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(b''.join(struct.pack('<h',round(x/peak*18500))for x in a))
def note(a,start,n,length=.25,gain=.14):
 for j in range(round(length*RATE)):
  i=round(start*RATE)+j
  if i>=len(a):break
  t=j/RATE;freq=440*2**((n-69)/12);env=min(1,t/.008)*min(1,(length-t)/.025)*math.exp(-5*t)
  a[i]+=env*gain*(math.sin(2*math.pi*freq*t)+.18*math.sin(4*math.pi*freq*t))
for name,melody in {'bridge':[72,76,79,76,74,77,81,79],'road':[72,79,76,81,79,76,74,67],'water':[76,79,84,79,77,74,72,76],'airport':[79,81,84,88,84,81,79,76]}.items():
 beat=60/116;a=[0.]*(round(16*beat*RATE))
 for i in range(16):
  note(a,i*beat,melody[i%8],.36,.14);note(a,i*beat,[48,53,55,48][i//4],.4,.12)
  if i%2:note(a,i*beat+.25,91,.08,.018)
 save(root/'music'/('game-'+name+'.wav'),a)
for name,notes in {'power-magnet':[72,79,84,79],'power-slow':[84,79,76,72],'power-double':[79,84,88,91],'power-shield':[60,67,72,79],'shield-impact':[48,60,79],'star-rain':[84,88,91,96],'super-combo':[72,79,84,88,91]}.items():
 a=[0.]*(round((len(notes)*.075+.3)*RATE))
 for i,n in enumerate(notes):note(a,i*.075,n,.22,.18)
 save(root/'sfx'/(name+'.wav'),a)
rng=random.Random(971);a=[];filtered=0
for j in range(RATE*4):
 filtered=.97*filtered+.03*(rng.random()*2-1);t=j/RATE;a.append(filtered*(.55+.1*math.sin(t*math.pi))*min(1,t/.1,(4-t)/.1))
save(root/'sfx'/'wind.wav',a)
print('4 mission music variations, 7 power/event cues, wind ambience; original PCM mono22050Hz')
