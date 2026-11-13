from pathlib import Path
import json
from PIL import Image, ImageDraw

ROOT=Path(__file__).resolve().parents[2]
folder=ROOT/'work/gummy-transparency'
records=[]
contact=Image.new('RGB',(1350,480),'white')
draw=ImageDraw.Draw(contact)
for i in range(1,4):
    record=json.loads((folder/f'variant-{i:02d}.json').read_text())
    file=ROOT/'outputs'/record['filename']
    with Image.open(file) as image:
        assert image.size==(1536,1536)
        assert image.mode=='RGB'
        image.verify()
    with Image.open(file) as image:
        edges=[image.crop((0,0,1536,1)),image.crop((0,1535,1536,1536)),
               image.crop((0,0,1,1536)),image.crop((1535,0,1536,1536))]
        assert all(all(pixel==(255,255,255) for pixel in edge.get_flattened_data()) for edge in edges)
        contact.paste(image.resize((450,450),Image.Resampling.LANCZOS),((i-1)*450,0))
        draw.text(((i-1)*450+10,455),record['label'],fill=(35,35,35))
    record['verified_white_borders']=True
    record['file_bytes']=file.stat().st_size
    records.append(record)
(folder/'variants.json').write_text(json.dumps(records,indent=2)+'\n')
contact.save(folder/'contact.png')
print('Verified three 1536 × 1536 RGB PNGs with pure-white borders.')
