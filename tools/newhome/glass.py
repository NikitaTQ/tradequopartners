"""The hardware of Build a Network and Launch Your Brand on /new-home/, rendered with Blender's Cycles: python3 glass.py -> lens.png (the
black mouth of the tunnel; the tunnel itself is drawn live by newhome.js), sheet.png, sheet-lit.png, blank.png and brand.png (the
platform taken apart: a sheet of black glass, the same with its edge alight, the blank white label and the client's own). shine.py finishes them."""
from studio import *
U = 2.5 / 400; E = math.radians(33)
def solid(V, F, ms, sharp=.5):
    me = bpy.data.meshes.new('m'); me.from_pydata(V, [], F); [me.materials.append(m) for m in ms]; o = bpy.data.objects.new('m', me); s.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True)
    bpy.ops.object.mode_set(mode='EDIT'); bpy.ops.mesh.select_all(action='SELECT'); bpy.ops.mesh.normals_make_consistent(inside=False); bpy.ops.object.mode_set(mode='OBJECT'); bpy.ops.object.shade_auto_smooth(angle=sharp); return o
def ring(R, w, h, y, m, n=300, k=48):
    q = lambda v: math.copysign(abs(v) ** .5, v); V = []; F = []
    for i in range(n):
        a = 2 * math.pi * i / n
        for j in range(k): t = 2 * math.pi * j / k; r = R + w * q(math.cos(t)); V.append((r * math.sin(a), y + h * q(math.sin(t)), r * math.cos(a)))
    for i in range(n):
        for j in range(k): F.append((i * k + j, (i + 1) % n * k + j, (i + 1) % n * k + (j + 1) % k, i * k + (j + 1) % k))
    return solid(V, F, [m], .9)
def plate(a, h, r, b, ms, z=0):   # a rounded square lying flat, its corner to the viewer; the top face takes the second material
    out = []; n = 24
    for x, y, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1): t = math.radians(a0 + 90 * i / n); out.append((x * (a / 2 - r), y * (a / 2 - r), math.cos(t), math.sin(t)))
    lv = [(b - b * math.sin(math.pi / 2 * i / 8), -h / 2 + b - b * math.cos(math.pi / 2 * i / 8)) for i in range(9)] + [(b - b * math.cos(math.pi / 2 * i / 8), h / 2 - b + b * math.sin(math.pi / 2 * i / 8)) for i in range(9)]; N = len(out)
    V = [(x + (r - k) * c, y + (r - k) * q, z + zz) for k, zz in lv for x, y, c, q in out]; F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(len(lv) - 1) for j in range(N)] + [tuple(range(N)), tuple(range((len(lv) - 1) * N, len(lv) * N))]
    o = solid(V, F, ms); o.rotation_euler = (0, 0, math.pi / 4)
    if len(ms) > 1: o.data.polygons[-1].material_index = 1
    return o
def light(col, st):
    m = bpy.data.materials.new('l'); m.use_nodes = True; T = m.node_tree; e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (*col, 1); e.inputs[1].default_value = st; T.links.new(e.outputs[0], next(q for q in T.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0]); return m
black, silver = mat((.006, .006, .008), .36, 0, .14), mat((.88, .89, .92), .2, 1)
a = [ring(124 * U, 13.5 * U, .09, 0, black), ring(138.6 * U, 2 * U, .08, 0, silver), ring(110.6 * U, 1.1 * U, .10, 0, silver)]; shoot('lens', 1000, 2.5)
for o in a: bpy.data.objects.remove(o)
c = s.camera; c.location = (0, -8 * math.cos(E), 8 * math.sin(E)); c.rotation_euler = (math.pi / 2 - E, 0, 0); max(bpy.data.lights, key=lambda q: q.energy).energy = 70
A, Rr = 164 * U, 36 * U
deep = mat((.003, .003, .004), .30, 0, .05); white = mat((.86, .87, .90), .36, 0, .2)
for m, v in ((deep, .22), (white, .2)): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = v
for n, h, ms in (('blank', 13, [silver, white]), ('brand', 13, [silver, deep]), ('sheet', 8, [silver, deep])):
    o = plate(A, h * U, Rr, 2.8 * U, ms); shoot(n, 1000, 2.5)
    if n != 'sheet': bpy.data.objects.remove(o)
plate(A + 2.4 * U, 3.4 * U, Rr + 1.2 * U, 1.5 * U, [light((1, .012, .022), 3.4)], .6 * U); shoot('sheet-lit', 1000, 2.5)
