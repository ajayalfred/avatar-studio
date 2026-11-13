"""True 360-degree negative-Z avatar rotations for cards 1 and 6."""
from pathlib import Path
import sys
import math
import json
import runpy
import time
import subprocess
import bpy

ROOT=Path(__file__).resolve().parents[2]
OWN=ROOT/'work/rotations-1-6'
CARD=int(sys.argv[sys.argv.index('--')+1])
assert CARD in (1,6)
CONFIG={1:('01-felt-360.webm','01 · Felt'),6:('06-satin-360.webm','06 · Satin companion')}
filename,label=CONFIG[CARD]
frames=OWN/f'card-{CARD:02d}-frames'
frames.mkdir(parents=True,exist_ok=True)
(ROOT/'outputs/avatar-rotations').mkdir(parents=True,exist_ok=True)

if CARD==1:
    source=ROOT/'work/felt/render_felt_bead_eyes.py'
    script=source.read_text().split('if not PREVIEW:\n    bpy.ops.wm.save_as_mainfile')[0]
    sys.argv=['blender']
else:
    source=ROOT/'work/styles/render_styles.py'
    script=source.read_text().split("print('Rendering',STYLE.upper(),title,flush=True)")[0]
    sys.argv=['blender','--','d']
ns={'__file__':str(source),'__name__':'rotation_scene_setup'}
exec(compile(script,str(source),'exec'),ns)
scene=bpy.context.scene
studio=runpy.run_path(str(ROOT/'work/white_studio.py'))
studio['configure_white'](scene)

if CARD==1:
    # The static scene detailed only its front. Mirror that actual short-fiber
    # geometry onto the matching back surface for a finished all-around puppet.
    for original in list(scene.objects):
        if original.name.startswith('Dense short felt fibers'):
            back=original.copy()
            back.data=original.data
            back.name=original.name+' | back'
            back.scale.y=-1
            bpy.context.collection.objects.link(back)

root=bpy.data.objects.new('Vertical turntable negative Z',None)
bpy.context.collection.objects.link(root)
bpy.context.view_layer.update()
attachments=[]
for ob in list(scene.objects):
    if ob==root or ob.type in ('CAMERA','LIGHT') or ob.name=='Seamless plain charcoal backdrop':
        continue
    ob.parent=root
    # All source objects are unparented and the root is identity; retaining their
    # local transforms avoids stale evaluated matrix_world values on new meshes.
    attachments.append(ob.name)

scene.render.resolution_x=768
scene.render.resolution_y=768
scene.render.resolution_percentage=100
scene.render.fps=24
scene.render.fps_base=1
scene.frame_start=1
scene.frame_end=96
scene.render.use_persistent_data=True
scene.cycles.samples=48
scene.cycles.adaptive_threshold=.025
scene.cycles.use_denoising=True
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGBA'
scene.render.image_settings.color_depth='8'

started=time.time()
for i in range(96):
    target=frames/f'frame-{i+1:04d}.png'
    scene.frame_set(i+1)
    root.rotation_euler=(0,0,-math.tau*i/96)
    bpy.context.view_layer.update()
    if target.exists():
        print('RESUME SKIP',CARD,i+1,flush=True)
        continue
    scene.render.filepath=str(target)
    bpy.ops.render.render(write_still=True)
    print('FRAME_DONE',CARD,i+1,'elapsed',round(time.time()-started,1),flush=True)

output=ROOT/'outputs/avatar-rotations'/filename
subprocess.run([
 '/opt/homebrew/bin/ffmpeg','-hide_banner','-loglevel','error','-y',
 '-framerate','24','-start_number','1','-i',str(frames/'frame-%04d.png'),
 '-frames:v','96','-c:v','libvpx-vp9','-pix_fmt','yuva420p',
 '-crf','26','-b:v','0','-auto-alt-ref','0','-row-mt','1',
 '-deadline','good','-cpu-used','4','-threads','4','-an',str(output)
],check=True)
record={
 'file':'avatar-rotations/'+filename,'source_card':CARD,'label':label,
 'fps':24,'frames':96,'duration':4,'width':768,'height':768,
 'axis':'world Z','direction':'negative Z; front moves right to left',
 'angle_degrees_start':0,'angle_degrees_step':-3.75,
 'transparent_canvas':True,'attachments':attachments,
 'elapsed_seconds':round(time.time()-started,1)
}
(OWN/f'card-{CARD:02d}-result.json').write_text(json.dumps(record,indent=2)+'\n')
print('ANIMATION_DONE',output,flush=True)
