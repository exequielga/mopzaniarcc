"""Retire the explicitly audited road-only legacy after a real replacement win."""
from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parent.parent
proof=json.loads((root/'docs/evidencias/road44/final/validation.json').read_text(encoding='utf8'))
world=proof['final']['world']
assert proof['final']['result']['complete'] and world['readyForVictory'] and world['cinema']['complete']
assert len(world['cinema']['displayedFrames'])==45 and len(proof['actions'])==3 and proof['errors']==[]
assert len(world['traffic']['vehicles'])==2 and all(v['complete'] and len(v['drawnFrames'])==12 for v in world['traffic']['vehicles'])
ids={'road-landscape','road-kit','road-machinery'}
def edit(name,changes):
 p=root/name;s=p.read_text(encoding='utf8')
 for old,new in changes:
  assert s.count(old)==1,(name,old);s=s.replace(old,new)
 p.write_text(s,encoding='utf8')
edit('src/world/RuralWorld.ts',[("import{RoadMachinery}from'./RoadMachinery';\n",''),('private readonly ambient:EnvironmentAnimationSystem;private readonly machines:MachinerySystem;private readonly roadMachines:RoadMachinery|undefined;','private readonly ambient:EnvironmentAnimationSystem;private readonly machines:MachinerySystem;'),("  this.roadMachines=mission.environment==='road'?new RoadMachinery(scene,roadY):undefined;\n",''),('  this.roadMachines?.update(this.building??0,this.building===undefined?-1:this.view.stage,reduced);\n','')])
p=root/'src/world/mission-layouts.ts';s=p.read_text(encoding='utf8');a=s.index('export function roadLayout');b=s.index('export function waterLayout');p.write_text(s[:a]+s[b:],encoding='utf8')
edit('scripts/prepare-phase4-art.py',[(" 'road-landscape':(1,1,['band']),'road-kit':(3,3,['subgrade','base','asphalt','markings','rail','sign','house','shelter','verge']),\n",''),(" 'road-machinery':(3,2,['grader','blade','tire','paver','tracks','hopper']),\n",''),("  if name=='road-machinery':box=[(0,0,894,440),(895,0,1395,440),(1396,0,w,440),(0,441,803,h),(804,441,1306,h),(1307,441,w,h)][i]\n",''),(" if name=='road-machinery':frames.extend([dict(name='sprocket-left',x=833,y=661,w=110,h=110),dict(name='sprocket-right',x=1160,y=650,w=125,h=125)])\n",'')])
edit('scripts/compose-phase4-audio.py',[(",'road':[72,79,76,81,79,76,74,67]",''),('3 legacy mission music variations','2 legacy mission music variations'),('airport uses the shared licensed bridge music','road and airport use the shared licensed bridge music')])
p=root/'public/data/phase4-art.json';data=[a for a in json.loads(p.read_text(encoding='utf8')) if a['key'] not in ids];p.write_text(json.dumps(data,indent=2)+'\n',encoding='utf8');(root/'src/phase4-art.ts').write_text('export const PHASE4_ART = '+json.dumps(data,indent=2)+';\n',encoding='utf8')
p=root/'docs/phases/phase4-prompts.json';data=[a for a in json.loads(p.read_text(encoding='utf8')) if a['name'] not in ids];p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for name in ['public/data/asset-manifest.json','docs/assets/ASSET_MANIFEST.json','docs/animation/ASSET_MANIFEST.json']:
 p=root/name;data=json.loads(p.read_text(encoding='utf8'));data['entries']=[a for a in data['entries'] if a['id'] not in ids|{'music-game-road'}];p.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
planned=root/'docs/audit/deletion-plan.json';plan=json.loads(planned.read_text(encoding='utf8'));known={r['path'] for r in plan};retired=[]
targets=[root/'public/assets/production/fase4'/(name+'.'+ext) for name in sorted(ids) for ext in ['png','webp']]+[root/'public/assets/audio/music/game-road.wav',root/'src/world/RoadMachinery.ts']
allowed={(root/'public/assets/production/fase4').resolve(),(root/'public/assets/audio/music').resolve(),(root/'src/world').resolve()}
for target in targets:
 p=target.resolve();assert p.is_relative_to(root) and p.parent in allowed
 assert p.is_file(),p
 record=dict(path=p.relative_to(root).as_posix(),group='road44-replaced',reason='Replaced by the reviewed full-scene road, complete vehicle poses and shared licensed music after a real45-scene/24-pose/3-action win. Runtime, interpolated routes, inventories, authoring and indirect references audited; Water and shared actors retained.',bytes=p.stat().st_size,sha256=hashlib.sha256(p.read_bytes()).hexdigest())
 assert record['path'] not in known
 retired.append(record);plan.append(record)
planned.write_text(json.dumps(plan,indent=2)+'\n',encoding='utf8')
(root/'docs/road44/RETIRED.json').write_text(json.dumps(retired,indent=2)+'\n',encoding='utf8')
for record in retired:(root/record['path']).unlink()
print(json.dumps(dict(files=len(retired),bytes=sum(r['bytes'] for r in retired),proof='actual45-scene/24-pose/3-action win; no injected score or states')))
