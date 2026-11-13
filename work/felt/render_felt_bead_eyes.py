"""A reference-matched, procedural Omnigent felt puppet. No remote API."""
from pathlib import Path
import bpy
import math
import json
import random
import sys
import numpy as np
from mathutils import Vector

ROOT = Path(__file__).resolve().parents[2]
DATA = json.loads((ROOT/'work/felt/reference-measurements.json').read_text())
ARGS = sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else []
PREVIEW = '--preview' in ARGS
random.seed(837)
np.random.seed(837)
bpy.ops.object.select_all(action='SELECT')
bpy.ops.object.delete(use_global=False)
for block in list(bpy.data.materials):
    bpy.data.materials.remove(block)

def linear(v):
    v = v/255.0
    return v/12.92 if v <= .04045 else ((v+.055)/1.055)**2.4

PINK = tuple(linear(v) for v in DATA['brand_srgb'])
def principled(name, color, roughness=.5):
    mat = bpy.data.materials.new(name)
    mat.use_nodes=True
    node = mat.node_tree.nodes.get('Principled BSDF')
    node.inputs['Base Color'].default_value=(*color,1)
    node.inputs['Roughness'].default_value=roughness
    return mat,node

felt,bs = principled('Omnigent pink | dense wool felt',PINK,.87)
bs.inputs['Sheen Weight'].default_value=.38
bs.inputs['Sheen Roughness'].default_value=.82
bs.inputs['Specular IOR Level'].default_value=.24
bs.inputs['Subsurface Weight'].default_value=.025
nodes,links = felt.node_tree.nodes,felt.node_tree.links
coord = nodes.new('ShaderNodeTexCoord')
noise = nodes.new('ShaderNodeTexNoise')
noise.inputs['Scale'].default_value=195
noise.inputs['Detail'].default_value=3
noise.inputs['Roughness'].default_value=.8
links.new(coord.outputs['Generated'],noise.inputs['Vector'])
ramp=nodes.new('ShaderNodeValToRGB')
ramp.color_ramp.elements[0].position=.17
ramp.color_ramp.elements[0].color=(*(v*.64 for v in PINK),1)
ramp.color_ramp.elements[1].position=.82
ramp.color_ramp.elements[1].color=(*(min(1,v*1.22) for v in PINK),1)
links.new(noise.outputs['Fac'],ramp.inputs[0])
links.new(ramp.outputs[0],bs.inputs['Base Color'])
micro = nodes.new('ShaderNodeTexNoise')
micro.inputs['Scale'].default_value=640
micro.inputs['Detail'].default_value=2
links.new(coord.outputs['Generated'],micro.inputs['Vector'])
bump=nodes.new('ShaderNodeBump')
bump.inputs['Strength'].default_value=.36
bump.inputs['Distance'].default_value=.014
links.new(micro.outputs['Fac'],bump.inputs['Height'])
links.new(bump.outputs['Normal'],bs.inputs['Normal'])

fiber_mats=[]
for label,factor in [('base',.88),('light',1.13),('deep',.65)]:
    m,n=principled('Short pink wool fibers | '+label,tuple(min(v*factor,1) for v in PINK),.88)
    n.inputs['Sheen Weight'].default_value=.5
    n.inputs['Specular IOR Level'].default_value=.18
    fiber_mats.append(m)

black, black_bs=principled('Black oval craft beads',(linear(19),linear(16),linear(23)),.23)
black_bs.inputs['Coat Weight'].default_value=.18
black_bs.inputs['Coat Roughness'].default_value=.18
smile_mat,sb=principled('Thin black felt smile',(linear(22),linear(17),linear(24)),.91)
sb.inputs['Sheen Weight'].default_value=.15
seam_mat,ss=principled('Subtle inset seam',tuple(v*.69 for v in PINK),.9)
thread_mat,ts=principled('Matching pink seam thread',tuple(v*.98 for v in PINK),.84)

RAD=np.array(DATA['radii'])
N=len(RAD)
DEPTH=.57
def radius(theta):
    q=(theta%math.tau)/math.tau*N
    i=int(q)%N
    return float(RAD[i]*(1-q%1)+RAD[(i+1)%N]*(q%1))

def surface(s,theta,back=False):
    r=radius(theta)
    x=s*r*math.cos(theta)
    z=s*r*math.sin(theta)
    # Small handmade undulations without changing the measured outline.
    depth=DEPTH*(1+s*s*(.012*math.sin(theta*7+s*11)+.008*math.cos(theta*11-s*9)))
    y=depth*math.sqrt(max(0,1-s*s))
    return Vector((x,y if back else -y,z))

def surface_xy(x,z):
    theta=math.atan2(z,x)
    s=math.sqrt(x*x+z*z)/radius(theta)
    return surface(min(s,.99999),theta)

def normal(s,theta):
    a=(surface(min(s+.0001,.999999),theta)-surface(max(s-.0001,.00001),theta))
    b=(surface(s,theta+.0001)-surface(s,theta-.0001))
    n=a.cross(b).normalized()
    if n.y>0: n=-n
    return n

# One closed rounded mesh, sampled in spherical rings so every tip is smooth.
angles=512
rings=108
verts=[(0,-DEPTH,0)]
for ring in range(1,rings):
    phi=math.pi*ring/rings
    s=math.sin(phi)
    for i in range(angles):
        p=surface(s,math.tau*i/angles,back=(phi>math.pi/2))
        verts.append(tuple(p))
back_index=len(verts)
verts.append((0,DEPTH,0))
faces=[]
for i in range(angles): faces.append((0,1+i,1+(i+1)%angles))
for ring in range(rings-2):
    start=1+ring*angles
    nxt=start+angles
    for i in range(angles):
        j=(i+1)%angles
        faces.append((start+i,nxt+i,nxt+j,start+j))
start=1+(rings-2)*angles
for i in range(angles): faces.append((start+i,back_index,start+(i+1)%angles))
mesh=bpy.data.meshes.new('Reference-traced inflated starfish mesh')
mesh.from_pydata(verts,[],faces)
mesh.update()
body=bpy.data.objects.new('Omnigent | five rounded points',mesh)
bpy.context.collection.objects.link(body)
mesh.materials.append(felt)
bpy.context.view_layer.objects.active=body
body.select_set(True)
bpy.ops.object.mode_set(mode='EDIT')
bpy.ops.mesh.select_all(action='SELECT')
bpy.ops.mesh.normals_make_consistent(inside=False)
bpy.ops.object.mode_set(mode='OBJECT')
for poly in mesh.polygons: poly.use_smooth=True
body.select_set(False)

def curve_object(name, paths, material, bevel, cyclic=False):
    cu=bpy.data.curves.new(name,'CURVE')
    cu.dimensions='3D'
    cu.resolution_u=1
    cu.bevel_depth=bevel
    cu.bevel_resolution=1
    for path in paths:
        sp=cu.splines.new('POLY')
        sp.points.add(len(path)-1)
        sp.points.foreach_set('co',np.array([(*p,1) for p in path],dtype=np.float32).ravel())
        sp.use_cyclic_u=cyclic
    ob=bpy.data.objects.new(name,cu)
    bpy.context.collection.objects.link(ob)
    cu.materials.append(material)
    return ob

# A quiet perimeter seam: matching thread and a fine crease at the side turn.
seam=[]
for i in range(720):
    t=math.tau*i/720
    p=surface(.983,t)+normal(.983,t)*.002
    seam.append(p)
curve_object('Faint handmade perimeter seam',[seam],seam_mat,.003,True)
stitches=[]
for i in range(155):
    t=math.tau*i/155
    path=[]
    for j in range(5):
        tt=t+(j/4-.5)*.014
        p=surface(.983,tt)+normal(.983,tt)*(.0037+.0015*math.sin(j/4*math.pi))
        path.append(p)
    stitches.append(path)
curve_object('Fine matching construction stitches',stitches,thread_mat,.0018)

# Tangential short fibers, separately modeled so the felt has real surface detail.
# These lie across the cloth with very short flyaways instead of plush-length fur.
fiber_paths=[[],[],[]]
count=62000 if PREVIEW else 100000
for _ in range(count):
    theta=random.random()*math.tau
    s=math.sqrt(random.uniform(.0001,.998))
    base=surface(s,theta)
    n=normal(s,theta)
    az=random.random()*math.tau
    tangent=Vector((math.cos(az),0,math.sin(az)))
    tangent=(tangent-n*tangent.dot(n)).normalized()
    length=random.uniform(.010,.026)
    lift=random.uniform(.001,.0048)
    if random.random()<.018: lift*=2.0
    path=[]
    for j in range(4):
        u=j/3
        p=base+tangent*((u-.5)*length)+n*(.001+math.sin(math.pi*u)*lift)
        path.append(p)
    idx=random.choices([0,1,2],[.66,.22,.12])[0]
    fiber_paths[idx].append(path)
for i,paths in enumerate(fiber_paths):
    ob=curve_object('Dense short felt fibers '+str(i),paths,fiber_mats[i],.00061)
    ob.data.bevel_resolution=0

# Dark oval bead eyes at the measured placement from the lavender reference.
for i,(x,z) in enumerate(DATA['eyes']):
    p=surface_xy(x,z)
    bpy.ops.mesh.primitive_uv_sphere_add(segments=64,ring_count=40,location=(x,p.y-.039,z))
    ob=bpy.context.object
    ob.name='Small black oval bead eye '+str(i+1)
    ob.scale=(DATA['eye_width']/2,.080,DATA['eye_height']/2)
    ob.data.materials.append(black)
    for poly in ob.data.polygons: poly.use_smooth=True

smile=DATA['smile']
path=[]
for i in range(81):
    u=-1+2*i/80
    x=smile['center_x']+u*smile['half_width']
    z=smile['bottom_z']+(smile['top_z']-smile['bottom_z'])*u*u
    p=surface_xy(x,z)
    p.y-=.014
    path.append(p)
curve_object('Original simple upward black felt smile',[path],smile_mat,.021)
for p in [path[0],path[-1]]:
    bpy.ops.mesh.primitive_uv_sphere_add(segments=24,ring_count=16,radius=.021,location=p)
    bpy.context.object.data.materials.append(smile_mat)
    for poly in bpy.context.object.data.polygons: poly.use_smooth=True

scene=bpy.context.scene
scene.render.engine='CYCLES'
scene.cycles.samples=40 if PREVIEW else 144
scene.cycles.use_denoising=True
scene.cycles.adaptive_threshold=.025 if PREVIEW else .01
scene.cycles.max_bounces=8
scene.cycles.diffuse_bounces=4
scene.cycles.glossy_bounces=4
scene.cycles.use_light_tree=True
try:
    pref=bpy.context.preferences.addons['cycles'].preferences
    pref.compute_device_type='METAL'
    pref.get_devices()
    gpu=False
    for dev in pref.devices:
        dev.use=dev.type=='METAL'
        gpu=gpu or dev.use
        print('Render device:',dev.name,dev.type,dev.use,flush=True)
    if gpu: scene.cycles.device='GPU'
except Exception as error:
    print('Using CPU renderer:',error,flush=True)

world=bpy.data.worlds.new('Soft neutral studio ambience')
scene.world=world
world.use_nodes=True
world.node_tree.nodes['Background'].inputs[0].default_value=(.22,.22,.25,1)
world.node_tree.nodes['Background'].inputs[1].default_value=.22

backdrop=bpy.data.materials.new('Plain charcoal background')
backdrop.use_nodes=True
bn=backdrop.node_tree.nodes
bn.clear()
emit=bn.new('ShaderNodeEmission')
emit.inputs['Color'].default_value=(linear(48),linear(46),linear(56),1)
emit.inputs['Strength'].default_value=1
out=bn.new('ShaderNodeOutputMaterial')
backdrop.node_tree.links.new(emit.outputs[0],out.inputs[0])
bpy.ops.mesh.primitive_plane_add(size=200,location=(0,2.5,0),rotation=(math.pi/2,0,0))
bpy.context.object.name='Seamless plain charcoal backdrop'
bpy.context.object.data.materials.append(backdrop)

def aim(ob,target):
    ob.rotation_euler=(Vector(target)-ob.location).to_track_quat('-Z','Y').to_euler()
def area(name,location,energy,size,color,target=(0,0,0),shape='DISK'):
    data=bpy.data.lights.new(name,'AREA')
    data.energy=energy
    data.shape=shape
    data.size=size
    data.color=color
    ob=bpy.data.objects.new(name,data)
    bpy.context.collection.objects.link(ob)
    ob.location=location
    aim(ob,target)

area('Large softbox | upper left',(-3.6,-4.4,5.2),440,4.1,(1,.94,.93))
area('Gentle front fill',(3.4,-3.2,1.0),125,3.4,(.92,.95,1))
area('Soft top edge separation',(1.4,1.4,4.3),250,3.2,(1,.88,.93))
area('Lower bounce',(-1.0,-2.2,-3.7),35,2.8,(1,.91,.95))

camera_data=bpy.data.cameras.new('Matched front orthographic camera')
camera=bpy.data.objects.new('Matched front orthographic camera',camera_data)
bpy.context.collection.objects.link(camera)
camera.location=(0,-10,0)
aim(camera,(0,0,0))
camera_data.type='ORTHO'
camera_data.ortho_scale=5.5
camera_data.lens=70
scene.camera=camera
scene.render.resolution_x=768 if PREVIEW else 1536
scene.render.resolution_y=scene.render.resolution_x
scene.render.resolution_percentage=100
scene.render.image_settings.file_format='PNG'
scene.render.image_settings.color_mode='RGB'
scene.render.image_settings.color_depth='8'
scene.render.film_transparent=False
scene.view_settings.view_transform='AgX'
scene.view_settings.look='AgX - Medium High Contrast'
scene.view_settings.exposure=0
scene.view_settings.gamma=1
scene.render.filepath=str(ROOT/('work/felt/felt-preview.png' if PREVIEW else 'outputs/a-felt-puppet.png'))
scene.render.threads_mode='AUTO'
if not PREVIEW:
    bpy.ops.wm.save_as_mainfile(filepath=str(ROOT/'work/felt/omnigent-felt.blend'))
print('Rendering',scene.render.filepath,flush=True)
bpy.ops.render.render(write_still=True)
print('Finished local felt puppet render.',flush=True)
