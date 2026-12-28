"""Launch Your Brand and Monetize Your Audience on /new-home/, rendered with Blender's Cycles: python3 blocks.py -> block-w.png,
block-r.png (a building block, seen a little from above) and tile.png (a channel's tile, straight ahead). shine.py finishes them."""
from studio import *
E = math.radians(16)
def slab(w, d, h, r, b, m):   # a rounded box, w wide, d deep, h high: a rounded outline carried round a soft edge
    out = []; n = 24
    for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); out.append((qx * (w / 2 - r), qy * (d / 2 - r), math.cos(a), math.sin(a)))
    lv = [(b - b * math.cos(t), -h / 2 + b - b * math.sin(t)) for t in [math.pi / 2 * (1 - i / 8) for i in range(9)]]; lv = [(b - b * math.sin(math.pi / 2 * i / 8), -h / 2 + b - b * math.cos(math.pi / 2 * i / 8)) for i in range(9)] + [(b - b * math.cos(math.pi / 2 * i / 8), h / 2 - b + b * math.sin(math.pi / 2 * i / 8)) for i in range(9)]
    V = [(x + (r - k) * c, y + (r - k) * q, z) for k, z in lv for x, y, c, q in out]; N = len(out); F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(len(lv) - 1) for j in range(N)] + [tuple(range(N))[::-1], tuple(range((len(lv) - 1) * N, len(lv) * N))]
    me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('b', me); s.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=.5); return o
white, red = mat((.80, .81, .84), .32, 0, .35), mat((.52, .002, .006), .42, 0, .06)
for m in (white, red): next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = .22
c = s.camera; c.location = (0, -8 * math.cos(E), 8 * math.sin(E)); c.rotation_euler = (math.pi / 2 - E, 0, 0)
key = max((q for q in bpy.data.lights), key=lambda q: q.energy); full = key.energy; key.energy = 62   # the tops face the lamp
for n, m in (('block-w', white), ('block-r', red)):
    o = slab(1.46, 1.30, .25, .32, .035, m); shoot(n, 900, 2.5); bpy.data.objects.remove(o)
key.energy = full; c.location = (0, -8, 0); c.rotation_euler = (math.pi / 2, 0, 0)
o = slab(1.8, 1.8, .34, .52, .09, white); o.rotation_euler = (math.pi / 2 + math.radians(-5), 0, math.radians(-10)); shoot('tile', 480, 2.16)
