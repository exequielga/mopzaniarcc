"""Extract the unchanged left foreground pixels as one environmental matte.
No character/vehicle is drawn, assembled, or altered. Requires Pillow/numpy.
Run after prepare-menu42a.py when rebuilding the original menu assets.
"""
from pathlib import Path
import hashlib,json,runpy
import numpy as np
from PIL import Image,ImageDraw
source=Path('public/assets/menu42a/background.webp');out=Path('public/assets/menu42a1');out.mkdir(parents=True,exist_ok=True)
im=Image.open(source).convert('RGBA');matte=Image.new('L',im.size);d=ImageDraw.Draw(matte)
# The road visibly stops behind this existing tree/shrub group. Its outer
# silhouette follows leaves; the actual painted road from x154 is excluded.
contour=[(0,275),(126,275),(139,287),(152,303),(159,315),(172,327),(166,339),(163,350),(150,364),(155,377),(148,389),(157,400),(153,412),(143,423),(140,430),(143,437),(137,445),(146,453),(139,469),(0,469)]
d.polygon(contour,fill=255)
a=np.array(im);yy,xx=np.indices(a.shape[:2]);rgb=a[:,:,:3].astype(float)
# Include the original foreground leaves around the actual end of the road.
# Color selection follows their silhouettes, never clips out asphalt/white lines.
leaf_zone=(xx<190)&(yy>=350)&(yy<470)
leaves=leaf_zone&(rgb[:,:,1]>40)&(rgb[:,:,1]>rgb[:,:,0]*.82)&(rgb[:,:,2]<rgb[:,:,1]*.80)
a[:,:,3]=np.where(leaves,255,np.array(matte));Image.fromarray(a).save(out/'tree-front.webp',lossless=True,method=6)
doc=Path('docs/reconstruction/menu-4-2a-1');doc.mkdir(parents=True,exist_ok=True)
manifest=json.loads(Path('public/assets/menu42a/manifest.json').read_text(encoding='utf-8'))
manifest['images']['left-foreground']={'path':'assets/menu42a1/tree-front.webp','nativeSourceSize':list(im.size),'encodedSize':list(im.size),'upscaled':False,'method':'Exact unchanged background pixels, complete existing foreground tree/shrubs; hand surveyed silhouette; no new painted art'}
scale=manifest['hormigonScale'];scale['previousTargetLogicalVisibleHeight']=228;scale['targetLogicalVisibleHeight']=410;scale.pop('reductionPercent',None);scale['correction']='4.2-A.1: constant uniform scale410/300; measured alpha bounds across all52 existing complete frames; no repeated scale tween'
for f in ['public/assets/menu42a/manifest.json','src/menu/manifest.generated.json']:Path(f).write_text(json.dumps(manifest,ensure_ascii=False,indent=2),encoding='utf-8')
(doc/'OCCLUSION.json').write_text(json.dumps({'source':str(source),'sourceSHA256':hashlib.sha256(source.read_bytes()).hexdigest(),'output':str(out/'tree-front.webp'),'nativeContour':contour,'leafZone':{'x':[0,190],'y':[350,470],'selection':'green/yellow existing foliage, G>40, G>R*.82, B<G*.80'},'method':'Exact decoded production-background RGB pixels inside environmental foreground contour plus existing leaf silhouettes; no rectangular fade or vehicle-part assembly'},indent=2),encoding='utf-8')
runpy.run_path('scripts/prepare-menu42a1-hero.py',run_name='__main__')
# Inventories retain all prior entries; refresh only menu records and append new files.
for f in ['public/data/asset-manifest.json','docs/assets/ASSET_MANIFEST.json']:
 p=Path(f);data=json.loads(p.read_text(encoding='utf-8'));entries=data['entries'];existing={e['path']:e for e in entries}
 for asset in list(out.glob('*'))+[Path('public/assets/menu42a/manifest.json')]:
  path=asset.relative_to('public').as_posix();entry=existing.get(path)
  if entry is None:
   entry={'id':'menu42a1-'+asset.name,'path':path,'use':'Menu-only correction 4.2-A.1','origin':'Whole-character ImageGen regeneration or exact original environmental foreground; sources in docs/reconstruction/menu-4-2a-1','approval':'Integrated candidate, personal review pending'};entries.append(entry)
  entry.update(bytes=asset.stat().st_size,sha256=hashlib.sha256(asset.read_bytes()).hexdigest())
 p.write_text(json.dumps(data,ensure_ascii=False,indent=2),encoding='utf-8')
print('Foreground extracted; menu manifest updated; sources unchanged.')
