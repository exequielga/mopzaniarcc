"""Reproducible authoring brief for45 distinct complete paintings, not fake frames."""
from pathlib import Path
import json
root=Path(__file__).resolve().parent.parent;source=root/'art-source/road44'
labels=['El camino por construir','¡Preparemos el camino!','¡Una base firme!','¡Pavimentamos la carretera!','Señales y seguridad','¡Nuestra carretera está lista!','¡Abramos el camino!','¡Las familias estarán más cerca!']
counts=[1,8,8,10,8,3,4,3]
frames=[dict(id='terrain',stage=0,label=labels[0],source='key-0.png',holdMs=300)]
surface=['LEFT QUARTER','LEFT THIRD','LEFT HALF','LEFT TWO THIRDS','LEFT THREE QUARTERS','almost ALL except final far-right bend','ALL']
base='Precise LOCAL progress edit of Image1, the selected end state of THIS construction stage. ONE complete opaque1672x941 scene. Preserve EXACT camera, Andes, sky, tree canopy, school/flag/stone walls, market/houses/greenhouse/gardens, village people identities/positions, lighting and foreground. The entire final road alignment, bends, widths and endpoints NEVER MOVE. Only edit road surface/construction operations described below. Complete coherently drawn machines/workers with correct ground contact; no detached wheels, tracks, blades, tipper boxes or other parts. No Hormigon, UI/text/panels, bus/car traffic, future buildings or reconfigured roads. '
for stage,count in enumerate(counts[1:],1):
 for i in range(1,count):
  id=f's{stage}-{i:02}';fraction=surface[min(i-1,6)]
  if stage==1:
   change=f'Terrain preparation: {fraction} of the exact curved highway corridor is rough graded brown earth; the remaining corridor retains low green terrain/survey stakes, NOT asphalt/paint. Keep a cleared connected work patch beneath the SAME complete excavator/truck. Excavator chassis/tracks stay anchored as target, only attached full arm/bucket works through a coherent digging stroke, pose phase{i}of7. Same orange-cab/yellow-box truck holds a stable entire chassis, tipper advances gradually through a real unloading/lowering pose phase{i}of7; tires touch brown soil. No aggregate, signs or finished barriers.'
  elif stage==2:
   change=f'Base construction: {fraction} of exact curved road corridor has pale compacted gravel; remaining part is rough brown soil, NEVER finished asphalt. SAME complete grader and roller keep their existing supported chassis anchors on a pale base work patch; grader blade/operator steering and roller drum tread/operator poses differ naturally, phase{i}of7. Preserve exact six-wheel grader design and blue cabins. No old excavator/truck parked in greenhouse or foreground; earthworks fleet has left. No highway paint/signs/barriers.'
  elif stage==3:
   fractions=['first left-side bend','left quarter','left third','left half','left two thirds','left three quarters','all except far-right bend','all except final short village approach','ALL']
   position=[(190,515),(310,565),(470,595),(650,615),(830,610),(1010,585),(1180,550),(1370,500),(1120,575)][i-1]
   change=f'Paving: {fractions[i-1]} of exact continuous highway is BLACK ASPHALT, the rest PALE GRAVEL base, no white markings or finished safety elements. SAME complete right-travelling paver at the actual paving boundary aroundx{position[0]},y{position[1]}, its entire body/cabin/hopper/conveyor/tracks coherently drawn and aligned with the local curve; black asphalt is BEHIND it, never ahead as a disconnected black strip. Same complete roller follows on newly paved surface, supported drums and distinct tread/operator pose phase{i}of9. No parked excavator/truck or changed greenhouse/garden. Do not shift curve boundaries or villages.'
  elif stage==4:
   change=f'Finishing: entire asphalt fixed and complete. {fraction} of exact roadway has final coherent WHITE center/edge markings; rest black road unpainted. Guardrails/signs installed progressively along existing shoulders with supported posts. SAME two complete PPE workers and same full line-paint cart progress a short natural working step phase{i}of7; helmets/vests/tools/limbs intact, never in gardens. Road-sign worker installs same supported sign near right shoulder. No heavy parked machines, no changed greenhouse. Keep same safe lane geometry.'
  elif stage==5:
   change=('All final pavement/markings/shoulders/signs/rails match completed target. Add ONLY one last complete finishing worker with yellow helmet, orange vest and blue trousers walking RIGHT on bare soil atx1620,y650, leaving the site. No vehicles or other changes.' if i==1 else 'All final infrastructure matches target exactly. SAME last worker/yellow helmet/orange vest/blue trousers takes a natural full-body step fartherRIGHT atx1660,y650 and is partially leaving the canvas edge; no missing limbs within visible part. No other people or vehicle changes. Next frame is the empty completed road.')
  elif stage==6:
   change=f'Inauguration: completed empty road remains identical. Same school resident/red-black poncho and market woman/purple dress raise their arms gradually into welcoming waves, coherent full-body greeting pose{i}of3, feet fixed on same sidewalks. Same child/orange jacket/blue backpack takes a small natural walking step from school door toward schoolyard bus shelter, SAFE INSIDE courtyard. Maintain same identities/bags/proportions/shadows; no other people/traffic/ribbon.'
  else:
   change=f'First-journey background: exact completed empty road, NO painted vehicles because full animated vehicle actors will be separate. Same two residents wave their arm in next complete greeting pose{i}of2, feet/identities/clothes fixed. Same child/orange jacket/blue backpack stands safely at schoolyard bus shelter watching the road, a small excited whole-body gesture. No new people or scenery changes.'
  frames.append(dict(id=id,stage=stage,label=labels[stage],source=id+'.png',holdMs=250 if stage==6 else 300 if stage==7 else 200,prompt=base+change,refs=[(source/f'key-{stage}.png').as_posix()]))
 frames.append(dict(id=f'key-{stage}',stage=stage,label=labels[stage],source=f'key-{stage}.png',holdMs=250 if stage==6 else 300 if stage==7 else 200))
assert len(frames)==45
for f in frames:
 record=root/'docs/road44'/('GEN_'+('key-0' if f['id']=='terrain' else f['id'])+'.json')
 if record.exists():
  final=json.loads(record.read_text(encoding='utf-8-sig'))
  f['generationRecord']=record.relative_to(root).as_posix()
  if 'prompt' in f:f['prompt']=final['prompt'];f['refs']=final['refs']
plan=dict(version=1,logicalSize=[1920,1080],master='art-source/road44/master.png',method='45 individually drawn complete construction/inauguration scenes; no pieces, fades, optical interpolation or transformed duplicates. Separate complete vehicle poses move continuously on surveyed lanes only after physical completion.',frames=frames)
(root/'docs/road44/PRODUCTION_PLAN.json').write_text(json.dumps(plan,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
print(json.dumps(dict(frames=len(frames),intermediates=sum('prompt' in f for f in frames),durationMs=sum(f['holdMs'] for f in frames))))
