"""Check completed WebM loops and the generated standalone HTML."""
from pathlib import Path
from PIL import Image, ImageDraw
from html.parser import HTMLParser
import json
import subprocess
import base64
import hashlib

ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'outputs'
clips=json.loads((ROOT/'work/avatar-progression/rotations.json').read_text())
assert [clip['source_card'] for clip in clips]==[1,5,6]
folder=ROOT/'work/rotation-verification'
folder.mkdir(exist_ok=True)
records=[]
sheet=Image.new('RGB',(1152,816),(247,247,247))
draw=ImageDraw.Draw(sheet)
for index,clip in enumerate(clips):
    path=out/clip['file']
    probe=json.loads(subprocess.check_output([
        '/opt/homebrew/bin/ffprobe','-v','error','-count_frames','-select_streams','v:0',
        '-show_entries','stream=codec_name,width,height,avg_frame_rate,nb_read_frames:stream_tags=alpha_mode:format=duration',
        '-of','json',str(path)
    ]))
    stream=probe['streams'][0]
    assert stream['codec_name']=='vp9',clip
    assert (stream['width'],stream['height'])==(768,768),clip
    assert stream['avg_frame_rate']=='24/1',clip
    assert int(stream['nb_read_frames'])==96,clip
    assert abs(float(probe['format']['duration'])-4)<.05,clip
    assert stream.get('tags',{}).get('alpha_mode')=='1',clip
    frame=folder/f"card-{clip['source_card']:02d}-first.png"
    subprocess.run([
        '/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','error','-y',
        '-c:v','libvpx-vp9','-i',str(path),'-frames:v','1','-pix_fmt','rgba',str(frame)
    ],check=True)
    with Image.open(frame) as decoded:
        assert decoded.mode=='RGBA',clip
        alpha=decoded.getchannel('A')
        assert alpha.getextrema()==(0,255),clip
        assert all(alpha.getpixel(point)==0 for point in [(0,0),(767,0),(0,767),(767,767)]),clip
        thumb=decoded.resize((384,384),Image.Resampling.LANCZOS)
        x=(index%3)*384; y=(index//3)*408
        sheet.paste(thumb,(x,y),thumb)
        draw.text((x+12,y+388),f"Card {clip['source_card']} · 360°",fill=(37,37,37))
    records.append({'source_card':clip['source_card'],'file':clip['file'],'frames':96,'fps':24,'duration':4,'dimensions':[768,768],'decoded_alpha':True})

class Gallery(HTMLParser):
    def __init__(self):
        super().__init__();self.images=0;self.videos=[];self.sources=[];self.tabs=[]
    def handle_starttag(self,tag,attrs):
        data=dict(attrs)
        if tag=='img':self.images+=1
        if tag=='video':self.videos.append(data)
        if tag=='source':self.sources.append(data)
        if data.get('role')=='tab':self.tabs.append(data)

document=(out/'avatar-progression.html').read_text()
gallery=Gallery();gallery.feed(document)
assert gallery.images==16
assert len(gallery.videos)==len(gallery.sources)==3
assert len(gallery.tabs)==2
assert [tab['aria-controls'] for tab in gallery.tabs]==['panel-images','panel-rotations']
assert 'repeat(8, minmax(120px, 1fr))' in document
assert 'background: #f7f7f7' in document
for clip,source,video in zip(clips,gallery.sources,gallery.videos):
    assert source['type']=='video/webm'
    assert all(attribute in video for attribute in ['muted','loop','playsinline'])
    embedded=base64.b64decode(source['src'].split(',',1)[1])
    assert hashlib.sha256(embedded).digest()==hashlib.sha256((out/clip['file']).read_bytes()).digest()
sheet.save(folder/'six-rotation-fronts.png')
(folder/'verification.json').write_text(json.dumps(records,indent=2)+'\n')
print('Verified three completed 4-second VP9-alpha rotations, 16 static images, two tabs, and intact embedded media.')
