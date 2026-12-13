"""Read-only contact sheets of every served whole pose. Atlas pixels are
verified before scaling only the diagnostic preview; product art is untouched.
"""
from pathlib import Path
import sys,json,hashlib
ROOT=Path(__file__).resolve().parent.parent
sys.path.insert(0,str(ROOT/'.cache/python-tools'))
from PIL import Image,ImageDraw,ImageFont
flight=json.loads((ROOT/'public/assets/airport43/flight.json').read_text())
cal=json.loads((ROOT/'art-source/aircraft06b/CALIBRATION.json').read_text())
out=ROOT/'docs/evidencias/06b/aircraft-review';out.mkdir(parents=True,exist_ok=True)
pages={p['key']:(Image.open(ROOT/'public'/p['image']).convert('RGBA'),json.loads((ROOT/'public'/p['data']).read_text())) for p in flight['pages']}
font=ImageFont.truetype('C:/Windows/Fonts/arial.ttf',18);title=ImageFont.truetype('C:/Windows/Fonts/arialbd.ttf',27)
sheet=None;reports=[]
for i,p in enumerate(flight['poses']):
    if i%12==0:
        sheet=Image.new('RGB',(2048,1084),'#17455f');draw=ImageDraw.Draw(sheet);draw.text((18,12),f'MOPzania 06-B · poses completas {i:03}–{min(103,i+11):03} · atlas servido',font=title,fill='#ffe49a')
    atlas,data=pages[p['page']];f=data['frames'][p['frame']];r=f['frame'];s=f['spriteSourceSize']
    crop=atlas.crop((r['x'],r['y'],r['x']+r['w'],r['y']+r['h']));whole=Image.new('RGBA',tuple(flight['frameSize']));whole.paste(crop,(s['x'],s['y']))
    assert hashlib.sha256(whole.tobytes()).hexdigest()==p['pixelSHA256'],p['id']
    preview=whole.resize((512,320),Image.Resampling.LANCZOS);x=i%4*512;y=52+(i%12//4)*344;sheet.paste(preview,(x,y),preview)
    c=cal['renders'][i];draw.text((x+8,y+320),f"{i:03} · {p['phase']} · {c['pitch']:.1f}° · tren {c['gearRetraction']*100:.0f}%",font=font,fill='#fff0b7')
    if i%12==11 or i==103:
        path=out/f'views-{i//12+1:02}.png';sheet.save(path);reports.append(dict(path=path.relative_to(ROOT).as_posix(),sha256=hashlib.sha256(path.read_bytes()).hexdigest()))
(out/'ATLAS_REVIEW.json').write_text(json.dumps(dict(method='All104 served whole poses reconstructed and checked against their RGBA SHA-256 before diagnostic preview scaling. Contact sheets are ignored test evidence, not source or served resources.',poses=104,unique=len(set(p['pixelSHA256'] for p in flight['poses'])),sheets=reports),indent=2)+'\n')
print(json.dumps(dict(verifiedPoses=104,sheets=len(reports))))
