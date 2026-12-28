"""The studio for the small pieces of /new-home/ (coin.py, blocks.py): camera straight ahead, a light sky for the metal, two lamps."""
import bpy, math, os, tempfile
from mathutils import Vector
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
D = os.path.dirname(os.path.abspath(__file__))
ft = TTFont(os.path.join(D, '../../site/assets/fonts/exo2-latin.woff2')); ft = instantiateVariableFont(ft, {'wght': 700}); ft.flavor = None; FP = os.path.join(tempfile.mkdtemp(), 'x.ttf'); ft.save(FP)
bpy.ops.wm.read_factory_settings(use_empty=True); s = bpy.context.scene; s.render.engine = 'CYCLES'; c = s.cycles; c.device = 'CPU'; c.samples = 128; c.use_denoising = True; c.denoiser = 'OPENIMAGEDENOISE'
s.render.film_transparent = True; s.render.image_settings.file_format = 'PNG'; s.render.image_settings.color_mode = 'RGBA'; s.view_settings.view_transform = 'Standard'
w = bpy.data.worlds.new('w'); s.world = w; w.use_nodes = True; T = w.node_tree; bg = next(n for n in T.nodes if n.type == 'BACKGROUND')
q = T.nodes.new('ShaderNodeTexCoord'); x = T.nodes.new('ShaderNodeSeparateXYZ'); r = T.nodes.new('ShaderNodeValToRGB'); T.links.new(q.outputs['Generated'], x.inputs[0]); T.links.new(x.outputs['Z'], r.inputs[0]); T.links.new(r.outputs[0], bg.inputs[0])
e = r.color_ramp.elements; e[0].position = 0; e[0].color = (.30, .30, .33, 1); e[1].position = 1; e[1].color = (1.15, 1.15, 1.2, 1)
for p, v in ((.10, .80), (.26, 1.12), (.5, .86)): k = e.new(p); k.color = (v, v, v * 1.03, 1)
cam = bpy.data.cameras.new('c'); cam.type = 'ORTHO'; o = bpy.data.objects.new('c', cam); s.collection.objects.link(o); o.location = (0, -8, 0); o.rotation_euler = (math.pi / 2, 0, 0); s.camera = o
for loc, size, power in (((-2.5, -4, 4), (3, 2), 170), ((4, -4, -1), (1.5, 3), 40)):
    d = bpy.data.lights.new('a', 'AREA'); d.shape = 'RECTANGLE'; d.size, d.size_y = size; d.energy = power; o = bpy.data.objects.new('a', d); s.collection.objects.link(o); o.location = loc; o.rotation_euler = (-Vector(loc)).to_track_quat('-Z', 'Y').to_euler()
def mat(col, rough, metal, coat=0):
    m = bpy.data.materials.new('m'); m.use_nodes = True; b = next(n for n in m.node_tree.nodes if n.type == 'BSDF_PRINCIPLED').inputs; b['Base Color'].default_value = (*col, 1); b['Roughness'].default_value = rough; b['Metallic'].default_value = metal; b['Coat Weight'].default_value = coat; return m
def shoot(name, px, scale):
    s.render.resolution_x = s.render.resolution_y = px; cam.ortho_scale = scale; s.render.filepath = os.path.join(D, name + '.png'); bpy.ops.render.render(write_still=True)
