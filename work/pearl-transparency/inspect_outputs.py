from pathlib import Path
from PIL import Image, ImageDraw, ImageChops
import json

ROOT=Path(__file__).resolve().parents[2]
records=json.loads((Path(__file__).parent/'variants.json').read_text())
sheet=Image.new('RGB',(512*len(records),548),(255,255,255))
draw=ImageDraw.Draw(sheet)
checks=[]
for i,record in enumerate(records):
    path=ROOT/'outputs'/record['file']
    with Image.open(path) as im:
        im.verify()
    with Image.open(path) as im:
        assert im.size==(1536,1536), (path,im.size)
        assert im.mode=='RGB', (path,im.mode)
        corners=[im.getpixel(p) for p in [(0,0),(1535,0),(0,1535),(1535,1535)]]
        assert all(c==(255,255,255) for c in corners), (path,corners)
        bounds=ImageChops.difference(im,Image.new('RGB',im.size,'white')).getbbox()
        sheet.paste(im.resize((512,512),Image.Resampling.LANCZOS),(512*i,0))
        draw.text((512*i+12,518),record['label'],fill=(25,25,25))
        checks.append({'file':record['file'],'size':list(im.size),'mode':im.mode,'corners':corners,'bounds':bounds})
sheet.save(Path(__file__).parent/'review.png')
(Path(__file__).parent/'verification.json').write_text(json.dumps(checks,indent=2)+'\n')
print(json.dumps(checks,indent=2))
