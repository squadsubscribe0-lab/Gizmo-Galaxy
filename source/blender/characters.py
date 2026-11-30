# Doorbuster Mart characters, built in Blender (run: python3 characters.py out.glb)
# Smooth subdivided chibi characters on one shared armature, with Walk / Idle / CarryWalk / CarryIdle actions.
# Shopper colours are painted with key colours that the game swaps per shopper:
#   SKIN = yellow (1,1,0), SHIRT = magenta (1,0,1), PANTS = cyan (0,1,1), HAIR = blue (0,0,1)
import bpy, bmesh, math, sys
from mathutils import Vector, Euler

OUT = sys.argv[-1] if sys.argv[-1].endswith('.glb') else '/tmp/characters.glb'

bpy.ops.wm.read_factory_settings(use_empty=True)
scene = bpy.context.scene
scene.render.fps = 24

KEY_SKIN, KEY_SHIRT, KEY_PANTS, KEY_HAIR = (1, 1, 0), (1, 0, 1), (0, 1, 1), (0, 0, 1)
WHITE, BLACK, BLUSH, SOLE = (0.97, 0.97, 0.97), (0.12, 0.11, 0.14), (1.0, 0.55, 0.55), (0.55, 0.57, 0.66)

def srgb(h):
    return tuple(((h >> s) & 255) / 255 for s in (16, 8, 0))

# ---------------------------------------------------------------- helpers
def finish(obj, color, bone, bevel=0.0, subdiv=1):
    if bevel > 0:
        m = obj.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 3; m.limit_method = 'NONE'; m.harden_normals = False
    if subdiv:
        m = obj.modifiers.new('s', 'SUBSURF'); m.levels = subdiv; m.render_levels = subdiv
    bpy.context.view_layer.objects.active = obj
    for mod in list(obj.modifiers):
        bpy.ops.object.modifier_apply(modifier=mod.name)
    me = obj.data
    for p in me.polygons: p.use_smooth = True
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    for d in ca.data: d.color = (*color, 1.0)
    vg = obj.vertex_groups.new(name=bone)
    vg.add(list(range(len(me.vertices))), 1.0, 'REPLACE')
    for uv in list(me.uv_layers): me.uv_layers.remove(uv)
    return obj

def apply_tf(obj):
    bpy.ops.object.select_all(action='DESELECT'); obj.select_set(True)
    bpy.context.view_layer.objects.active = obj
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def sphere(loc, r, sc=(1, 1, 1), color=WHITE, bone='head', subdiv=0, seg=20, rings=12):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object; o.scale = sc; apply_tf(o)
    return finish(o, color, bone, 0, subdiv)

def hemi(loc, r, sc=(1, 1, 1), color=WHITE, bone='head', rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=20, ring_count=12, radius=r, location=(0, 0, 0))
    o = bpy.context.active_object
    bm = bmesh.new(); bm.from_mesh(o.data)
    bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.z < -0.02 * r], context='VERTS')
    bm.to_mesh(o.data); bm.free()
    o.location = loc; o.scale = sc; o.rotation_euler = rot; apply_tf(o)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return finish(o, color, bone, 0, 0)

def rbox(loc, size, color, bone, bevel=0.05, rot=(0, 0, 0), subdiv=0):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size; apply_tf(o)
    return finish(o, color, bone, bevel, subdiv)

def capsule(a, b, r, color, bone):
    a, b = Vector(a), Vector(b)
    d = b - a
    bpy.ops.mesh.primitive_cylinder_add(vertices=16, radius=r, depth=d.length, location=(a + b) / 2)
    o = bpy.context.active_object
    o.rotation_euler = d.to_track_quat('Z', 'Y').to_euler(); apply_tf(o)
    finish(o, color, bone, 0, 0)
    s1 = sphere(tuple(a), r, color=color, bone=bone, seg=16, rings=8)
    s2 = sphere(tuple(b), r, color=color, bone=bone, seg=16, rings=8)
    return [o, s1, s2]

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bm = bmesh.new(); bm.from_mesh(o.data); bmesh.ops.remove_doubles(bm, verts=bm.verts, dist=0.0005); bm.to_mesh(o.data); bm.free()
    return o

# ---------------------------------------------------------------- armature
# Blender: Z up, character faces -Y (becomes +Z / forward in three.js)
bpy.ops.object.armature_add(location=(0, 0, 0))
arm = bpy.context.active_object; arm.name = 'Rig'; arm.data.name = 'Rig'
bpy.ops.object.mode_set(mode='EDIT')
eb = arm.data.edit_bones
eb.remove(eb[0])
def bone(name, head, tail, parent=None):
    b = eb.new(name); b.head = head; b.tail = tail
    if parent: b.parent = eb[parent]
    return b
bone('hips', (0, 0, 0.36), (0, 0, 0.5))
bone('spine', (0, 0, 0.5), (0, 0, 0.78), 'hips')
bone('head', (0, 0, 0.78), (0, 0, 1.3), 'spine')
for side, x in (('L', 0.26), ('R', -0.26)):
    bone('arm.' + side, (x, 0, 0.74), (x * 1.06, 0, 0.42), 'spine')
    bone('leg.' + side, (x * 0.36, 0, 0.36), (x * 0.36, 0, 0.04), 'hips')
bpy.ops.object.mode_set(mode='OBJECT')

def skin(obj):
    obj.parent = arm
    m = obj.modifiers.new('Armature', 'ARMATURE'); m.object = arm
    return obj

# ---------------------------------------------------------------- shopper body (keyed colours)
def legs_and_shoes(pants, shoe=WHITE, sole=SOLE):
    parts = []
    for side, x in (('L', 0.093), ('R', -0.093)):
        parts += capsule((x, 0, 0.13), (x, 0, 0.33), 0.078, pants, 'leg.' + side)
        parts.append(rbox((x, -0.035, 0.05), (0.15, 0.23, 0.1), shoe, 'leg.' + side, 0.045))
        parts.append(rbox((x, -0.035, 0.008), (0.155, 0.235, 0.025), sole, 'leg.' + side, 0.01, subdiv=0))
    return parts

def arms(color, skin_c):
    parts = []
    for side, x in (('L', 0.26), ('R', -0.26)):
        parts += capsule((x, 0, 0.7), (x * 1.05, 0, 0.47), 0.066, color, 'arm.' + side)
        parts.append(sphere((x * 1.06, 0, 0.42), 0.07, color=skin_c, bone='arm.' + side, subdiv=0))
    return parts

def face(skin_c, head_z=1.02, r=0.3):
    return [
        sphere((0, 0, head_z), r, (1, 0.97, 0.95), skin_c, 'head'),
        sphere((0.1, -r * 0.88, head_z + 0.02), 0.036, (1, 0.6, 1.35), BLACK, 'head', 0, 12, 8),
        sphere((-0.1, -r * 0.88, head_z + 0.02), 0.036, (1, 0.6, 1.35), BLACK, 'head', 0, 12, 8),
        sphere((0.088, -r * 0.93, head_z + 0.045), 0.011, (1, 1, 1), WHITE, 'head', 0, 8, 6),
        sphere((-0.112, -r * 0.93, head_z + 0.045), 0.011, (1, 1, 1), WHITE, 'head', 0, 8, 6),
        sphere((0.17, -r * 0.78, head_z - 0.07), 0.05, (1, 0.45, 0.6), BLUSH, 'head', 0, 12, 8),
        sphere((-0.17, -r * 0.78, head_z - 0.07), 0.05, (1, 0.45, 0.6), BLUSH, 'head', 0, 12, 8),
        sphere((0, -r * 0.92, head_z - 0.1), 0.028, (1.4, 0.5, 0.6), (0.85, 0.35, 0.35), 'head', 0, 10, 6),  # mouth
    ]

shopper = (legs_and_shoes(KEY_PANTS)
    + [rbox((0, 0, 0.42), (0.38, 0.27, 0.12), KEY_PANTS, 'hips', 0.05),
       rbox((0, 0, 0.6), (0.42, 0.29, 0.34), KEY_SHIRT, 'spine', 0.11)]
    + arms(KEY_SHIRT, KEY_SKIN) + face(KEY_SKIN))
skin(join(shopper, 'Shopper'))

# hair variants (separate meshes on the head bone; the game merges one into each shopper)
def hair(name, parts):
    o = join(parts, name); skin(o); return o
HZ = 1.02
hair('Hair_short', [hemi((0, 0.01, HZ + 0.01), 0.315, (1.0, 1.0, 0.95), KEY_HAIR)])
hair('Hair_bob', [hemi((0, 0.01, HZ - 0.02), 0.325, (1.02, 1.03, 1.05), KEY_HAIR), rbox((0, 0.1, HZ - 0.12), (0.62, 0.36, 0.3), KEY_HAIR, 'head', 0.13)])
hair('Hair_pony', [hemi((0, 0.01, HZ + 0.01), 0.315, (1.0, 1.0, 0.95), KEY_HAIR), sphere((0, 0.33, HZ + 0.02), 0.11, (1, 1, 1.5), KEY_HAIR, 'head')])
hair('Hair_bun', [hemi((0, 0.01, HZ + 0.01), 0.315, (1.0, 1.0, 0.95), KEY_HAIR), sphere((0, 0.05, HZ + 0.32), 0.12, (1, 1, 1), KEY_HAIR, 'head')])
hair('Hair_cap', [hemi((0, 0.0, HZ + 0.02), 0.322, (1.02, 1.04, 0.85), KEY_HAIR), rbox((0, -0.27, HZ + 0.04), (0.36, 0.26, 0.04), KEY_HAIR, 'head', 0.03, (0.12, 0, 0))])

# ---------------------------------------------------------------- player: red cap, blue hoodie
RED, REDD, BLUE, BLUED, DARK, SKIN, BROWN = srgb(0xe8332a), srgb(0xb8241e), srgb(0x2f7fe0), srgb(0x2459b8), srgb(0x3a3850), srgb(0xffd9bd), srgb(0x6a3a22)
player = (legs_and_shoes(DARK)
    + [rbox((0, 0, 0.42), (0.39, 0.28, 0.12), DARK, 'hips', 0.05),
       rbox((0, 0, 0.6), (0.44, 0.3, 0.36), BLUE, 'spine', 0.11),
       rbox((0, 0.12, 0.74), (0.36, 0.14, 0.14), BLUED, 'spine', 0.06),                 # hood folded on the back
       rbox((0, -0.13, 0.5), (0.3, 0.06, 0.12), BLUED, 'spine', 0.03),                 # front pocket
       sphere((0.06, -0.15, 0.68), 0.016, (1, 1, 3), WHITE, 'spine', 0, 8, 6), sphere((-0.06, -0.15, 0.68), 0.016, (1, 1, 3), WHITE, 'spine', 0, 8, 6)]
    + arms(BLUE, SKIN) + face(SKIN, HZ, 0.3)
    + [hemi((0, 0.02, HZ + 0.0), 0.31, (1.0, 1.0, 0.8), BROWN),                           # hair under the cap
       hemi((0, 0.0, HZ + 0.04), 0.322, (1.02, 1.04, 0.92), RED),                         # cap dome
       rbox((0, -0.29, HZ + 0.05), (0.38, 0.28, 0.045), RED, 'head', 0.035, (0.12, 0, 0)),  # brim
       sphere((0, 0, HZ + 0.33), 0.035, (1, 1, 1), REDD, 'head', 0, 10, 6)])
skin(join(player, 'Player'))

# ---------------------------------------------------------------- material using vertex colours
mat = bpy.data.materials.new('Toon')
mat.use_nodes = True
nt = mat.node_tree
bsdf = nt.nodes.get('Principled BSDF')
attr = nt.nodes.new('ShaderNodeVertexColor'); attr.layer_name = 'Col'
nt.links.new(attr.outputs['Color'], bsdf.inputs['Base Color'])
bsdf.inputs['Roughness'].default_value = 0.9
for o in bpy.data.objects:
    if o.type == 'MESH': o.data.materials.append(mat)

# ---------------------------------------------------------------- animations
arm.animation_data_create()
pb = arm.pose.bones
for p in pb: p.rotation_mode = 'XYZ'

def key_pose(frame, rots, hips_z=0.0):
    for name, r in rots.items():
        pb[name].rotation_euler = Euler([math.radians(a) for a in r]); pb[name].keyframe_insert('rotation_euler', frame=frame)
    pb['hips'].location = (0, hips_z, 0); pb['hips'].keyframe_insert('location', frame=frame)

def make_action(name, frames):
    act = bpy.data.actions.new(name); arm.animation_data.action = act
    for p in pb: p.rotation_euler = (0, 0, 0); p.location = (0, 0, 0)
    for f, rots, hz in frames: key_pose(f, rots, hz)
    act.use_fake_user = True
    return act

Z = (0, 0, 0)
def walk(carry):
    a_fwd = (-80, 0, 0) if carry else None
    def arms_at(s):
        if carry: return {'arm.L': (-80, 0, 8), 'arm.R': (-80, 0, -8)}
        return {'arm.L': (30 * s, 0, 0), 'arm.R': (-30 * s, 0, 0)}
    fr = []
    for f, s, hz in ((1, 1, 0), (4, 0, 0.035), (7, -1, 0), (10, 0, 0.035), (13, 1, 0)):
        r = {'leg.L': (-32 * s, 0, 0), 'leg.R': (32 * s, 0, 0), 'spine': (4, 0, -4 * s), 'head': (-3, 0, 3 * s)}
        r.update(arms_at(s))
        fr.append((f, r, hz))
    return fr
make_action('Walk', walk(False))
make_action('CarryWalk', walk(True))
make_action('Idle', [(1, {'spine': Z, 'head': Z, 'arm.L': (0, 0, 4), 'arm.R': (0, 0, -4), 'leg.L': Z, 'leg.R': Z}, 0),
                     (13, {'spine': (2, 0, 0), 'head': (-3, 0, 0), 'arm.L': (0, 0, 7), 'arm.R': (0, 0, -7), 'leg.L': Z, 'leg.R': Z}, 0.012),
                     (25, {'spine': Z, 'head': Z, 'arm.L': (0, 0, 4), 'arm.R': (0, 0, -4), 'leg.L': Z, 'leg.R': Z}, 0)])
make_action('CarryIdle', [(1, {'spine': Z, 'head': Z, 'arm.L': (-80, 0, 8), 'arm.R': (-80, 0, -8), 'leg.L': Z, 'leg.R': Z}, 0),
                          (13, {'spine': (2, 0, 0), 'head': (-3, 0, 0), 'arm.L': (-78, 0, 8), 'arm.R': (-78, 0, -8), 'leg.L': Z, 'leg.R': Z}, 0.012),
                          (25, {'spine': Z, 'head': Z, 'arm.L': (-80, 0, 8), 'arm.R': (-80, 0, -8), 'leg.L': Z, 'leg.R': Z}, 0)])
make_action('Cheer', [(1, {'arm.L': (0, 0, 10), 'arm.R': (0, 0, -10), 'leg.L': Z, 'leg.R': Z, 'spine': Z, 'head': Z}, 0),
                      (6, {'arm.L': (0, 0, 150), 'arm.R': (0, 0, -150), 'leg.L': Z, 'leg.R': Z, 'spine': (-6, 0, 0), 'head': (-10, 0, 0)}, 0.1),
                      (12, {'arm.L': (0, 0, 10), 'arm.R': (0, 0, -10), 'leg.L': Z, 'leg.R': Z, 'spine': Z, 'head': Z}, 0)])
SIT = {'leg.L': (-88, 0, 4), 'leg.R': (-88, 0, -4)}
def sit(rots): r = dict(SIT); r.update(rots); return r
make_action('SitType', [(1, sit({'spine': (6, 0, 0), 'head': (12, 0, 0), 'arm.L': (-72, 0, 10), 'arm.R': (-64, 0, -10)}), 0),
                        (4, sit({'spine': (6, 0, 0), 'head': (12, 0, 2), 'arm.L': (-64, 0, 10), 'arm.R': (-72, 0, -10)}), 0),
                        (7, sit({'spine': (6, 0, 0), 'head': (12, 0, 0), 'arm.L': (-72, 0, 10), 'arm.R': (-64, 0, -10)}), 0),
                        (10, sit({'spine': (6, 0, 0), 'head': (12, 0, -2), 'arm.L': (-64, 0, 10), 'arm.R': (-72, 0, -10)}), 0),
                        (13, sit({'spine': (6, 0, 0), 'head': (12, 0, 0), 'arm.L': (-72, 0, 10), 'arm.R': (-64, 0, -10)}), 0)])
make_action('SitRead', [(1, sit({'spine': (8, 0, 0), 'head': (18, 0, 0), 'arm.L': (-62, 0, 22), 'arm.R': (-62, 0, -22)}), 0),
                        (20, sit({'spine': (8, 0, 0), 'head': (16, 0, 8), 'arm.L': (-62, 0, 22), 'arm.R': (-62, 0, -22)}), 0),
                        (30, sit({'spine': (8, 0, 0), 'head': (18, 0, 0), 'arm.L': (-62, 0, 22), 'arm.R': (-40, 0, -40)}), 0),
                        (36, sit({'spine': (8, 0, 0), 'head': (18, 0, 0), 'arm.L': (-62, 0, 22), 'arm.R': (-62, 0, -22)}), 0),
                        (60, sit({'spine': (8, 0, 0), 'head': (18, 0, 0), 'arm.L': (-62, 0, 22), 'arm.R': (-62, 0, -22)}), 0)])
make_action('PushWalk', walk(True))
arm.animation_data.action = None
for p in pb: p.rotation_euler = (0, 0, 0); p.location = (0, 0, 0)

# ---------------------------------------------------------------- export
bpy.ops.object.select_all(action='SELECT')
kw = dict(filepath=OUT, export_format='GLB', export_animations=True, export_animation_mode='ACTIONS',
          export_skins=True, export_texcoords=False, export_apply=False, export_yup=True)
try:
    bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError:
    bpy.ops.export_scene.gltf(**kw)
print('EXPORTED', OUT)
