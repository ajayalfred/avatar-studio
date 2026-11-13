"""Rerender an existing progression cell against white without changing history."""
from pathlib import Path
import json
import runpy
import shutil
import subprocess
import sys
import bpy

ROOT=Path(__file__).resolve().parents[2]
CELL=int(sys.argv[sys.argv.index('--')+1])
items=json.loads((ROOT/'work/avatar-progression/manifest.json').read_text())
item=items[CELL-1]
PIL_PYTHON='/Users/ajay.alfred/Documents/Codex/2026-11-12/c/work/imagegen/.venv/bin/python'
OLD=Path('/Users/ajay.alfred/Documents/Codex/2026-11-12/c/work/felt')

if CELL<=3:
    name={1:'render_felt_bead_eyes.py',2:'render_felt_large_white_eyes.py',3:'render_felt.py'}[CELL]
    source=(OLD/name).read_text()
    source=source[:source.index('if not PREVIEW:\n    bpy.ops.wm.save_as_mainfile')]
    virtual=ROOT/'work/white-history'/name
    sys.argv=['blender']
else:
    style='bcdefgh'[CELL-4]
    virtual=ROOT/'work/styles/render_styles.py'
    source=virtual.read_text()
    source=source[:source.index("print('Rendering',STYLE.upper(),title,flush=True)")]
    sys.argv=['blender','--',style]

ns={'__file__':str(virtual),'__name__':'__scene_setup__'}
exec(compile(source,str(virtual),'exec'),ns)
scene=bpy.context.scene
shared=runpy.run_path(str(ROOT/'work/white_studio.py'))
shared['configure_white'](scene)
scene.render.resolution_x=1536
scene.render.resolution_y=1536
scene.render.resolution_percentage=100
raw=ROOT/'work/white-history'/f'{CELL:02d}-white-rgba.png'
scene.render.filepath=str(raw)
print('Rendering white history cell',CELL,item['label'],flush=True)
bpy.ops.render.render(write_still=True)
target=ROOT/'outputs'/item['file']
subprocess.run([PIL_PYTHON,str(ROOT/'work/white_studio.py'),str(raw),str(target)],check=True)
if CELL==1:
    shutil.copyfile(target,ROOT/'outputs/a-felt-puppet.png')
elif CELL>=4:
    canonical=ns['STYLES']['bcdefgh'[CELL-4]][0]
    shutil.copyfile(target,ROOT/'outputs'/canonical)
print('Updated white history cell',CELL,'at',target,flush=True)
