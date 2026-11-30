from pathlib import Path
import json,zipfile
def decode(v):
 if not isinstance(v,dict):return v
 if'o'in v:return {p['k']:decode(p['v'])for p in v['o']}
 if'a'in v:return [decode(p)for p in v['a']]
 for k in ['s','n','b','v']:
  if k in v:return v[k]
 return None
for p in Path('test-results').rglob('trace.zip'):
 z=zipfile.ZipFile(p);data=[]
 for n in z.namelist():
  if not n.endswith('.trace'):continue
  for l in z.read(n).decode('utf-8').splitlines():
   o=json.loads(l)
   if o.get('type')=='after':
    r=decode(o.get('result',{}).get('value',{}))
    if isinstance(r,dict)and'missionState'in r:data.append({k:r.get(k)for k in['state','missionState','elapsed','timing']})
 print(p.parent.name,data[:3],data[-10:])
