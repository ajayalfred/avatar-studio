"""Produce a real four-second Z-axis turntable for existing cards 5 and 9."""
from pathlib import Path
import sys
import math
import time
import json
import subprocess
import runpy

ROOT=Path(__file__).resolve().parents[2]
CARD=int(sys.argv[sys.argv.index('--')+1])
PROBE='--probe' in sys.argv
CONFIG={5:('c','05-vinyl-360.webm','Glossy vinyl'),9:('g','09-gummy-360.webm','Jelly / gummy')}
STYLE,NAME,LABEL=CONFIG[CARD]
WORK=ROOT/'work/rotations-5-9'
FRAMES=WORK/f'card-{CARD:02d}-frames'
FRAMES.mkdir(parents=True,exist_ok=True)
OUTPUT=ROOT/'outputs/avatar-rotations'/NAME
OUTPUT.parent.mkdir(parents=True,exist_ok=True)

source=ROOT/'work/styles/render_styles.py'
setup=source.read_text().split("print('Rendering',STYLE.upper(),title,flush=True)")[0]
sys.argv=['blender','--',STYLE]
ns={'__file__':str(source),'__name__':'rotation_scene_setup'}
exec(compile(setup,str(source),'exec'),ns)
import bpy

scene=bpy.context.scene
studio=runpy.run_path(str(ROOT/'work/white_studio.py'))
studio['configure_white'](scene)
scene.render.resolution_x=768
scene.render.resolution_y=768
scene.render.resolution_percentage=100
scene.render.fps=24
scene.render.fps_base=1
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='8'
scene.render.image_settings.compression=15
scene.render.use_persistent_data=True
scene.render.film_transparent=True
scene.cycles.samples=48 if CARD==5 else 72
scene.cycles.adaptive_threshold=.025
scene.cycles.use_denoising=True
scene.cycles.max_bounces=8 if CARD==5 else 16
scene.cycles.transmission_bounces=12
scene.cycles.seed=837
scene.cycles.use_animated_seed=False
scene.frame_start=1
scene.frame_end=96

root=bpy.data.objects.new(f'Card {CARD} vertical-axis turntable',None)
bpy.context.collection.objects.link(root)
root.location=(0,0,0)
root.rotation_mode='XYZ'
attachments=[]
for ob in list(scene.objects):
    if ob==root or ob.type in {'LIGHT','CAMERA'} or ob.name=='Seamless plain charcoal backdrop':
        continue
    if ob.type not in {'MESH','CURVE','CURVES','SURFACE','META','FONT'}:
        continue
    ob.parent=root
    attachments.append(ob.name)

(WORK/f'card-{CARD:02d}-scene.json').write_text(json.dumps({
    'source_card':CARD,'axis':'world Z','rotation_direction':'negative Z, front travels right to left',
    'frame_angles_degrees':[0,-90,-180,-270], 'cardinal_frame_indices':[0,24,48,72],
    'attachments':attachments,'fps':24,'frames':96,'duration':4,'resolution':[768,768]
},indent=2)+'\n')

started=time.monotonic()
for index in range(1 if PROBE else 96):
    scene.frame_set(index+1)
    root.rotation_euler[2]=-math.tau*index/96
    bpy.context.view_layer.update()
    path=FRAMES/f'frame_{index:04d}.png'
    if not path.exists() or path.stat().st_size<1000:
        scene.render.filepath=str(path)
        bpy.ops.render.render(write_still=True)
    if index%8==0 or index==95:
        print(f'PROGRESS card={CARD} frames={index+1}/96 elapsed={time.monotonic()-started:.1f}s',flush=True)

if PROBE:
    print('Completed front-view probe.',flush=True)
    sys.exit(0)

command=['/opt/homebrew/bin/ffmpeg','-y','-hide_banner','-loglevel','warning',
         '-framerate','24','-start_number','0','-i',str(FRAMES/'frame_%04d.png'),
         '-frames:v','96','-an','-c:v','libvpx-vp9','-pix_fmt','yuva420p',
         '-crf','26','-b:v','0','-auto-alt-ref','0','-row-mt','1',
         '-deadline','good','-cpu-used','4','-threads','4',str(OUTPUT)]
subprocess.run(command,check=True)
probe=json.loads(subprocess.check_output([
    '/opt/homebrew/bin/ffprobe','-v','error','-count_frames','-select_streams','v:0',
    '-show_entries','stream=width,height,avg_frame_rate,nb_read_frames:stream_tags=alpha_mode:format=duration',
    '-of','json',str(OUTPUT)],text=True))
stream=probe['streams'][0]
assert stream['width']==768 and stream['height']==768
assert stream['nb_read_frames']=='96',probe
assert stream['avg_frame_rate']=='24/1',probe
assert abs(float(probe['format']['duration'])-4)<.05,probe
assert stream.get('tags',{}).get('alpha_mode')=='1',probe
decoded=WORK/f'card-{CARD:02d}-decoded-first.png'
subprocess.run(['/opt/homebrew/bin/ffmpeg','-y','-hide_banner','-loglevel','warning',
    '-c:v','libvpx-vp9','-i',str(OUTPUT),'-frames:v','1','-pix_fmt','rgba',str(decoded)],check=True)
subprocess.run([
 '/Users/ajay.alfred/Documents/Codex/2026-11-12/c/work/imagegen/.venv/bin/python',
 str(WORK/'verify_and_contact.py'),str(CARD)
],check=True)
result={'file':f'avatar-rotations/{NAME}','source_card':CARD,'label':LABEL,'fps':24,
        'frames':96,'duration':4,'width':768,'height':768,'alpha_verified':True,
        'direction':'right to left; negative world-Z rotation','rotation_degrees':360,
        'frame_directory':str(FRAMES),'attachment_count':len(attachments),'bytes':OUTPUT.stat().st_size}
results_path=WORK/'results.json'
results=json.loads(results_path.read_text()) if results_path.exists() else []
results=[row for row in results if row['source_card']!=CARD]+[result]
results.sort(key=lambda item:item['source_card'])
results_path.write_text(json.dumps(results,indent=2)+'\n')
print('FINISHED',json.dumps(result),flush=True)
