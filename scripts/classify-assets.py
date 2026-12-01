"""Combine observed browser paths with reviewed authoring and diagnostic contracts."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent
before=json.loads((root/'docs/audit/asset-hashes.json').read_text())
plan={e['path']:e for e in json.loads((root/'docs/audit/deletion-plan.json').read_text())}
browser=json.loads((root/'docs/audit/browser-before.json').read_text())
observed={'public/'+r['path'].removeprefix('/') for run in browser['results'] for r in run['resources']}
sources={r['source'] for r in json.loads((root/'docs/reconstruction/bridge-4-2b-1/D_MANIFEST_REVIEW.json').read_text())['frames']}
uncertain={'art-source/bridge42b/master-v1.png','art-source/bridge42b/hero-reference.png','art-source/bridge42b/objects.png','art-source/bridge42b1/worker-a-reference.png','art-source/bridge42b1/worker-b-reference.png','public/assets/audio/music/menu.wav'}
out=[]
for f in before:
    path=f['path']
    if path in plan:group,kind,reason=plan[path]['group'],'obsolete-or-duplicate',plan[path]['reason']
    elif path in observed:group,kind,reason='A','direct-or-dynamic','Observed in cold menu/bridge browser network capture; Phaser keys and manifest paths reviewed'
    elif path in sources:group,kind,reason='A','authoring-source','One of the 45 native full scenes selected by the active authoring plan'
    elif path in uncertain:group,kind,reason='D','uncertain-or-reference','Retained authoring/reference or historical inventory entry; removal not justified by runtime absence alone'
    elif path.startswith(('public/assets/characters/hormigon/frames/','public/assets/characters/hormigon/source/')):group,kind,reason='A','authoring-source','Calibration, annotation, packing and source-integrity fixtures; atlas is runtime format'
    elif path.startswith('art-source/'):group,kind,reason='A','authoring-source-or-reference','Retained inputs to prepare-menu/bridge/crew/staging authoring tools or reference provenance'
    elif path.startswith('referencias/'):group,kind,reason='A','original-reference','Official originals and checksum contract'
    else:group,kind,reason='A','indirect-or-diagnostic','Other mission ART tables, asset inventory, integrity tests, diagnostics, atlas metadata, fonts or licenses; not all load on bridge start'
    out.append({'path':path,'group':group,'usage':kind,'reason':reason,'bytes':f['bytes']})
(root/'docs/audit/asset-classification.json').write_text(json.dumps(out,indent=2))
print({g:sum(1 for r in out if r['group']==g) for g in ['A','B','C','D']})
