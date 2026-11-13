from pathlib import Path
from PIL import Image, ImageDraw
import json
import hashlib

ROOT=Path(__file__).resolve().parents[2]
items=json.loads((ROOT/'work/avatar-progression/manifest.json').read_text())[:10]
canonical=['a-felt-puppet.png',None,None,'b-claymation.png','c-playful-collectible.png','d-professional-companion.png','e-serious-focused.png','f-plush-mascot.png','g-jelly-gummy.png','h-pearlescent-sculpture.png']
report=[]
contact=Image.new('RGB',(1600,680),'white')
draw=ImageDraw.Draw(contact)
for i,item in enumerate(items):
    path=ROOT/'outputs'/item['file']
    with Image.open(path) as im:
        assert im.size==(1536,1536),(path,im.size)
        assert im.mode=='RGB',(path,im.mode)
        for box in [(0,0,16,16),(1520,0,1536,16),(0,1520,16,1536),(1520,1520,1536,1536)]:
            assert set(im.crop(box).get_flattened_data())=={(255,255,255)},path
        x=(i%5)*320; y=(i//5)*340
        contact.paste(im.resize((320,320),Image.Resampling.LANCZOS),(x,y))
        draw.text((x+8,y+320),item['label'],fill=(30,30,30))
    if canonical[i]:
        assert hashlib.sha256(path.read_bytes()).digest()==hashlib.sha256((ROOT/'outputs'/canonical[i]).read_bytes()).digest()
    report.append({'cell':i+1,'file':item['file'],'size':[1536,1536],'white_corners':True,'canonical':canonical[i]})
contact.save(ROOT/'work/white-history/white-history-contact.png')
(ROOT/'work/white-history/verification.json').write_text(json.dumps(report,indent=2)+'\n')
print('Verified ten 1536×1536 RGB PNGs with pure-white corners and exact canonical copies.')
