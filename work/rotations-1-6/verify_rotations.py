from pathlib import Path
from PIL import Image,ImageDraw
import json
import subprocess
import math

ROOT=Path(__file__).resolve().parents[2]
OWN=ROOT/'work/rotations-1-6'
results=[]
for card in (1,6):
    report=OWN/f'card-{card:02d}-result.json'
    if not report.exists(): continue
    data=json.loads(report.read_text())
    output=ROOT/'outputs'/data['file']
    frames=sorted((OWN/f'card-{card:02d}-frames').glob('frame-*.png'))
    assert len(frames)==96,(card,len(frames))
    for path in frames:
        with Image.open(path) as im:
            assert im.mode=='RGBA' and im.size==(768,768)
            alpha=im.getchannel('A')
            assert alpha.getextrema()==(0,255)
            assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)])
    probe=json.loads(subprocess.check_output([
        '/opt/homebrew/bin/ffprobe','-v','error','-count_frames','-show_streams','-show_format','-of','json',str(output)
    ]))
    stream=probe['streams'][0]
    assert stream['codec_name']=='vp9'
    assert stream['width']==768 and stream['height']==768
    assert stream['avg_frame_rate']=='24/1'
    assert int(stream['nb_read_frames'])==96
    assert abs(float(probe['format']['duration'])-4)<.002
    assert stream.get('tags',{}).get('alpha_mode')=='1'
    decoded=OWN/f'card-{card:02d}-decoded.png'
    subprocess.run([
        '/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','error','-y',
        '-c:v','libvpx-vp9','-i',str(output),'-frames:v','1',str(decoded)
    ],check=True)
    with Image.open(decoded) as im:
        assert im.mode=='RGBA'
        alpha=im.getchannel('A')
        assert alpha.getextrema()==(0,255)
        assert all(alpha.getpixel(p)==0 for p in [(0,0),(767,0),(0,767),(767,767)])
    data.update({'alpha_verified':True,'decoded_alpha_verified':True,'verified_frame_count':96,'file_bytes':output.stat().st_size})
    results.append(data)
    sheet=Image.new('RGB',(1024,284),(247,247,247))
    draw=ImageDraw.Draw(sheet)
    for column,index in enumerate((1,25,49,73)):
        im=Image.open(OWN/f'card-{card:02d}-frames'/f'frame-{index:04d}.png').convert('RGBA')
        im.thumbnail((256,256),Image.Resampling.LANCZOS)
        sheet.paste(im,(column*256,0),im)
        draw.text((column*256+8,260),f'{card} / frame {index} / {-360*(index-1)/96:.0f} degrees',fill=(30,30,30))
    sheet.save(OWN/f'card-{card:02d}-cardinal-review.png')
    print('Verified',card,output.name,output.stat().st_size,'bytes')
(OWN/'results.json').write_text(json.dumps(results,indent=2)+'\n')
