"""The coin on the ring of /new-home/, rendered with Blender's Cycles: python3 coin.py -> coin.png and you.png,
which shine.py finishes."""
import bpy, math, os, tempfile
from mathutils import Vector
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
D = os.path.dirname(os.path.abspath(__file__))
ft = TTFont(os.path.join(D, '../../site/assets/fonts/exo2-latin.woff2')); ft = instantiateVariableFont(ft, {'wght': 700}); ft.flavor = None; FP = os.path.join(tempfile.mkdtemp(), 'x.ttf'); ft.save(FP)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 128; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
s.render.resolution_x = s.render.resolution_y = 480; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; T = w.node_tree; bg = next(n for n in T.nodes if n.type == 'BACKGROUND')
q = T.nodes.new('ShaderNodeTexCoord'); x = T.nodes.new('ShaderNodeSeparateXYZ'); r = T.nodes.new('ShaderNodeValToRGB'); T.links.new(q.outputs['Generated'], x.inputs[0]); T.links.new(x.outputs['Z'], r.inputs[0]); T.links.new(r.outputs[0], bg.inputs[0])
e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.30, .30, .33, 1); e[1].position = 1; e[1].color = (1.15, 1.15, 1.2, 1)
for p, v in ((.10, .80), (.26, 1.12), (.5, .86)): k = e.new(p); k.color = (v, v, v * 1.03, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.16; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); o.location = (0, -8, 0); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
for loc, size, power in (((-2.5, -4, 4), (3, 2), 170), ((4, -4, -1), (1.5, 3), 40)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; o = bpy.data.objects.new('a', d); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def mat(col, rough, metal, coat=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs; b['Base Color'].default_value = (*col, 1); b['Roughness'].default_value = rough; b['Metallic'].default_value = metal; b['Coat Weight'].default_value = coat; return m
silver, red = mat((.88, .89, .92), .2, 1), mat((.68, .004, .010), .22, 0, .8)
# the coin: a turned profile, raised rim, milled edge; it faces -y, turned a little to show that it is thick
M = 360; h = .13; P = [(0, h - .055), (.78, h - .055), (.80, h - .05), (.825, h - .01), (.85, h), (.93, h), (.965, h - .012), (.985, h - .04), (.985, -h + .04), (.96, -h), (0, -h)]
V = []
for i, (rr, y) in enumerate(P):
    for k in range(M): R = rr - (.012 if i in (7, 8) and k % 6 < 3 else 0); a = 2 * math.pi * k / M; V.append((R * math.cos(a), -y, R * math.sin(a)))
me = bpy.data.meshes.new('coin'); me.from_pydata(V, [], [(i * M + k, i * M + (k + 1) % M, (i + 1) * M + (k + 1) % M, (i + 1) * M + k) for i in range(len(P) - 1) for k in range(M)]); me.materials.append(silver)
coin = bpy.data.objects.new('coin', me); s.collection.objects.link(coin); bpy.context.view_layer.objects.active = coin; coin.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_auto_smooth(angle=.5)
d = bpy.data.curves.new('t', 'FONT'); d.body = '$'; d.font = bpy.data.fonts.load(FP); d.align_x = d.align_y = 'CENTER'; d.extrude = .035; d.bevel_depth = .012; d.bevel_resolution = 4; d.materials.append(red); t = bpy.data.objects.new('t', d); s.collection.objects.link(t); bpy.context.view_layer.update(); d.size = 1.22 / t.dimensions.y; bpy.context.view_layer.update()
t.rotation_euler = (math.pi / 2, 0, 0); t.location = (0, -h + .03, 0); bpy.context.view_layer.update(); bb = [t.matrix_world @ Vector(v) for v in t.bound_box]; t.location.x -= (min(v.x for v in bb) + max(v.x for v in bb)) / 2; t.location.z -= (min(v.z for v in bb) + max(v.z for v in bb)) / 2; t.parent = coin
coin.rotation_euler = (math.radians(-7), 0, math.radians(-17))
s.render.filepath = os.path.join(D, 'coin.png'); bpy.ops.render.render(write_still=True)
# and you: the same piece in black enamel with a silver rim, facing straight ahead
t.hide_render = True; coin.rotation_euler = (math.radians(-7), 0, 0); me.materials.append(mat((.006, .006, .008), .38, 0, .12))
for p in me.polygons: p.material_index = 1 if max(math.hypot(me.vertices[v].co.x, me.vertices[v].co.z) for v in p.vertices) < .84 and p.center.y < 0 else 0
s.render.filepath = os.path.join(D, 'you.png'); bpy.ops.render.render(write_still=True)
