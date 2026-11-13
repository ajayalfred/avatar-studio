from pathlib import Path
from PIL import Image,ImageDraw
import sys

card=int(sys.argv[1])
work=Path(__file__).resolve().parent
frames=work/f'card-{card:02d}-frames'
files=sorted(frames.glob('frame_*.png'))
assert len(files)==96,len(files)
for path in files:
    with Image.open(path) as im:
        assert im.mode=='RGBA' and im.size==(768,768),path
        alpha=im.getchannel('A')
        assert alpha.getextrema()==(0,255),path
        assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)]),path
with Image.open(work/f'card-{card:02d}-decoded-first.png') as im:
    assert im.mode=='RGBA' and im.size==(768,768)
    alpha=im.getchannel('A')
    assert alpha.getextrema()==(0,255)
    assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)])

canvas=Image.new('RGB',(1536,410),(247,247,247))
draw=ImageDraw.Draw(canvas)
for column,index in enumerate([0,24,48,72]):
    with Image.open(frames/f'frame_{index:04d}.png') as im:
        thumb=im.resize((384,384),Image.Resampling.LANCZOS)
        base=Image.new('RGBA',thumb.size,(247,247,247,255))
        base.alpha_composite(thumb)
        canvas.paste(base.convert('RGB'),(column*384,0))
    draw.text((column*384+12,388),f'{-index*360//96} degrees',fill=(25,25,25))
canvas.save(work/f'card-{card:02d}-cardinal-review.png')
print('Verified 96 RGBA frames, decoded WebM alpha, and saved cardinal review:',card)
