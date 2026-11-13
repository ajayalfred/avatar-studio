"""Check encoded alpha and cardinal views for a completed turntable."""
from pathlib import Path
from PIL import Image,ImageDraw
import json
import sys
import hashlib

ROOT=Path(__file__).resolve().parents[2]
WORK=Path(__file__).resolve().parent
card=int(sys.argv[1])
record_path=WORK/f'result-{card:02d}.json'
record=json.loads(record_path.read_text())
frames=WORK/f'card-{card:02d}-frames'
files=sorted(frames.glob('frame-*.png'))
assert len(files)==96
hashes=[]
for i,path in enumerate(files,1):
    assert path.name==f'frame-{i:04d}.png'
    with Image.open(path) as image:
        assert image.mode=='RGBA' and image.size==(768,768),path
        alpha=image.getchannel('A')
        assert alpha.getextrema()==(0,255),path
        assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)]),path
    hashes.append(hashlib.sha256(path.read_bytes()).hexdigest())
assert len(set(hashes))==96,'Unexpected duplicate frames'
with Image.open(WORK/f'card-{card:02d}-decoded-first.png') as decoded:
    assert decoded.mode=='RGBA'
    alpha=decoded.getchannel('A')
    assert alpha.getextrema()==(0,255)
    assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)])

sheet=Image.new('RGB',(1536,420),(247,247,247))
draw=ImageDraw.Draw(sheet)
for j,(frame,label) in enumerate([(1,'Front 0°'),(25,'Left −90°'),(49,'Back −180°'),(73,'Right −270°')]):
    with Image.open(frames/f'frame-{frame:04d}.png') as image:
        tile=Image.new('RGBA',image.size,(247,247,247,255))
        tile.alpha_composite(image.convert('RGBA'))
        tile=tile.convert('RGB').resize((384,384),Image.Resampling.LANCZOS)
    sheet.paste(tile,(j*384,0))
    draw.text((j*384+12,390),label,fill=(30,30,30))
sheet.save(WORK/f'card-{card:02d}-cardinal-review.png')
record['alpha_verification']='Confirmed RGBA alpha 0 at all frame corners and in libvpx-vp9-decoded WebM; range 0–255.'
record['unique_rendered_frames']=len(set(hashes))
record['all_frames_dimensions']=[768,768]
record['all_frames_alpha_verified']=True
record_path.write_text(json.dumps(record,indent=2)+'\n')
records=[]
for n in [11,14]:
    p=WORK/f'result-{n:02d}.json'
    if p.exists():
        data=json.loads(p.read_text())
        if data.get('all_frames_alpha_verified'): records.append(data)
(WORK/'results.json').write_text(json.dumps(records,indent=2)+'\n')
print(f'Card {card}: 96 unique RGBA frames, 4 seconds at 24 fps, WebM alpha confirmed.')
