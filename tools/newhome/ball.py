"""The glass ball of /new-home/ (28 December 2026), rendered with Blender's Cycles: pip install bpy; python3 ball.py ->
ball.png; cropped to the ball itself it is site/assets/newhome/ball.webp. Light only behind it, dark round it: the glass
draws its own edge."""
import bpy, math, os
from mathutils import Vector
def reset(res=(700,700),spp=64,world=1.0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'
    c.max_bounces=24; c.transmission_bounces=20; c.glossy_bounces=8; c.transparent_max_bounces=20; c.caustics_reflective=True; c.caustics_refractive=True; c.blur_glossy=.4; c.sample_clamp_indirect=6
    s.render.resolution_x,s.render.resolution_y=res; s.render.film_transparent=True; s.render.image_settings.file_format='PNG'; s.render.image_settings.color_mode='RGBA'; s.view_settings.view_transform='Standard'; s.render.threads_mode='AUTO'
    w=bpy.data.worlds.new('w'); s.world=w; w.use_nodes=True; n=w.node_tree.nodes; bg=n.get('Background') or n.new('ShaderNodeBackground'); bg.inputs[0].default_value=(.93,.94,.96,1); bg.inputs[1].default_value=world
    return s
def cam(y=-12,z=.55,tz=0.0,scale=2.7,x=0):
    d=bpy.data.cameras.new('c'); d.type='PERSP'; d.lens=36/(2*math.tan(math.atan(scale/2/abs(y)))); o=bpy.data.objects.new('c',d); bpy.context.collection.objects.link(o); o.location=(x,y,z); o.rotation_euler=(Vector((x,0,tz))-o.location).to_track_quat('-Z','Y').to_euler(); bpy.context.scene.camera=o
def area(loc,tgt,size,power,col=(1,1,1),vis=True):
    d=bpy.data.lights.new('a','AREA'); d.shape='RECTANGLE'; d.size,d.size_y=size; d.energy=power; d.color=col; o=bpy.data.objects.new('a',d); bpy.context.collection.objects.link(o); o.location=loc; o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False; o.visible_glossy=False; o.visible_transmission=False; return o
def panel(loc,tgt,size,e,col):   # a card seen only in glass and reflections (black cards draw the rim)
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc); o=bpy.context.object; o.scale=(size[0],size[1],1); o.rotation_euler=(Vector(tgt)-Vector(loc)).to_track_quat('Z','Y').to_euler(); m=mat('p',col,emit=e); o.data.materials.append(m); o.visible_camera=False; o.visible_diffuse=False; o.visible_shadow=False; return o
def mat(n,col,rough=.2,metal=0,trans=0,ior=1.45,coat=0,emit=None,spec=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; t=m.node_tree; b=next((q for q in t.nodes if q.type=='BSDF_PRINCIPLED'),None) or t.nodes.new('ShaderNodeBsdfPrincipled'); I=b.inputs
    if emit is not None:
        e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=emit; o=next(q for q in t.nodes if q.type=='OUTPUT_MATERIAL'); t.links.new(e.outputs[0],o.inputs[0]); return m
    I['Base Color'].default_value=(*col,1); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal; I['Transmission Weight'].default_value=trans; I['IOR'].default_value=ior; I['Coat Weight'].default_value=coat; I['Coat Roughness'].default_value=.03; return m
def ball(r,loc,m,inner=None):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=192,ring_count=96,radius=r,location=loc); o=bpy.context.object; bpy.ops.object.shade_smooth(); o.data.materials.append(m)
    if inner:
        bpy.ops.mesh.primitive_uv_sphere_add(segments=192,ring_count=96,radius=inner,location=loc); i=bpy.context.object; bpy.ops.object.shade_smooth(); i.data.flip_normals(); i.data.materials.append(m)
    return o
def floor(z=-1):
    bpy.ops.mesh.primitive_plane_add(size=60,location=(0,0,z)); o=bpy.context.object; o.is_shadow_catcher=True; o.visible_glossy=False; o.visible_transmission=False; o.data.materials.append(mat('fl',(.9,.9,.92),rough=.35)); return o
K = '1'
def bright(w=5.2,h=4.6,y=5,e=1.0):   # bright-field: light only behind the ball, dark around, so the glass draws its own edge
    panel((0,y,.35),(0,0,.1),(w,h),e,(.95,.96,.98))
def lights(k=1):
    panel((0,-.5,5.6),(0,0,.2),(3.6,1.3),4.5,(1,1,1)); panel((-4.4,2.0,.5),(0,0,0),(.55,4),3.5,(1,1,1)) if K!='2' else None; panel((4.4,2.0,.2),(0,0,0),(.4,3.4),2.4,(1,1,1)) if K!='2' else None
    area((-3.2,-5,4.2),(0,0,0),(2.2,2.2),230*k); area((3.8,-4.5,2.2),(0,0,0),(1.2,3),120*k); area((0,2.5,4.5),(0,0,-.5),(5,1.6),160*k)
glass=lambda: mat('g',(1,1,1),rough=0,trans=1,ior=1.45)

reset((1000, 1000), 48, .16); cam(scale=2.3, z=.35); bright(5.6, 5.4); lights(); ball(1, (0, 0, 0), glass(), .962)
bpy.context.scene.render.filepath = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ball.png'); bpy.ops.render.render(write_still=True)
