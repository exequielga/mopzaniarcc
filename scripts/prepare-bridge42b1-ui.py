from pathlib import Path
import json,hashlib
from PIL import Image
source=Path('art-source/bridge42b1/pause-panel.png');im=Image.open(source).convert('RGBA')
bounds=im.getchannel('A').point(lambda x:255 if x>12 else 0).getbbox();assert bounds and min(bounds[:2])>0 and bounds[2]<im.width and bounds[3]<im.height
im=im.crop(bounds);factor=min(1,850/im.width);im=im.resize((round(im.width*factor),round(im.height*factor)),Image.Resampling.LANCZOS)
out=Path('public/assets/bridge42b1/pause-panel.webp');out.parent.mkdir(parents=True,exist_ok=True);im.save(out,lossless=True,method=6)
report={'source':source.as_posix(),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'nativeCrop':list(bounds),'path':out.relative_to('public').as_posix(),'encodedSize':list(im.size),'sha256':hashlib.sha256(out.read_bytes()).hexdigest(),'method':'Transparent outer-margin crop and uniform downsample only; no art drawn or assembled','review':'Complete generated blue/gold panel inspected; no text, parchment or embedded controls'}
Path('docs/reconstruction/bridge-4-2b-1/UI_SOURCE.json').write_text(json.dumps(report,indent=2),encoding='utf-8');print(json.dumps(report))
