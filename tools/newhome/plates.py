"""Tiles and plates of /new-home/, rendered with Blender's Cycles: python3 plates.py -> tile.png (a channel's or a product's tile),
plate-w.png (the blank label) and plate-k.png (the client's own). shine.py finishes them."""
from studio import *
def slab(w, d, h, r, b, m):   # a rounded box, w wide, d deep, h high: a rounded outline carried round a soft edge
    out = []; n = 24
    for qx, qy, a0 in ((1, 1, 0), (-1, 1, 90), (-1, -1, 180), (1, -1, 270)):
        for i in range(n + 1): a = math.radians(a0 + 90 * i / n); out.append((qx * (w / 2 - r), qy * (d / 2 - r), math.cos(a), math.sin(a)))
    lv = [(b - b * math.cos(t), -h / 2 + b - b * math.sin(t)) for t in [math.pi / 2 * (1 - i / 8) for i in range(9)]]; lv = [(b - b * math.sin(math.pi / 2 * i / 8), -h / 2 + b - b * math.cos(math.pi / 2 * i / 8)) for i in range(9)] + [(b - b * math.cos(math.pi / 2 * i / 8), h / 2 - b + b * math.sin(math.pi / 2 * i / 8)) for i in range(9)]
    V = [(x + (r - k) * c, y + (r - k) * q, z) for k, z in lv for x, y, c, q in out]; N = len(out); F = [(i * N + j, i * N + (j + 1) % N, (i + 1) * N + (j + 1) % N, (i + 1) * N + j) for i in range(len(lv) - 1) for j in range(N)] + [tuple(range(N))[::-1], tuple(range((len(lv) - 1) * N, len(lv) * N))]
    me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('b', me); s.collection.objects.link(o); bpy.context.view_layer.objects.active = o; bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.ops.object.shade_auto_smooth(angle=.5); return o
white, black, silver = mat((.80, .81, .84), .32, 0, .35), mat((.006, .006, .008), .38, 0, .12), mat((.88, .89, .92), .2, 1)
next(n for n in white.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs['Specular IOR Level'].default_value = .22
o = slab(1.8, 1.8, .34, .52, .09, white); o.rotation_euler = (math.pi / 2 + math.radians(-5), 0, math.radians(-10)); shoot('tile', 480, 2.16); bpy.data.objects.remove(o)
for n, m in (('plate-w', white), ('plate-k', silver)):   # 196 x 60 of the scene's 400; the black one is silver round a black face
    o = slab(1.225, .375, .075, .106, .021, m); o.data.materials.append(black); o.rotation_euler = (math.pi / 2, 0, 0)
    if n == 'plate-k': o.data.polygons[-1].material_index = 1
    shoot(n, 900, 1.5); bpy.data.objects.remove(o)
