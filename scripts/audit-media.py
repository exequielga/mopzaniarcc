"""Inspect encoding and alpha padding without modifying any media."""
from pathlib import Path
from PIL import Image
import json,struct,wave
png_metadata=[];webp_metadata=[];wav=[];alpha=[]
for base in ['public','art-source']:
    for p in Path(base).rglob('*'):
        if p.suffix.lower()=='.png':
            data=p.read_bytes();offset=8;metadata=0
            while offset+12<=len(data):
                length=struct.unpack('>I',data[offset:offset+4])[0];kind=data[offset+4:offset+8]
                if kind in [b'tEXt',b'zTXt',b'iTXt',b'eXIf']:metadata+=length+12
                offset+=length+12
            if metadata:png_metadata.append({'path':p.as_posix(),'removableTextMetadataBytes':metadata})
        elif p.suffix.lower()=='.webp':
            data=p.read_bytes();offset=12;metadata=0
            while offset+8<=len(data):
                kind=data[offset:offset+4];length=struct.unpack('<I',data[offset+4:offset+8])[0]
                if kind in [b'EXIF',b'XMP ']:metadata+=length+8
                offset+=8+length+(length%2)
            if metadata:webp_metadata.append({'path':p.as_posix(),'metadataBytes':metadata})
            if '/atlas/' in p.as_posix() or p.parent.name in ['bridge42b','menu42a','menu42a1']:
                im=Image.open(p).convert('RGBA');hist=im.getchannel('A').histogram()
                alpha.append({'path':p.as_posix(),'dimensions':im.size,'fullyTransparentFraction':hist[0]/(im.width*im.height)})
        elif p.suffix.lower()=='.wav':
            with wave.open(str(p),'rb') as w:wav.append({'path':p.as_posix(),'rate':w.getframerate(),'channels':w.getnchannels(),'sampleBytes':w.getsampwidth(),'seconds':w.getnframes()/w.getframerate(),'bytes':p.stat().st_size})
report={'pngTextMetadata':png_metadata,'webpMetadata':webp_metadata,'wav':wav,'atlasAlpha':alpha,'decision':'Preserve all retained bytes. Atlas padding is part of coordinates/pivots; no trimming, resampling, recompression or audio transcoding applied.'}
Path('docs/audit/media-analysis.json').write_text(json.dumps(report,indent=2))
print(json.dumps({'pngTextMetadataBytes':sum(r['removableTextMetadataBytes'] for r in png_metadata),'webpMetadataBytes':sum(r['metadataBytes'] for r in webp_metadata),'wavFiles':len(wav),'atlasesInspected':len(alpha)}))
