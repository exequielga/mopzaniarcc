"""Original short arcade loop and interaction tones; no third-party recordings."""
from pathlib import Path
import math, wave, struct, random

RATE = 22050
root=Path('public/assets/audio')
(root/'music').mkdir(exist_ok=True)
(root/'sfx').mkdir(exist_ok=True)
def write(path, samples):
 peak=max(max(abs(s) for s in samples),.01)
 data=b''.join(struct.pack('<h',round(s/peak*22000)) for s in samples)
 with wave.open(str(path),'wb') as f:
  f.setnchannels(1);f.setsampwidth(2);f.setframerate(RATE);f.writeframes(data)
def freq(note): return 440*2**((note-69)/12)
def add(samples, start, duration, note, gain=.1, voice='bell'):
 offset=round(start*RATE)
 for j in range(round(duration*RATE)):
  i=offset+j
  if i>=len(samples): break
  t=j/RATE
  env=min(1,t/.006)*math.exp(-t*(8 if voice=='bell' else 4))*min(1,(duration-t)/.025)
  f=freq(note)
  tone=math.sin(2*math.pi*f*t)+.25*math.sin(2*math.pi*f*2*t)
  samples[i]+=tone*gain*env

beat=60/116
length=32*beat
samples=[0.]*(round(length*RATE))
# Original melody and bass, in C major; no quoted music.
melody=[72,76,79,76,74,77,81,79,76,79,84,81,79,76,74,67,
        72,74,76,79,77,74,71,74,76,79,81,84,79,76,74,72]
bass=[48,48,53,53,55,55,48,48]
for n,note in enumerate(melody):
 add(samples,n*beat,.37,note,.13)
 if n%2==0:add(samples,n*beat,.40,note-12,.035)
for n in range(32):
 add(samples,n*beat,.42,bass[n//4],.14,'bass')
 add(samples,n*beat+beat/2,.10,91,.018)
 # Light kick/percussion, deterministic synthesis.
 rng=random.Random(n)
 start=round(n*beat*RATE)
 for j in range(round(.10*RATE)):
  t=j/RATE
  samples[start+j]+=.07*math.sin(2*math.pi*(70*t-100*t*t))*math.exp(-t*35)
 if n%2:
  for j in range(round(.06*RATE)):samples[start+j]+=(rng.random()*2-1)*.025*math.exp(-j/RATE*55)
write(root/'music'/'mopzania-loop.wav',samples)
tones={'button':[79,84],'countdown':[72],'go':[72,76,79,84], 'pause':[76,72],
       'resume':[72,79],'finish':[72,76,79,84,88], 'star':[79,84,88,91], 'tick':[84]}
for name,notes in tones.items():
 audio=[0.]*(round((len(notes)*.09+.22)*RATE))
 for i,note in enumerate(notes):add(audio,i*.09,.22,note,.18)
 write(root/'sfx'/(name+'.wav'),audio)
print('Original loop and 8 effects generated, mono 22050 Hz; normalized peak < -3dBFS')
