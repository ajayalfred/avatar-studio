"""Render a remaining Omnigent material, with the first felt image's face.

Use Blender in background mode with --python this-file -- b (or c through h).
Every successful final is appended to the standalone progression gallery.
"""
from pathlib import Path
import bpy
import math
import json
import random
import sys
import shutil
import runpy
import numpy as np
from mathutils import Vector

ROOT=Path(__file__).resolve().parents[2]
ARGS=sys.argv[sys.argv.index('--')+1:]
STYLE=ARGS[0].lower()
STYLES={
 'b':('b-claymation.png','Claymation'),
 'c':('c-playful-collectible.png','Playful collectible'),
 'd':('d-professional-companion.png','Professional companion'),
 'e':('e-serious-focused.png','Serious / focused'),
 'f':('f-plush-mascot.png','Plush mascot'),
 'g':('g-jelly-gummy.png','Jelly / gummy'),
 'h':('h-pearlescent-sculpture.png','Pearlescent sculpture'),
}
assert STYLE in STYLES
random.seed(837)
np.random.seed(837)
DATA=json.loads((ROOT/'work/felt/reference-measurements.json').read_text())
bpy.ops.wm.open_mainfile(filepath=str(ROOT/'work/styles/base-felt-scene.blend'))
body=bpy.data.objects['Omnigent | five rounded points']
for ob in list(bpy.data.objects):
    if ob==body or ob.type in ('LIGHT','CAMERA') or ob.name=='Seamless plain charcoal backdrop':
        continue
    bpy.data.objects.remove(ob,do_unlink=True)

def linear(v):
    v=v/255
    return v/12.92 if v<=.04045 else ((v+.055)/1.055)**2.4
def rgb(values): return tuple(linear(v) for v in values)
PINK=rgb(DATA['brand_srgb'])
def material(name,color,roughness):
    mat=bpy.data.materials.new(name)
    mat.use_nodes=True
    bs=mat.node_tree.nodes.get('Principled BSDF')
    bs.inputs['Base Color'].default_value=(*color,1)
    bs.inputs['Roughness'].default_value=roughness
    return mat,bs
def prop(bs,name,value):
    if name in bs.inputs: bs.inputs[name].default_value=value
def noise(mat,scale,detail=2):
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    coord=nodes.new('ShaderNodeTexCoord')
    tex=nodes.new('ShaderNodeTexNoise')
    tex.inputs['Scale'].default_value=scale
    tex.inputs['Detail'].default_value=detail
    tex.inputs['Roughness'].default_value=.7
    links.new(coord.outputs['Generated'],tex.inputs['Vector'])
    return tex
def bump(mat,bs,source,distance,strength,previous=None):
    node=mat.node_tree.nodes.new('ShaderNodeBump')
    node.inputs['Distance'].default_value=distance
    node.inputs['Strength'].default_value=strength
    mat.node_tree.links.new(source,node.inputs['Height'])
    if previous: mat.node_tree.links.new(previous,node.inputs['Normal'])
    mat.node_tree.links.new(node.outputs['Normal'],bs.inputs['Normal'])
    return node.outputs['Normal']
def tint_noise(mat,bs,source,base,lo=.9,hi=1.05):
    ramp=mat.node_tree.nodes.new('ShaderNodeValToRGB')
    ramp.color_ramp.elements[0].position=.15
    ramp.color_ramp.elements[0].color=(*(v*lo for v in base),1)
    ramp.color_ramp.elements[1].position=.85
    ramp.color_ramp.elements[1].color=(*(min(1,v*hi) for v in base),1)
    mat.node_tree.links.new(source,ramp.inputs[0])
    mat.node_tree.links.new(ramp.outputs[0],bs.inputs['Base Color'])

RAD=np.array(DATA['radii'])
DEPTH=.57
def radius(theta):
    q=(theta%math.tau)/math.tau*len(RAD)
    i=int(q)%len(RAD)
    return float(RAD[i]*(1-q%1)+RAD[(i+1)%len(RAD)]*(q%1))
def surface(s,theta):
    r=radius(theta)
    depth=DEPTH*(1+s*s*(.012*math.sin(theta*7+s*11)+.008*math.cos(theta*11-s*9)))
    return Vector((s*r*math.cos(theta),-depth*math.sqrt(max(0,1-s*s)),s*r*math.sin(theta)))
def surface_xy(x,z):
    theta=math.atan2(z,x)
    s=math.sqrt(x*x+z*z)/radius(theta)
    return surface(min(s,.99999),theta)
def normal(s,theta):
    a=surface(min(s+.0001,.999999),theta)-surface(max(s-.0001,.00001),theta)
    b=surface(s,theta+.0001)-surface(s,theta-.0001)
    n=a.cross(b).normalized()
    return -n if n.y>0 else n
def curve(name,paths,mat,width,cyclic=False,taper=False):
    data=bpy.data.curves.new(name,'CURVE')
    data.dimensions='3D'
    data.resolution_u=1
    data.bevel_depth=width
    data.bevel_resolution=0 if taper else 2
    for path in paths:
        sp=data.splines.new('POLY')
        sp.points.add(len(path)-1)
        sp.points.foreach_set('co',np.array([(*p,1) for p in path],dtype=np.float32).ravel())
        if taper: sp.points.foreach_set('radius',np.linspace(1,.13,len(path),dtype=np.float32))
        sp.use_cyclic_u=cyclic
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    data.materials.append(mat)
    return ob
def sphere(name,location,scale,mat,segments=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=segments,ring_count=32,location=location)
    ob=bpy.context.object
    ob.name=name
    ob.scale=scale
    ob.data.materials.append(mat)
    for polygon in ob.data.polygons: polygon.use_smooth=True
    return ob

def fingerprints(mat,bs,previous):
    nodes,links=mat.node_tree.nodes,mat.node_tree.links
    coord=nodes.new('ShaderNodeTexCoord')
    sep=nodes.new('ShaderNodeSeparateXYZ')
    links.new(coord.outputs['Object'],sep.inputs[0])
    plane=nodes.new('ShaderNodeCombineXYZ')
    links.new(sep.outputs['X'],plane.inputs['X'])
    links.new(sep.outputs['Z'],plane.inputs['Z'])
    current=None
    for x,z,aspect,size in [(-1.40,.48,1.7,.34),(.18,1.42,1.4,.28),(1.45,.36,1.6,.30),(-.42,-1.23,1.8,.30)]:
        sub=nodes.new('ShaderNodeVectorMath'); sub.operation='SUBTRACT'
        links.new(plane.outputs[0],sub.inputs[0]); sub.inputs[1].default_value=(x,0,z)
        scale=nodes.new('ShaderNodeVectorMath'); scale.operation='MULTIPLY'
        links.new(sub.outputs[0],scale.inputs[0]); scale.inputs[1].default_value=(1,0,aspect)
        length=nodes.new('ShaderNodeVectorMath'); length.operation='LENGTH'
        links.new(scale.outputs[0],length.inputs[0])
        freq=nodes.new('ShaderNodeMath'); freq.operation='MULTIPLY'
        freq.inputs[1].default_value=530
        links.new(length.outputs['Value'],freq.inputs[0])
        sine=nodes.new('ShaderNodeMath'); sine.operation='SINE'
        links.new(freq.outputs[0],sine.inputs[0])
        mask=nodes.new('ShaderNodeMapRange')
        mask.interpolation_type='SMOOTHERSTEP'
        mask.inputs['From Min'].default_value=size*.20
        mask.inputs['From Max'].default_value=size
        mask.inputs['To Min'].default_value=1
        mask.inputs['To Max'].default_value=0
        links.new(length.outputs['Value'],mask.inputs[0])
        mul=nodes.new('ShaderNodeMath'); mul.operation='MULTIPLY'
        links.new(sine.outputs[0],mul.inputs[0]); links.new(mask.outputs[0],mul.inputs[1])
        if current:
            add=nodes.new('ShaderNodeMath'); add.operation='ADD'
            links.new(current,add.inputs[0]); links.new(mul.outputs[0],add.inputs[1])
            current=add.outputs[0]
        else: current=mul.outputs[0]
    return bump(mat,bs,current,.005,.26,previous)

def make_material(style):
    if style=='b':
        mat,bs=material('Pink plasticine | waxy hand-sculpted clay',PINK,.69)
        prop(bs,'Subsurface Weight',.07); prop(bs,'Subsurface Scale',.09)
        prop(bs,'Specular IOR Level',.28)
        broad=noise(mat,22,3)
        tint_noise(mat,bs,broad.outputs['Fac'],PINK,.90,1.05)
        normal_out=bump(mat,bs,broad.outputs['Fac'],.022,.18)
        fine=noise(mat,145,2)
        normal_out=bump(mat,bs,fine.outputs['Fac'],.005,.18,normal_out)
        fingerprints(mat,bs,normal_out)
    elif style=='c':
        mat,bs=material('Bright Omnigent pink | glossy collectible vinyl',PINK,.16)
        prop(bs,'IOR',1.47); prop(bs,'Coat Weight',.4); prop(bs,'Coat Roughness',.11)
        prop(bs,'Subsurface Weight',.025); prop(bs,'Subsurface Scale',.07)
    elif style=='d':
        color=rgb((199,127,150))
        mat,bs=material('Muted rose | satin soft-touch resin',color,.48)
        prop(bs,'Specular IOR Level',.30); prop(bs,'Sheen Weight',.15)
        prop(bs,'Coat Weight',.055); prop(bs,'Coat Roughness',.40)
        fine=noise(mat,850,2)
        bump(mat,bs,fine.outputs['Fac'],.0015,.12)
    elif style=='e':
        color=rgb((169,82,116))
        mat,bs=material('Deep dusty pink | matte mineral resin',color,.91)
        prop(bs,'Specular IOR Level',.22)
        grain=noise(mat,570,2)
        tint_noise(mat,bs,grain.outputs['Fac'],color,.76,1.13)
        bump(mat,bs,grain.outputs['Fac'],.006,.36)
    elif style=='f':
        color=rgb((231,109,162))
        mat,bs=material('Pink short-pile velvet | softly stuffed plush',color,.75)
        prop(bs,'Sheen Weight',.85); prop(bs,'Sheen Roughness',.50)
        prop(bs,'Specular IOR Level',.22); prop(bs,'Subsurface Weight',.035)
        tex=noise(mat,88,2)
        tint_noise(mat,bs,tex.outputs['Fac'],color,.92,1.035)
        bump(mat,bs,tex.outputs['Fac'],.003,.12)
    elif style=='g':
        color=rgb((242,117,173))
        mat,bs=material('Translucent pink gummy | soft candy gel',color,.145)
        prop(bs,'IOR',1.43); prop(bs,'Transmission Weight',.68)
        prop(bs,'Subsurface Weight',.11); prop(bs,'Subsurface Scale',.30)
        prop(bs,'Subsurface Radius',(1,.35,.55))
        prop(bs,'Coat Weight',.16); prop(bs,'Coat Roughness',.10)
        absorb=mat.node_tree.nodes.new('ShaderNodeVolumeAbsorption')
        absorb.inputs['Color'].default_value=(*rgb((245,120,180)),1)
        absorb.inputs['Density'].default_value=.40
        mat.node_tree.links.new(absorb.outputs[0],mat.node_tree.nodes.get('Material Output').inputs['Volume'])
    else:
        color=rgb((229,143,185))
        mat,bs=material('Pink porcelain | restrained pearl glaze',color,.22)
        prop(bs,'IOR',1.5); prop(bs,'Coat Weight',.72); prop(bs,'Coat Roughness',.13)
        prop(bs,'Subsurface Weight',.10); prop(bs,'Subsurface Scale',.13)
        prop(bs,'Thin Film Thickness',340); prop(bs,'Thin Film IOR',1.32)
        nodes,links=mat.node_tree.nodes,mat.node_tree.links
        angle=nodes.new('ShaderNodeLayerWeight')
        ramp=nodes.new('ShaderNodeValToRGB')
        ramp.color_ramp.elements[0].color=(*rgb((230,145,184)),1)
        ramp.color_ramp.elements[1].color=(*rgb((199,145,208)),1)
        middle=ramp.color_ramp.elements.new(.6); middle.color=(*rgb((237,159,187)),1)
        links.new(angle.outputs['Facing'],ramp.inputs[0])
        links.new(ramp.outputs[0],bs.inputs['Base Color'])
    return mat

body_mat=make_material(STYLE)
body.data.materials.clear()
body.data.materials.append(body_mat)

# Facial geometry and placement are copied from the very first felt render.
eye_rough={'b':.62,'c':.18,'d':.38,'e':.63,'f':.9,'g':.20,'h':.17}[STYLE]
eye_mat,eye_bs=material('Original dark oval eyes',rgb((19,16,23)),eye_rough)
prop(eye_bs,'Coat Weight',.18 if STYLE in 'cgh' else .035)
prop(eye_bs,'Coat Roughness',.18)
smile_mat,smile_bs=material('Original simple curved smile',rgb((22,17,24)),.75 if STYLE!='f' else .94)
if STYLE=='f':
    for mat,bs in [(eye_mat,eye_bs),(smile_mat,smile_bs)]:
        prop(bs,'Sheen Weight',.3)
        tex=noise(mat,150,2)
        bump(mat,bs,tex.outputs['Fac'],.004,.25)
for i,(x,z) in enumerate(DATA['eyes']):
    p=surface_xy(x,z)
    depth=.035 if STYLE=='f' else .080
    sphere('Original black oval eye '+str(i+1),(x,p.y-.039,z),(DATA['eye_width']/2,depth,DATA['eye_height']/2),eye_mat,64)

smile=DATA['smile']
smile_path=[]
for i in range(81):
    u=-1+2*i/80
    x=smile['center_x']+u*smile['half_width']
    z=smile['bottom_z']+(smile['top_z']-smile['bottom_z'])*u*u
    p=surface_xy(x,z); p.y-=.014
    smile_path.append(p)
curve('Original upward smile',[smile_path],smile_mat,.021)
for p in [smile_path[0],smile_path[-1]]:
    sphere('Rounded smile endpoint',p,(.021,.021,.021),smile_mat,24)

def add_plush_details():
    thread,bs=material('Matching velvet perimeter thread',rgb((209,84,139)),.83)
    seam=[surface(.983,t)+normal(.983,t)*.003 for t in np.linspace(0,math.tau,720,endpoint=False)]
    curve('Delicate plush perimeter seam',[seam],thread,.003,True)
    stitches=[]
    for t in np.linspace(0,math.tau,210,endpoint=False):
        path=[]
        for u in np.linspace(0,1,5):
            s=.979+(u-.5)*.008
            tt=t+(u-.5)*.008
            path.append(surface(s,tt)+normal(s,tt)*(.004+.003*math.sin(math.pi*u)))
        stitches.append(path)
    curve('Fine perimeter stitching',stitches,thread,.002)
    velvet_mats=[]
    for factor in [.9,1.08]:
        m,n=material('Directional velvet pile',tuple(min(v*factor,1) for v in rgb((231,109,162))),.8)
        prop(n,'Sheen Weight',.7); prop(n,'Specular IOR Level',.22)
        velvet_mats.append(m)
    paths=[[],[]]
    for _ in range(110000):
        theta=random.random()*math.tau
        s=math.sqrt(random.uniform(.0002,.9993))
        p=surface(s,theta); n=normal(s,theta)
        direction=Vector((.25,0,-1))
        tangent=(direction-n*direction.dot(n)).normalized()
        height=random.uniform(.010,.022)
        path=[]
        for u in [0,.33,.67,1]:
            path.append(p+n*(.0008+height*u)+tangent*(height*.55*u*u))
        paths[0 if random.random()<.72 else 1].append(path)
    for i,group in enumerate(paths): curve('Soft directional velvet nap '+str(i),group,velvet_mats[i],.00075,taper=True)
    # Dense parallel satin stitches fit inside the original oval eye silhouette.
    stitch_paths=[]
    for x,z in DATA['eyes']:
        for dz in np.linspace(-DATA['eye_height']*.46,DATA['eye_height']*.46,30):
            half=DATA['eye_width']/2*math.sqrt(max(0,1-(dz/(DATA['eye_height']/2))**2))*.93
            path=[]
            for u in np.linspace(-1,1,8):
                xx=x+u*half; zz=z+dz
                q=surface_xy(xx,zz)
                q.y-=.039+.035*math.sqrt(max(0,1-u*u*.8-(dz/(DATA['eye_height']/2))**2))+.002
                path.append(q)
            stitch_paths.append(path)
    curve('Neat black embroidered oval stitches',stitch_paths,eye_mat,.0018)

def add_gummy_bubbles():
    mat=bpy.data.materials.new('Tiny air cavities inside gummy')
    mat.use_nodes=True
    nodes=mat.node_tree.nodes; nodes.clear()
    glass=nodes.new('ShaderNodeBsdfGlass')
    glass.inputs['Color'].default_value=(1,1,1,1)
    glass.inputs['Roughness'].default_value=.06
    glass.inputs['IOR'].default_value=1/1.43
    out=nodes.new('ShaderNodeOutputMaterial')
    mat.node_tree.links.new(glass.outputs[0],out.inputs['Surface'])
    positions=[(-1.36,.51),(-1.59,.35),(1.28,.56),(1.57,.30),(.05,1.42),(-.18,1.1),
               (.64,.19),(-.62,.07),(.77,-1.25),(-.73,-1.40),(.19,-.91),(-.25,-.98),
               (.40,.72),(-.33,.60),(1.18,.16),(-.88,.72)]
    for i,(x,z) in enumerate(positions):
        p=surface_xy(x,z)
        p.y+=random.uniform(.07,.22)
        r=random.uniform(.010,.024)
        sphere('Suspended air bubble '+str(i+1),p,(r,r*.85,r*1.1),mat,24)

if STYLE=='f': add_plush_details()
if STYLE=='g': add_gummy_bubbles()

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=224 if STYLE=='g' else 144
scene.cycles.use_denoising=True
scene.cycles.adaptive_threshold=.009
scene.cycles.max_bounces=16 if STYLE=='g' else 8
scene.cycles.transmission_bounces=12
scene.cycles.transparent_max_bounces=12
scene.render.resolution_x=1536
scene.render.resolution_y=1536
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
pref=bpy.context.preferences.addons['cycles'].preferences
pref.compute_device_type='METAL'
pref.get_devices()
for dev in pref.devices: dev.use=dev.type=='METAL'
scene.cycles.device='GPU' if any(dev.use for dev in pref.devices) else 'CPU'
filename,title=STYLES[STYLE]
target=ROOT/'outputs'/filename
scene.render.filepath=str(target)
print('Rendering',STYLE.upper(),title,flush=True)
# Keep white studio light through glass, but publish a genuinely transparent canvas.
sys.path.insert(0,str(ROOT/'work'))
from white_studio import configure_white
configure_white(scene)
raw=ROOT/'work/styles'/('raw-white-'+filename)
scene.render.filepath=str(raw)
bpy.ops.render.render(write_still=True)
shutil.copyfile(raw,target)

# Preserve each completed render in the next cell; never overwrite gallery history.
manifest_path=ROOT/'work/avatar-progression/manifest.json'
manifest=json.loads(manifest_path.read_text())
number=len(manifest)+1
relative=f'avatar-progression/{number:02d}-{filename}'
shutil.copyfile(target,ROOT/'outputs'/relative)
manifest.append({'file':relative,'label':f'{number:02d} · {STYLE.upper()} — {title}'})
manifest_path.write_text(json.dumps(manifest,indent=2)+'\n')
runpy.run_path(str(ROOT/'work/avatar-progression/build_gallery.py'),run_name='__main__')
print('Finished',target,'and appended gallery cell',number,flush=True)
