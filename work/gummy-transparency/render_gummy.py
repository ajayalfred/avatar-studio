"""Three physically transmissive gummy variants, using the shared studio."""
from pathlib import Path
import sys
import importlib.util
import subprocess
import json

ROOT=Path(__file__).resolve().parents[2]
index=int(sys.argv[sys.argv.index('--')+1])
variants=[
    {'number':1,'filename':'g-jelly-transparent-01.png','label':'G — Soft clear gel',
     'color_srgb':[247,159,198],'transmission':.88,'subsurface':.055,'roughness':.12,'density':.16,'coat':.15},
    {'number':2,'filename':'g-jelly-transparent-02.png','label':'G — Clear rose gummy',
     'color_srgb':[251,192,217],'transmission':.965,'subsurface':.022,'roughness':.075,'density':.07,'coat':.12},
    {'number':3,'filename':'g-jelly-transparent-03.png','label':'G — Near-clear blush',
     'color_srgb':[254,221,236],'transmission':.997,'subsurface':.006,'roughness':.043,'density':.025,'coat':.08},
]
variant=variants[index-1]
source=ROOT/'work/styles/render_styles.py'
setup=source.read_text().split("print('Rendering',STYLE.upper(),title,flush=True)")[0]
namespace={'__file__':str(source),'__name__':'gummy_variant_setup'}
sys.argv=['blender','--','g']
exec(compile(setup,str(source),'exec'),namespace)
import bpy
scene=bpy.context.scene
mat=namespace['body_mat']
bs=mat.node_tree.nodes.get('Principled BSDF')
rgb=namespace['rgb']
bs.inputs['Base Color'].default_value=(*rgb(variant['color_srgb']),1)
bs.inputs['Transmission Weight'].default_value=variant['transmission']
bs.inputs['Subsurface Weight'].default_value=variant['subsurface']
bs.inputs['Subsurface Scale'].default_value=.19
bs.inputs['Roughness'].default_value=variant['roughness']
bs.inputs['IOR'].default_value=1.43
bs.inputs['Coat Weight'].default_value=variant['coat']
bs.inputs['Coat Roughness'].default_value=.075
bs.inputs['Alpha'].default_value=1
for node in mat.node_tree.nodes:
    if node.bl_idname=='ShaderNodeVolumeAbsorption':
        node.inputs['Density'].default_value=variant['density']
        node.inputs['Color'].default_value=(*rgb((246,126,184)),1)

spec=importlib.util.spec_from_file_location('shared_white_studio',ROOT/'work/white_studio.py')
studio=importlib.util.module_from_spec(spec)
spec.loader.exec_module(studio)
studio.configure_white(scene)
scene.cycles.samples=224
scene.cycles.adaptive_threshold=.008
scene.cycles.max_bounces=18
scene.cycles.transmission_bounces=14
raw=ROOT/'work/gummy-transparency'/f'gummy-{index:02d}-rgba.png'
target=ROOT/'outputs'/variant['filename']
scene.render.filepath=str(raw)
print('Rendering gummy variant',index,variant,flush=True)
bpy.ops.render.render(write_still=True)
subprocess.run([
    '/Users/ajay.alfred/Documents/Codex/2026-11-12/c/work/imagegen/.venv/bin/python',
    str(ROOT/'work/white_studio.py'),str(raw),str(target)
],check=True)
record=dict(variant)
record.update({'output':str(target),'dimensions':[1536,1536],'background':'pure white RGB 255','alpha_fading':False,'ior':1.43})
(ROOT/'work/gummy-transparency'/f'variant-{index:02d}.json').write_text(json.dumps(record,indent=2)+'\n')
print('Finished',target,flush=True)
