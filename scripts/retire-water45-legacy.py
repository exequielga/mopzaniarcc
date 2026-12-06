"""Retire only audited Water legacy, after a real replacement win; idempotent."""
from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parent.parent
read=lambda p:json.loads(p.read_text(encoding='utf-8-sig'))
def write(p,data):p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
proof=read(root/'docs/evidencias/water45/dev/validation.json');final=proof['final'];world=final['world']
assert final['result']['complete'] and final['elapsed']==60000 and world['readyForVictory']
assert world['cinema']['complete'] and len(world['cinema']['displayedFrames'])==60
assert world['ceremony']['complete'] and world['ceremony']['flowStopped']
assert [len(a['drawnFrames']) for a in world['ceremony']['actors']]==[84,21,12]
assert len(proof['actions'])==3 and proof['errors']==[]
ids={'water-landscape','water-kit'}
record_path=root/'docs/water45/RETIRED.json'
if record_path.exists():
 records=read(record_path)
 assert all(not(root/r['path']).exists() for r in records)
 print('Already retired; proof and absent paths verified.');raise SystemExit()
def edit(name,changes):
 p=root/name;s=p.read_text(encoding='utf8')
 for old,new in changes:
  assert s.count(old)==1,(name,old);s=s.replace(old,new)
 p.write_text(s,encoding='utf8')
# Consumers, interpolated paths and generators were audited before these edits.
edit('scripts/prepare-phase4-art.py',[(" 'water-landscape':(1,1,['band']),'water-kit':(3,3,['pipe','elbow','tee','pump','foundation','leg','tank','platform','valve']),\n",''),("  if name=='water-kit':\n   xs=[4,458,855,w];ys=[4,370,814,h];box=(xs[i%3],ys[i//3],xs[i%3+1]-5,ys[i//3+1]-5)\n",''),(" if name=='water-kit':frames.append(dict(name='valve-wheel',x=962,y=874,w=190,h=80))\n",'')])
edit('scripts/compose-phase4-audio.py',[(",'water':[76,79,84,79,77,74,72,76]",''),('2 legacy mission music variations','1 legacy mission music variation'),('road and airport use','road, airport and water use')])
p=root/'public/data/phase4-art.json';data=[a for a in read(p) if a['key'] not in ids];write(p,data)
(root/'src/phase4-art.ts').write_text('export const PHASE4_ART = '+json.dumps(data,indent=2)+';\n',encoding='utf8')
p=root/'docs/phases/phase4-prompts.json';write(p,[a for a in read(p) if a['name'] not in ids])
targets=['public/assets/production/fase4/'+name+'.'+ext for name in sorted(ids) for ext in ['png','webp']]
targets+=['public/assets/audio/music/game-water.wav','src/world/RuralWorld.ts','src/world/ModularView.ts','src/world/mission-layouts.ts']
records=[]
for relative in targets:
 p=(root/relative).resolve();assert p.is_relative_to(root) and p.is_file(),p
 records.append(dict(path=relative,group='water45-replaced',bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest(),reason='Water-only legacy replaced after a real60-second/60-scene/117-actor/three-action win. Loaders, manifests, interpolated routes, generators, tests and indirect references audited. Shared and uncertain resources retained.'))
planned=root/'docs/audit/deletion-plan.json';plan=read(planned);known={r['path'] for r in plan}
assert not known.intersection(targets)
write(planned,plan+records);write(record_path,records)
for r in records:(root/r['path']).unlink()
print(json.dumps(dict(files=len(records),bytes=sum(r['bytes'] for r in records),proof='ordinary real-time play, no injected score/state')))
