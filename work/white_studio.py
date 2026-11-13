"""Shared white studio setup and lossless white PNG compositing.

Blender calls configure_white(scene). The existing local Pillow runtime calls:
python work/white_studio.py raw-rgba.png finished-rgb.png
"""
from pathlib import Path

def configure_white(scene):
    import bpy
    backdrop=bpy.data.objects.get('Seamless plain charcoal backdrop')
    if backdrop:
        mat=bpy.data.materials.new('White studio backdrop visible through transmission')
        mat.use_nodes=True
        nodes=mat.node_tree.nodes
        nodes.clear()
        emission=nodes.new('ShaderNodeEmission')
        emission.inputs['Color'].default_value=(1,1,1,1)
        emission.inputs['Strength'].default_value=3.0
        output=nodes.new('ShaderNodeOutputMaterial')
        mat.node_tree.links.new(emission.outputs[0],output.inputs['Surface'])
        backdrop.data.materials.clear()
        backdrop.data.materials.append(mat)
        backdrop.visible_camera=False
        backdrop.visible_diffuse=False
        backdrop.visible_glossy=False
        backdrop.visible_shadow=False
        backdrop.visible_transmission=True
    scene.render.film_transparent=True
    scene.render.image_settings.file_format='PNG'
    scene.render.image_settings.color_mode='RGBA'
    scene.render.image_settings.color_depth='8'
    if hasattr(scene.cycles,'film_transparent_glass'):
        scene.cycles.film_transparent_glass=False

def flatten_white(source,target):
    from PIL import Image
    source=Path(source)
    target=Path(target)
    with Image.open(source) as image:
        rgba=image.convert('RGBA')
        white=Image.new('RGBA',rgba.size,(255,255,255,255))
        white.alpha_composite(rgba)
        target.parent.mkdir(parents=True,exist_ok=True)
        white.convert('RGB').save(target)

if __name__=='__main__':
    import sys
    flatten_white(sys.argv[1],sys.argv[2])
