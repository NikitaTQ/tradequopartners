"""The commission ring of /new-home/ (Refer Clients), rendered with Blender's Cycles: python3 ring.py -> ring.png; ring.py thin -> ring-thin.png, the
channels' band, the same on both sides of you; ring.py tiers -> ring-tiers.png, three bands one in another.
One enamel band, black where it leaves you, red hot where the money comes back; the seam lies under the "You" disc. 400 units of the scene = 2.5 here."""
import bpy, math, os, sys
from mathutils import Vector
D = os.path.dirname(os.path.abspath(__file__)); U = 2.5 / 400; KIND = sys.argv[-1] if sys.argv[-1] in ('thin', 'tiers') else ''; THIN = KIND == 'thin'; W = (8.5 if KIND else 22.5) * U
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 96; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
s.render.resolution_x = s.render.resolution_y = 1080; s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; bg = next(n for n in w.node_tree.nodes if n.type == 'BACKGROUND'); bg.inputs[0].default_value = (.80, .82, .88, 1); bg.inputs[1].default_value = .16
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; cam.ortho_scale = 2.5; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); o.location = (0, -8, 0); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
def area(loc, size, power, col=(1, 1, 1)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; d.color = col; o = bpy.data.objects.new('a', d); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
area((-1.6, -3.4, 5.2), (4.5, 2.2), 185); area((4.5, -4, -1.5), (1.6, 4), 46); area((-3.5, -6, .5), (3, 3), 60)
lin = lambda h: tuple((v / 12.92 if v <= .04045 else ((v + .055) / 1.055) ** 2.4) for v in (int(h[i:i + 2], 16) / 255 for i in (1, 3, 5)))
STOPS = [(0, '#08080a'), (28, '#0a0809'), (78, '#2a060a'), (130, '#6d070d'), (190, '#b60c13'), (245, '#e7131b'), (300, '#fd1f27'), (360, '#ff3338')]
if THIN: STOPS = [(0, '#0a0809'), (30, '#1d0609'), (95, '#c40f16'), (180, '#ff2b31')]
def tint(a):
    if THIN: a = min(a, 360 - a)
    for (p, u), (q, v) in zip(STOPS, STOPS[1:]):
        if a <= q:
            t = max(0, (a - p) / (q - p)); t = t * t * (3 - 2 * t); return tuple(x + (y - x) * t for x, y in zip(lin(u), lin(v)))
    return lin(STOPS[-1][1])
# the band: a flattened tube, one ring of points at every half degree
n, m = 720, 96; rows = [360 * i / n for i in range(n + 1)]
V, F, C = [], [], []
for R in ((92 * U, 124 * U, 156 * U) if KIND == 'tiers' else (131 * U,)):
    o = len(V)
    for a in rows:
        ra = math.radians(a)
        for j in range(m):
            t = 2 * math.pi * j / m; q = lambda v: math.copysign(abs(v) ** .56, v); r = R + W * q(math.cos(t)); V.append((r * math.sin(ra), -.40 * W * q(math.sin(t)), r * math.cos(ra))); C.append(tint(a))
    for i in range(len(rows) - 1):
        for j in range(m): F.append((o + i * m + j, o + (i + 1) * m + j, o + (i + 1) * m + (j + 1) % m, o + i * m + (j + 1) % m))
me = bpy.data.meshes.new('ring'); me.from_pydata(V, [], F); at = me.color_attributes.new('tint', 'FLOAT_COLOR', 'POINT')
for i, q in enumerate(C): at.data[i].color = (*q, 1)
for p in me.polygons: p.use_smooth = True
ob = bpy.data.objects.new('ring', me); s.collection.objects.link(ob); bpy.context.view_layer.objects.active = ob; ob.select_set(True); bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT')
mt = bpy.data.materials.new('enamel'); mt.use_nodes = True; T = mt.node_tree; b = next(q for q in T.nodes if q.type == 'BSDF_PRINCIPLED'); v = T.nodes.new('ShaderNodeVertexColor'); v.layer_name = 'tint'; T.links.new(v.outputs[0], b.inputs['Base Color'])
b.inputs['Roughness'].default_value = .34; b.inputs['Specular IOR Level'].default_value = .25; b.inputs['Coat Weight'].default_value = .5; b.inputs['Coat Roughness'].default_value = .10; me.materials.append(mt)
s.render.filepath = os.path.join(D, f'ring-{KIND}.png' if KIND else 'ring.png'); bpy.ops.render.render(write_still=True)
