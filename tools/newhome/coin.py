"""The coin on the ring of /new-home/, rendered with Blender's Cycles: python3 coin.py -> coin.png, you.png and
token.png, which shine.py finishes."""
from studio import *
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
shoot('coin', 480, 2.16)
# and you: the same piece in black enamel with a silver rim, facing straight ahead
t.hide_render = True; coin.rotation_euler = (math.radians(-7), 0, 0); me.materials.append(mat((.006, .006, .008), .38, 0, .12))
for p in me.polygons: p.material_index = 1 if max(math.hypot(me.vertices[v].co.x, me.vertices[v].co.z) for v in p.vertices) < .84 and p.center.y < 0 else 0
shoot('you', 480, 2.16)
# and a partner: the same in white, blank
me.materials[1] = mat((.84, .85, .88), .32, 0, .3); shoot('token', 480, 2.16)
