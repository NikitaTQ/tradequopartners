"""The hardware of Build a Network and Launch Your Brand on /new-home/, rendered with Blender's Cycles: python3 glass.py -> lens.png (the
black mouth of the tunnel; the tunnel itself is drawn live by newhome.js), phone.png, sheet.png, sheet-lit.png, blank.png and brand.png (the
platform taken apart: a sheet of smoked glass, the same with its edge alight, the blank white label and the client's own). shine.py finishes them."""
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
    out = []; n = 24; aw, ad = a if isinstance(a, tuple) else (a, a)
    for x, y, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1): t = math.radians(a0 + 90 * i / n); out.append((x * (aw / 2 - r), y * (ad / 2 - r), math.cos(t), math.sin(t)))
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
# the phone in the middle of Monetize Your Audience; its screens are drawn over it (scenes.py)
o = plate((86 * U, 154 * U), 11 * U, 18 * U, 3 * U, [silver, black]); o.rotation_euler = (math.pi / 2, 0, 0); shoot('phone', 1000, 2.5); bpy.data.objects.remove(o)
c = s.camera; c.location = (0, -8 * math.cos(E), 8 * math.sin(E)); c.rotation_euler = (math.pi / 2 - E, 0, 0); max(bpy.data.lights, key=lambda q: q.energy).energy = 70
# the platform: smoked glass you can look through, a fine silver line let into it; alight, the light runs inside its edge
A, Rr = 158 * U, 36 * U; c.location = (0, -8 * math.cos(E), 8 * math.sin(E)); s.cycles.film_transparent_glass = True; s.cycles.samples = 200; s.cycles.transmission_bounces = 16
for l in bpy.data.lights: l.energy *= .35
def card(loc, size, st):   # a light seen only in the glass
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.scale = (*size, 1); o.rotation_euler = (-Vector(loc)).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(light((1, 1, 1), st)); o.visible_camera = o.visible_shadow = o.visible_diffuse = o.visible_transmission = False; return o
[card((-1.9, 6.5 + .02 * k, 4.75), (4.2, w), st) for k, (w, st) in enumerate(((.42, 1.7), (.62, .9), (.86, .5)))]
card((-5, -1, 1.2), (1.2, 3), 3.4); card((5, -2, 1), (.7, 3), 2.4); card((0, -6, -.6), (6, .7), 2.6); card((-3, -5, .3), (2.5, .4), 3.5)
def smoke(tint, rough):
    m = mat(tint, rough, 0); I = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs; I['Transmission Weight'].default_value = 1; I['IOR'].default_value = 1.46; I['Specular IOR Level'].default_value = .6; return m
def tube(P, rad, m, loc=(0, 0, 0), closed=False):
    k = bpy.data.curves.new('c', 'CURVE'); k.dimensions = '3D'; k.bevel_depth = rad; k.bevel_resolution = 8; k.use_fill_caps = True; sp = k.splines.new('POLY'); sp.points.add(len(P) - 1); sp.use_cyclic_u = closed
    for q, p in zip(sp.points, P): q.co = (*p, 0, 1)
    k.materials.append(m); o = bpy.data.objects.new('c', k); s.collection.objects.link(o); o.location = loc; return o
def outline(a, r, rad, m, z): o = tube([(x * (a / 2 - r) + r * math.cos(math.radians(a0 + 90 * i / 24)), y * (a / 2 - r) + r * math.sin(math.radians(a0 + 90 * i / 24))) for x, y, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)) for i in range(25)], rad, m, (0, 0, z), True); o.rotation_euler = (0, 0, math.pi / 4); return o
old = lambda *o: [bpy.data.objects.remove(x) for x in o]
o = plate(A, 12 * U, Rr, 4 * U, [smoke((.13, .135, .155), .045)]); q = outline(A - 15 * U, Rr - 7 * U, .55 * U, mat((.55, .57, .62), .3, 1), 6.1 * U); shoot('sheet', 1000, 2.5)
e1 = outline(A - 4.6 * U, Rr - 2.3 * U, 1.7 * U, light((1, .006, .012), 5), -.5 * U); shoot('sheet-lit', 1000, 2.5); old(o, q, e1)
# the client's own: the mark and the name stand on the glass
o = [plate(A, 18 * U, Rr, 5 * U, [smoke((.16, .165, .19), .045)]), plate(A - 10 * U, 4 * U, Rr - 5 * U, 1.4 * U, [mat((.005, .005, .007), .20, 0, .5)], 1.6 * U), outline(A - 14 * U, Rr - 7 * U, .5 * U, silver, 9.1 * U)]
R = bpy.data.objects.new('r', None); s.collection.objects.link(R); red = mat((.70, .003, .010), .2, 0, .8)
d = bpy.data.curves.new('t', 'FONT'); d.body = 'YourBrand'; d.font = bpy.data.fonts.load(FP); d.align_x = d.align_y = 'CENTER'; d.extrude = .9 * U; d.bevel_depth = .3 * U; d.bevel_resolution = 3; d.size = 31 * U; d.materials.append(silver); t = bpy.data.objects.new('t', d); s.collection.objects.link(t); t.location = (0, -37 * U, 9.8 * U)
m = plate(52 * U, 5 * U, 15 * U, 1.6 * U, [mat((.93, .94, .96), .28, 0, .5)], 0); m.rotation_euler = (0, 0, 0); m.location = (0, 18 * U, 11 * U)
y = [tube(P, 3.3 * U, red, (0, 18 * U, 14 * U)) for P in ([(-10 * U, 12 * U), (0, -1 * U), (10 * U, 12 * U)], [(0, -1 * U), (0, -13 * U)])]
for x in (t, m, *y): x.parent = R
R.rotation_euler = (0, 0, -math.pi / 4); shoot('brand', 1000, 2.5); old(*o, t, m, *y)
# and the blank white label it takes the place of
plate(A, 18 * U, Rr, 5 * U, [smoke((.97, .98, 1), .10)]); plate(A - 10 * U, 4 * U, Rr - 5 * U, 1.4 * U, [mat((.95, .955, .97), .35, 0, .4)], 1.6 * U); max(bpy.data.lights, key=lambda v: v.energy).energy *= 3.2; shoot('blank', 1000, 2.5)
