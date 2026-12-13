"""Fetch only the pinned, reproducible exterior source, not a repository clone."""
from pathlib import Path
import hashlib, json, urllib.request

ROOT=Path(__file__).resolve().parent.parent
OUT=ROOT/'art-source/aircraft06b/source'
COMMIT='3764d88a8863f2833706fe3abdc89a8b8307581d'
FILES=['LICENSE','README.md','THANKS.md','Models/A320-200-CFM.xml',
 'Models/Fuselages/A320/fuselage.xml','Models/Fuselages/A320/hstab.xml','Models/Fuselages/A320/vstab.xml',
 'Models/Fuselages/A320/res/fuselage.ac','Models/Fuselages/A320/res/hstab.ac','Models/Fuselages/A320/res/vstab.ac','Models/Fuselages/A320/res/A320.png',
 'Models/Wings/a320.wings.cfm.xml','Models/Wings/res/a320.wings.ac','Models/Wings/res/wings_texture.png','Models/Wings/res/wings_white.png',
 'Models/Wings/a320.sharklets.ac','Models/Wings/a320.sharklets.xml','Models/Wings/res/sharklet.png',
 'Models/Engines/XMLs/a320.engine.cfm.left.xml','Models/Engines/XMLs/a320.engine.cfm.right.xml','Models/Engines/XMLs/a320.cfm.xml','Models/Engines/XMLs/a320.nacelle.cfm.xml','Models/Engines/XMLs/a320.pylon.cfm.left.xml','Models/Engines/XMLs/a320.pylon.cfm.right.xml','Models/Engines/Models/a320.nacelle.cfm.ac','Models/Engines/Models/a320.pylon.cfm.left.ac','Models/Engines/Models/a320.pylon.cfm.right.ac','Models/Engines/Models/cfm56.ac','Models/Engines/Models/eng-tex.png','Models/Engines/Models/chrome.png',
 'Models/LandingGears/a320.mlg.left.xml','Models/LandingGears/a320.mlg.right.xml','Models/LandingGears/a320.nlg.xml','Models/LandingGears/a320.mlg.tires.xml','Models/LandingGears/a320.nlg.tires.xml',
 'Models/LandingGears/res/a320.mlg.left.ac','Models/LandingGears/res/a320.mlg.right.ac','Models/LandingGears/res/a320.nlg.ac','Models/LandingGears/res/a320.mlg.tires.ac','Models/LandingGears/res/a320.nlg.tires.ac','Models/LandingGears/res/mainwheel.png','Models/LandingGears/res/NWA.png']
records=[]
prior=json.loads((OUT.parent/'SOURCE.json').read_text()) if (OUT.parent/'SOURCE.json').exists() else {}
cached={r['path']:r for r in prior.get('files',[])} if prior.get('commit')==COMMIT else {}
for name in FILES:
 path=OUT/name;path.parent.mkdir(parents=True,exist_ok=True)
 url=f'https://raw.githubusercontent.com/FGDATA/IDG-A32X/{COMMIT}/{name}'
 data=path.read_bytes() if path.exists() else b''
 if hashlib.sha256(data).hexdigest()!=cached.get(name,{}).get('sha256'):
  data=urllib.request.urlopen(url,timeout=45).read();path.write_bytes(data)
 records.append(dict(path=name,bytes=len(data),sha256=hashlib.sha256(data).hexdigest(),url=url))
(OUT.parent/'SOURCE.json').write_text(json.dumps(dict(repository='https://github.com/FGDATA/IDG-A32X',commit=COMMIT,license='GPL-2.0; see original LICENSE and source notices',files=records),indent=2)+'\n',encoding='utf8')
print(json.dumps(dict(files=len(records),bytes=sum(r['bytes'] for r in records))))
