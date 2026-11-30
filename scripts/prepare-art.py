"""Encode production textures without resampling, cropping, or redrawing source art."""
from pathlib import Path
from PIL import Image
import json

paths = [
    'characters/hormigon/idle-hd', 'characters/hormigon/basket-hd',
    'environments/common/sky', 'environments/common/props-atlas',
    'environments/bridge/andes', 'environments/bridge/forest',
    'environments/bridge/river', 'environments/bridge/ground',
    'construction/bridge-kit', 'collectibles/collectibles-atlas',
]
report = []
for relative in paths:
    source = Path('public/assets') / (relative + '.png')
    target = source.with_suffix('.webp')
    image = Image.open(source)
    image.save(target, 'WEBP', lossless=True, method=6)
    decoded = Image.open(target).convert('RGBA')
    original = image.convert('RGBA')
    # Transparent RGB values may be normalized by WebP; visible pixels and alpha must match.
    assert original.getchannel('A').tobytes() == decoded.getchannel('A').tobytes()
    assert all(a[3] == 0 or a == b for a, b in zip(original.getdata(), decoded.getdata()))
    report.append({'source': source.as_posix(), 'output': target.as_posix(),
                   'width': image.width, 'height': image.height,
                   'sourceBytes': source.stat().st_size, 'outputBytes': target.stat().st_size,
                   'visiblePixelsLossless': True})
Path('docs/phases/art-encoding.json').write_text(json.dumps(report, indent=2), encoding='utf-8')
print(f'{len(report)} textures encoded losslessly; {sum(r["outputBytes"] for r in report):,} bytes')
