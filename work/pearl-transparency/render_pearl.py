"""Three increasingly transparent pink pearl materials, on the shared white set."""
from pathlib import Path
import sys
import json
import subprocess
import importlib.util
import bpy

ROOT=Path(__file__).resolve().parents[2]
OWN=ROOT/'work/pearl-transparency'
OWN.mkdir(parents=True,exist_ok=True)
SOURCE=ROOT/'work/styles/render_styles.py'
sys.argv=['blender','--','h']
context={'__file__':str(SOURCE),'__name__':'pearl_scene_setup'}
source=SOURCE.read_text()
source=source.split("print('Rendering',STYLE.upper(),title,flush=True)",1)[0]
exec(compile(source,str(SOURCE),'exec'),context)
scene=context['scene']
body=context['body']
rgb=context['rgb']
prop=context['prop']
material=context['material']

spec=importlib.util.spec_from_file_location('white_studio',ROOT/'work/white_studio.py')
white=importlib.util.module_from_spec(spec)
spec.loader.exec_module(white)
white.configure_white(scene)
scene.cycles.samples=256
scene.cycles.adaptive_threshold=.006
scene.cycles.max_bounces=20
scene.cycles.transmission_bounces=16
scene.cycles.transparent_max_bounces=16

VARIANTS=[
 {'index':1,'label':'Milky translucent opal','transmission':.62,'subsurface':.12,'roughness':.19,
  'base_rgb':[246,187,216],'coat':.55,'coat_roughness':.15,'thin_film':250,'absorption':.15,
  'ior':1.46,'subsurface_scale':.20},
 {'index':2,'label':'Clear pink pearl resin','transmission':.88,'subsurface':.040,'roughness':.105,
  'base_rgb':[251,215,235],'coat':.43,'coat_roughness':.105,'thin_film':280,'absorption':.09,
  'ior':1.46,'subsurface_scale':.12},
 {'index':3,'label':'Iridescent rose glass','transmission':.985,'subsurface':.006,'roughness':.055,
  'base_rgb':[255,237,248],'coat':.27,'coat_roughness':.07,'thin_film':310,'absorption':.045,
  'ior':1.45,'subsurface_scale':.07},
]
PIL_PYTHON='/Users/ajay.alfred/Documents/Codex/2026-11-12/c/work/imagegen/.venv/bin/python'
results=[]
for variant in VARIANTS:
    name=variant['label']
    base=rgb(variant['base_rgb'])
    mat,bs=material(name,base,variant['roughness'])
    prop(bs,'Transmission Weight',variant['transmission'])
    prop(bs,'IOR',variant['ior'])
    prop(bs,'Subsurface Weight',variant['subsurface'])
    prop(bs,'Subsurface Scale',variant['subsurface_scale'])
    prop(bs,'Subsurface Radius',(1,.40,.65))
    prop(bs,'Coat Weight',variant['coat'])
    prop(bs,'Coat Roughness',variant['coat_roughness'])
    prop(bs,'Thin Film Thickness',variant['thin_film'])
    prop(bs,'Thin Film IOR',1.20)
    # A restrained grazing-angle lilac shift beneath the clear pearl glaze.
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    facing=nodes.new('ShaderNodeLayerWeight')
    ramp=nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.05
    ramp.color_ramp.elements[0].color=(*base,1)
    ramp.color_ramp.elements[1].position=.95
    lilac=rgb((max(variant['base_rgb'][0]-12,0),variant['base_rgb'][1],min(variant['base_rgb'][2]+6,255)))
    ramp.color_ramp.elements[1].color=(*lilac,1)
    links.new(facing.outputs['Facing'],ramp.inputs[0])
    links.new(ramp.outputs[0],bs.inputs['Base Color'])
    absorption=nodes.new('ShaderNodeVolumeAbsorption')
    absorption.inputs['Color'].default_value=(*rgb((245,145,197)),1)
    absorption.inputs['Density'].default_value=variant['absorption']
    links.new(absorption.outputs[0],nodes.get('Material Output').inputs['Volume'])
    body.data.materials.clear()
    body.data.materials.append(mat)
    raw=OWN/f"pearl-{variant['index']:02d}-rgba.png"
    output=ROOT/'outputs'/f"h-pearl-transparent-{variant['index']:02d}.png"
    scene.render.filepath=str(raw)
    print('Rendering pearl variation:',name,flush=True)
    bpy.ops.render.render(write_still=True)
    subprocess.run([PIL_PYTHON,str(ROOT/'work/white_studio.py'),str(raw),str(output)],check=True)
    results.append({'file':output.name,'label':name,'parameters':variant})
    (OWN/'variants.json').write_text(json.dumps(results,indent=2)+'\n')
    print('Completed',output,flush=True)
