"""Retire only the six audited airport-only files, after a real replacement win."""
from pathlib import Path
import json,hashlib
root=Path(__file__).resolve().parent.parent
evidence=root/'docs/evidencias/airport43/runtime/validation.json'
result=json.loads(evidence.read_text(encoding='utf8'))
assert result['final']['world']['readyForVictory'] is True
assert result['final']['world']['cinema']['complete'] is True
assert len(result['final']['world']['aircraft']['drawnFrames'])==20
assert len(result['actions'])==3 and result['errors']==[]
ids={'airport-landscape','airport-kit','aircraft'}
inventory=root/'public/data/phase4-art.json'
items=json.loads(inventory.read_text(encoding='utf8'));items=[a for a in items if a['key'] not in ids]
inventory.write_text(json.dumps(items,indent=2)+'\n',encoding='utf8')
(root/'src/phase4-art.ts').write_text('export const PHASE4_ART = '+json.dumps(items,indent=2)+';\n',encoding='utf8')
prompts=root/'docs/phases/phase4-prompts.json'
items=json.loads(prompts.read_text(encoding='utf8'));items=[a for a in items if a['name'] not in ids]
prompts.write_text(json.dumps(items,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
for path in ['public/data/asset-manifest.json','docs/assets/ASSET_MANIFEST.json','docs/animation/ASSET_MANIFEST.json']:
 file=root/path;data=json.loads(file.read_text(encoding='utf8'));data['entries']=[a for a in data['entries'] if a['id'] not in ids|{'music-game-airport'}];file.write_text(json.dumps(data,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
planned=root/'docs/audit/deletion-plan.json';plan=json.loads(planned.read_text(encoding='utf8'));known={a['path'] for a in plan};retired=[]
base=(root/'public/assets/production/fase4').resolve()
files=[base/(name+'.'+extension) for name in sorted(ids) for extension in ['png','webp']]+[root/'public/assets/audio/music/game-airport.wav']
for target in files:
 file=target.resolve();assert file.is_relative_to((root/'public').resolve()) and file.parent in [base,(root/'public/assets/audio/music').resolve()]
 if not file.exists():continue
 record=dict(path=file.relative_to(root).as_posix(),group='airport43-replaced',reason='Airport4.3 replaces the exclusive modular art with full scenes/whole aircraft poses and replaces legacy airport music with the existing shared licensed track; loaders, manifests, interpolated routes and authoring audited.',bytes=file.stat().st_size,sha256=hashlib.sha256(file.read_bytes()).hexdigest())
 if record['path'] not in known:plan.append(record)
 retired.append(record)
planned.write_text(json.dumps(plan,indent=2)+'\n',encoding='utf8')
for record in retired:(root/record['path']).unlink()
if retired:(root/'docs/airport43/RETIRED.json').write_text(json.dumps(retired,indent=2)+'\n',encoding='utf8')
print(json.dumps(dict(files=len(retired),bytes=sum(r['bytes'] for r in retired))))
