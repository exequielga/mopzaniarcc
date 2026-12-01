"""Verify retained media byte-for-byte and every selected cinema source pixel."""
from pathlib import Path
from PIL import Image
import hashlib,json
root=Path(__file__).resolve().parent.parent
baseline=json.loads((root/'docs/audit/asset-hashes.json').read_text())
planned={e['path']:e for e in json.loads((root/'docs/audit/deletion-plan.json').read_text())}
failures=[];retained=0;removed=[]
for f in baseline:
    path=root/f['path']
    if not path.exists():
        if f['path'] not in planned:failures.append('Unplanned removal: '+f['path'])
        removed.append(f['path']);continue
    # Runtime manifests can legitimately redirect exact duplicates; media cannot.
    if path.suffix.lower() in {'.png','.webp','.jpg','.svg','.mp3','.ogg','.wav','.ttf'}:
        if hashlib.sha256(path.read_bytes()).hexdigest()!=f['sha256']:failures.append('Media changed: '+f['path'])
        retained+=1
review=json.loads((root/'docs/reconstruction/bridge-4-2b-1/D_MANIFEST_REVIEW.json').read_text())
manifest=json.loads((root/'public/assets/bridge42b1/cinema/manifest.json').read_text())
assert len(manifest['frames'])==45
runtime=json.loads((root/'src/bridge42b/cinema.generated.json').read_text())
# The application has its own child-facing labels; retain both existing manifests.
assert [(f['id'],f['path'],f['sha256']) for f in manifest['frames']]==[(f['id'],f['path'],f['sha256']) for f in runtime['frames']]
for frame,source in zip(manifest['frames'],review['frames'],strict=True):
    path=root/'public'/frame['path']
    assert hashlib.sha256(path.read_bytes()).hexdigest()==frame['sha256']
    im=Image.open(root/source['source']).convert('RGB')
    if im.width<1672:
        padded=Image.new('RGB',(1672,941));padded.paste(im,(0,0))
        for x in range(im.width,1672):padded.paste(im.crop((im.width-1,0,im.width,941)),(x,0))
        im=padded
    decoded=Image.open(path).convert('RGB')
    assert im.size==decoded.size and im.tobytes()==decoded.tobytes(),path
report={'retainedMediaUnchanged':retained,'plannedAssetRemovals':len(removed),'cinemaFrames':45,'cinemaDurationMs':sum(f['holdMs'] for f in runtime['frames']),'publicCinemaDurationMs':sum(f['holdMs'] for f in manifest['frames']),'decodedCinemaPixelsIdentical':True,'failures':failures}
(root/'docs/audit/preservation.json').write_text(json.dumps(report,indent=2))
print(json.dumps(report));assert not failures
