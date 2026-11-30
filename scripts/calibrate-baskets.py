"""Apply measured opening coordinates for extended-arm poses; never edits image pixels."""
from pathlib import Path
import json
path=Path('public/data/animations.json');m=json.loads(path.read_text(encoding='utf-8'))
calibration=Path('docs/animation/BASKET_CALIBRATION.json')
if not calibration.exists():
 values={'magnet-catch-001':(178,444,70),'magnet-catch-002':(135,416,70),'magnet-catch-003':(169,438,76),'magnet-catch-006':(348,422,74),'star-catch-003':(382,340,80),'star-catch-004':(373,320,80)}
 data={k:{'hash':next(f['hash']for f in m['frames']if f['key']==k),'x':v[0],'y':v[1],'width':v[2],'height':12}for k,v in values.items()}
 calibration.write_text(json.dumps(data,indent=2),encoding='utf-8')
data=json.loads(calibration.read_text(encoding='utf-8'))
for f in m['frames']:
 if f['key']in data:
  c=data[f['key']]
  if c['hash']==f['hash']:f['basket']={k:c[k]for k in ['x','y','width','height']}
  elif f.get('normalization',{}).get('sourceHash')==c['hash']:
   t=f['normalization'];f['basket']={'x':round(t['x']+c['x']*t['scale'],3),'y':round(t['y']+c['y']*t['scale'],3),'width':round(c['width']*t['scale'],3),'height':round(c['height']*t['scale'],3)}
  else:raise ValueError('Pose changed: recalibrate '+f['key'])
  f['basketCalibration']='Measured opening; hash-locked source and uniform normalization transform'
for dst in[path,Path('docs/animation/FRAME_MANIFEST.json')]:dst.write_text(json.dumps(m,indent=2),encoding='utf-8')
print(f'{len(data)} extended-pose basket openings calibrated')
