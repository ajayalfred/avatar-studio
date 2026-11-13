"""Render true 360-degree turns for the two selected clear gummy avatars."""
from pathlib import Path
import sys
import math
import json
import time
import subprocess

ROOT=Path(__file__).resolve().parents[2]
WORK=ROOT/'work/rotations-11-14'
CARD=int(sys.argv[sys.argv.index('--')+1])
PROBE='--probe' in sys.argv
if CARD==14 and (WORK/'handoff-card-14.flag').exists() and '--handoff-override' not in sys.argv:
    print('Card 14 is delegated; skipping it in this agent queue.',flush=True)
    sys.exit(0)
CONFIG={
    11:{'variant':1,'file':'11-clear-gel-360.webm','label':'11 · Soft clear gel'},
    14:{'variant':3,'file':'14-near-clear-360.webm','label':'14 · Near-clear blush'},
}[CARD]
FRAME_COUNT=96
FPS=24
SIZE=768
FRAMES=WORK/f'card-{CARD:02d}-frames'
FRAMES.mkdir(parents=True,exist_ok=True)
TARGET=ROOT/'outputs/avatar-rotations'/CONFIG['file']
TARGET.parent.mkdir(parents=True,exist_ok=True)

source=ROOT/'work/gummy-transparency/render_gummy.py'
setup=source.read_text().split("print('Rendering gummy variant',index,variant,flush=True)")[0]
namespace={'__file__':str(source),'__name__':'rotation_scene_setup'}
sys.argv=['blender','--',str(CONFIG['variant'])]
exec(compile(setup,str(source),'exec'),namespace)

import bpy
scene=bpy.context.scene
scene.render.resolution_x=SIZE
scene.render.resolution_y=SIZE
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='8'
scene.render.film_transparent=True
scene.render.use_persistent_data=True
scene.render.fps=FPS
scene.frame_start=1
scene.frame_end=FRAME_COUNT
scene.cycles.samples=72
scene.cycles.adaptive_threshold=.025
scene.cycles.use_denoising=True
scene.cycles.max_bounces=18
scene.cycles.transmission_bounces=14

root=bpy.data.objects.new(f'Card {CARD} turntable vertical Z',None)
bpy.context.collection.objects.link(root)
root.location=(0,0,0)
bpy.context.view_layer.update()
attached=[]
for ob in list(scene.objects):
    if ob==root or ob.type in ('CAMERA','LIGHT') or ob.name=='Seamless plain charcoal backdrop':
        continue
    ob.parent=root
    attached.append(ob.name)
assert any(name.startswith('Omnigent') for name in attached)
assert sum('Original black oval eye' in name for name in attached)==2
assert any('Original upward smile' in name for name in attached)
assert sum('Suspended air bubble' in name for name in attached)==16

started=time.monotonic()
for i in ([0,24,48,72] if PROBE else range(FRAME_COUNT)):
    frame=FRAMES/f'frame-{i+1:04d}.png'
    if frame.exists():
        print(f'CARD {CARD} reused frame {i+1}/{FRAME_COUNT}',flush=True)
        continue
    scene.frame_set(i+1)
    root.rotation_euler=(0,0,-math.tau*i/FRAME_COUNT)
    bpy.context.view_layer.update()
    scene.render.filepath=str(frame)
    bpy.ops.render.render(write_still=True)
    print(f'CARD {CARD} completed frame {i+1}/{FRAME_COUNT} elapsed={time.monotonic()-started:.1f}s angle={-360*i/FRAME_COUNT:.2f}',flush=True)

if PROBE:
    print('Finished cardinal-view probe',CARD,flush=True)
    sys.exit(0)

subprocess.run([
    '/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','warning','-y',
    '-framerate',str(FPS),'-start_number','1','-i',str(FRAMES/'frame-%04d.png'),
    '-frames:v',str(FRAME_COUNT),'-c:v','libvpx-vp9','-pix_fmt','yuva420p',
    '-auto-alt-ref','0','-row-mt','1','-crf','26','-b:v','0',
    '-deadline','good','-cpu-used','4','-threads','4','-an',str(TARGET)
],check=True)
probe=json.loads(subprocess.check_output([
    '/opt/homebrew/bin/ffprobe','-v','error','-count_frames','-select_streams','v:0',
    '-show_entries','stream=codec_name,width,height,r_frame_rate,avg_frame_rate,nb_read_frames:stream_tags=alpha_mode:format=duration',
    '-of','json',str(TARGET)
],text=True))
stream=probe['streams'][0]
assert int(stream['nb_read_frames'])==FRAME_COUNT,probe
assert stream['width']==SIZE and stream['height']==SIZE,probe
assert stream['r_frame_rate']=='24/1',probe
assert abs(float(probe['format']['duration'])-4)<.01,probe
assert stream.get('tags',{}).get('alpha_mode')=='1',probe
decoded=WORK/f'card-{CARD:02d}-decoded-first.png'
subprocess.run([
    '/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','warning','-y',
    '-c:v','libvpx-vp9','-i',str(TARGET),'-frames:v','1','-update','1',str(decoded)
],check=True)
record={
    'file':f'avatar-rotations/{CONFIG["file"]}',
    'source_card':CARD,'label':CONFIG['label'],'fps':FPS,'frames':FRAME_COUNT,
    'duration':4,'width':SIZE,'height':SIZE,
    'rotation_axis':'world Z','rotation_degrees':-360,
    'frame_angles_deg':[-360*i/FRAME_COUNT for i in range(FRAME_COUNT)],
    'attachments':attached,'alpha_mode':1,'alpha_verification':'pending decoded PNG check',
    'render_elapsed_seconds':round(time.monotonic()-started,2),'probe':probe,
}
(WORK/f'result-{CARD:02d}.json').write_text(json.dumps(record,indent=2)+'\n')
print('FINISHED CARD',CARD,TARGET,flush=True)
