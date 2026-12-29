"""The two glass candles on the phone of Monetize Your Audience (/new-home/), after the owner's design of 17.12.2026, rendered with
Blender's Cycles: python3 candles.py -> candle-red.png and candle-clear.png: a cut glass block on a metal rod. shine.py finishes them."""
from studio import *
s.cycles.samples = 140; s.cycles.transmission_bounces = 20; s.cycles.max_bounces = 24
def glass(tint, dens):
    m = bpy.data.materials.new('g'); m.use_nodes = True; T = m.node_tree; I = next(n for n in T.nodes if n.type == 'BSDF_PRINCIPLED').inputs
    I['Base Color'].default_value = (1, 1, 1, 1); I['Roughness'].default_value = .012; I['Transmission Weight'].default_value = 1; I['IOR'].default_value = 1.5
    if dens: v = T.nodes.new('ShaderNodeVolumeAbsorption'); v.inputs['Color'].default_value = (*tint, 1); v.inputs['Density'].default_value = dens; T.links.new(v.outputs[0], next(n for n in T.nodes if n.type == 'OUTPUT_MATERIAL').inputs['Volume'])
    return m
def block(w, d, h, c, b, m):   # an emerald cut: chamfered corners, a bevel running round both ends
    def oct_(k): x, y, q = w / 2 - k, d / 2 - k, c - k * .5; return [(x - q, -y), (x, -y + q), (x, y - q), (x - q, y), (-x + q, y), (-x, y - q), (-x, -y + q), (-x + q, -y)]
    L = [(b, -h / 2), (b * .28, -h / 2 + b * .55), (0, -h / 2 + b * 1.5), (0, h / 2 - b * 1.5), (b * .28, h / 2 - b * .55), (b, h / 2)]; V = [(x, y, z) for k, z in L for x, y in oct_(k)]
    F = [(i * 8 + j, i * 8 + (j + 1) % 8, (i + 1) * 8 + (j + 1) % 8, (i + 1) * 8 + j) for i in range(5) for j in range(8)] + [tuple(range(7, -1, -1)), tuple(range(40, 48))]
    me = bpy.data.meshes.new('b'); me.from_pydata(V, [], F); me.materials.append(m); o = bpy.data.objects.new('b', me); s.collection.objects.link(o)
    k = o.modifiers.new('v', 'BEVEL'); k.width = .010; k.segments = 2; return o
def rod(z, l, m):
    bpy.ops.mesh.primitive_cylinder_add(radius=.105, depth=l, vertices=96, location=(0, 0, z)); o = bpy.context.object; o.data.materials.append(m); k = o.modifiers.new('v', 'BEVEL'); k.width = .022; k.segments = 4; k.limit_method = 'ANGLE'; bpy.ops.object.shade_auto_smooth(angle=.6); return o
def card(loc, size, v, top=None):   # seen only in the glass and the metal: black ones draw the edges, white ones the light
    m = bpy.data.materials.new('l'); m.use_nodes = True; T = m.node_tree; e = T.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value = (v, v, v, 1); T.links.new(e.outputs[0], next(q for q in T.nodes if q.type == 'OUTPUT_MATERIAL').inputs[0])
    if top is not None: g = T.nodes.new('ShaderNodeNewGeometry'); x = T.nodes.new('ShaderNodeSeparateXYZ'); k = T.nodes.new('ShaderNodeMapRange'); T.links.new(g.outputs['Position'], x.inputs[0]); T.links.new(x.outputs['Z'], k.inputs[0]); [setattr(k.inputs[i], 'default_value', q) for i, q in ((1, loc[2] - size[1] / 2), (2, loc[2] + size[1] / 2), (3, v), (4, top))]; T.links.new(k.outputs[0], e.inputs[1])
    if top is not None: e.inputs[0].default_value = (1, 1, 1.02, 1)
    bpy.ops.mesh.primitive_plane_add(size=1, location=loc); o = bpy.context.object; o.scale = (*size, 1); o.rotation_euler = (-Vector(loc)).to_track_quat('Z', 'Y').to_euler(); o.data.materials.append(m); o.visible_camera = o.visible_shadow = o.visible_diffuse = False
card((.3, 6, -.9), (4.6, 5.2), 1.15, .42); card((-3.4, .6, .2), (1.1, 6), .015); card((3.4, .9, .1), (.9, 6), .015); card((-2.0, 4.2, 0), (.7, 7), .05); card((2.5, 4.0, 0), (.5, 7), .08); card((-2.6, -3.6, 1.2), (.5, 5), 3.2); card((3.4, -2.6, .4), (.35, 5), 2.2)
R = bpy.data.objects.new('r', None); s.collection.objects.link(R); R.rotation_euler = (math.radians(9), 0, math.radians(7))
for name, tint, dens, metal in (('candle-red', (.985, .02, .035), 5.2, (.66, .30, .31)), ('candle-clear', (1, 1, 1), 0, (.74, .74, .77))):
    k = mat(metal, .2, 1); o = [block(1.06, .84, 1.66, .27, .13, glass(tint, dens)), rod(1.10, .60, k), rod(-1.10, .60, k)]
    for q in o: q.parent = R
    shoot(name, 900, 3.0); [bpy.data.objects.remove(q) for q in o]
