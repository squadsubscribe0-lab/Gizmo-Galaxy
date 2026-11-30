# Doorbuster gadget-store props, built in Blender (run: python3 props.py out.glb)
# Every prop is one joined mesh with vertex colours, origin on the floor, front facing -Y (+Z in three.js).
# Key colours the game recolours at runtime: KEY_A = magenta (1,0,1), KEY_B = cyan (0,1,1).
import bpy, bmesh, math, sys
from mathutils import Vector

OUT = sys.argv[-1] if sys.argv[-1].endswith('.glb') else '/tmp/props.glb'
bpy.ops.wm.read_factory_settings(use_empty=True)

def hx(h): return tuple(((h >> s) & 255) / 255 for s in (16, 8, 0))
KA, KB = (1, 0, 1), (0, 1, 1)
WHITE, OFF, BLACK, DARK, GREY, GREYL = hx(0xffffff), hx(0xeef2f8), hx(0x23232b), hx(0x3a3d4e), hx(0x8f95a8), hx(0xc9cfdc)
BLUE, BLUED, NAVY, CYAN, SKY, SCREEN = hx(0x2f7fe0), hx(0x2459b8), hx(0x2c3e75), hx(0x3fd0e0), hx(0xa8e2ff), hx(0x3a6fd8)
RED, REDD, YEL, ORANGE, GREEN, GREEND = hx(0xe8332a), hx(0xb8241e), hx(0xffcf3a), hx(0xff8a2e), hx(0x5fc85a), hx(0x3e9a45)
PURP, PINK, TEAL, WOOD, WOODD, CARD, CARDD = hx(0x8a5be0), hx(0xff8fb0), hx(0x2fb3a5), hx(0xc98d55), hx(0x9a6438), hx(0xd9a86a), hx(0xb98a4e)
LEAF, LEAFD, TRUNK, MAUVE = hx(0x5cb85c), hx(0x3f8f4a), hx(0x8a5a3a), hx(0x8f7aa8)

objs_to_join = []
def done(o, color):
    me = o.data
    for p in me.polygons: p.use_smooth = True
    ca = me.color_attributes.new('Col', 'BYTE_COLOR', 'CORNER')
    for d in ca.data: d.color = (*color, 1.0)
    for uv in list(me.uv_layers): me.uv_layers.remove(uv)
    objs_to_join.append(o)
    return o

def apply_mods(o):
    bpy.context.view_layer.objects.active = o
    for m in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=m.name)

def tf(o):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

def box(loc, size, color, bevel=0.03, rot=(0, 0, 0), seg=3):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.active_object; o.scale = size; tf(o)
    if bevel > 0:
        m = o.modifiers.new('b', 'BEVEL'); m.width = min(bevel, min(size) * 0.45); m.segments = seg; m.limit_method = 'NONE'
        apply_mods(o)
    return done(o, color)

def cyl(loc, r, h, color, rot=(0, 0, 0), verts=20, bevel=0.0):
    bpy.ops.mesh.primitive_cylinder_add(vertices=verts, radius=r, depth=h, location=loc, rotation=rot)
    o = bpy.context.active_object
    if bevel > 0:
        m = o.modifiers.new('b', 'BEVEL'); m.width = bevel; m.segments = 2; m.limit_method = 'ANGLE'; apply_mods(o)
    return done(o, color)

def sph(loc, r, color, sc=(1, 1, 1), seg=16, rings=10):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=rings, radius=r, location=loc)
    o = bpy.context.active_object; o.scale = sc; tf(o)
    return done(o, color)

def torus(loc, R, r, color, rot=(0, 0, 0), arc=1.0):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=24, minor_segments=8, location=(0, 0, 0))
    o = bpy.context.active_object
    if arc < 1.0:
        bm = bmesh.new(); bm.from_mesh(o.data)
        bmesh.ops.delete(bm, geom=[v for v in bm.verts if v.co.y > R * 0.15], context='VERTS')
        bm.to_mesh(o.data); bm.free()
    o.location = loc; o.rotation_euler = rot; tf(o)
    bpy.ops.object.transform_apply(location=True, rotation=False, scale=False)
    return done(o, color)

def finish(name):
    global objs_to_join
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs_to_join: o.select_set(True)
    bpy.context.view_layer.objects.active = objs_to_join[0]
    bpy.ops.object.join()
    o = bpy.context.active_object; o.name = name; o.data.name = name
    bpy.ops.object.transform_apply(location=True, rotation=True, scale=True)
    o.location = (0, 0, 0)
    objs_to_join = []
    return o

# ============================================================ GADGETS (display items, ~0.25-0.5 m)
def headphones():
    torus((0, 0, 0.2), 0.13, 0.03, DARK, (math.pi / 2, 0, 0), arc=0.5)
    box((0, 0, 0.335), (0.12, 0.05, 0.03), RED, 0.012)
    for x in (-0.13, 0.13):
        cyl((x, 0, 0.09), 0.075, 0.07, RED, (0, math.pi / 2, 0), bevel=0.02)
        cyl((x * 0.82, 0, 0.09), 0.062, 0.035, BLACK, (0, math.pi / 2, 0), bevel=0.01)
        cyl((x * 1.16, 0, 0.09), 0.035, 0.012, WHITE, (0, math.pi / 2, 0))
    box((0, 0, 0.006), (0.34, 0.14, 0.012), WHITE, 0.004)
    return finish('item_headphones')
def phone():
    box((0, 0.06, 0.02), (0.18, 0.14, 0.04), WHITE, 0.015)
    box((0, 0.02, 0.15), (0.15, 0.025, 0.28), NAVY, 0.025, (math.radians(-10), 0, 0))
    box((0, 0.005, 0.155), (0.13, 0.006, 0.24), SCREEN, 0.012, (math.radians(-10), 0, 0))
    box((0, 0.0, 0.2), (0.1, 0.006, 0.06), CYAN, 0.006, (math.radians(-10), 0, 0))
    box((0, 0.0, 0.12), (0.1, 0.006, 0.05), PINK, 0.006, (math.radians(-10), 0, 0))
    cyl((-0.04, 0.04, 0.26), 0.02, 0.012, BLACK, (math.radians(80), 0, 0), verts=12)
    return finish('item_phone')
def gamepad():
    box((0, 0, 0.06), (0.22, 0.13, 0.07), DARK, 0.032)
    for x in (-0.1, 0.1): sph((x, 0.035, 0.045), 0.062, DARK, (0.9, 1.35, 0.85))
    for (x, y, c) in ((0.075, -0.02, RED), (0.105, 0.0, YEL), (0.045, 0.0, BLUE), (0.075, 0.02, GREEN)): sph((x, y, 0.1), 0.014, c, seg=8, rings=6)
    box((-0.075, 0.0, 0.098), (0.06, 0.018, 0.01), GREY, 0.004); box((-0.075, 0.0, 0.098), (0.018, 0.06, 0.01), GREY, 0.004)
    for x in (-0.035, 0.035): cyl((x, 0.035, 0.1), 0.02, 0.02, BLACK, verts=12)
    box((0, -0.05, 0.1), (0.05, 0.01, 0.008), CYAN, 0.002)
    return finish('item_gamepad')
def speaker():
    box((0, 0, 0.17), (0.18, 0.16, 0.34), TEAL, 0.05)
    box((0, -0.081, 0.15), (0.15, 0.005, 0.26), hx(0x1f7f75), 0.03)
    cyl((0, -0.085, 0.22), 0.055, 0.02, DARK, (math.pi / 2, 0, 0)); cyl((0, -0.085, 0.09), 0.04, 0.02, DARK, (math.pi / 2, 0, 0))
    cyl((0, -0.096, 0.22), 0.02, 0.01, GREY, (math.pi / 2, 0, 0), verts=12)
    box((0, 0, 0.345), (0.08, 0.04, 0.012), WHITE, 0.004)
    return finish('item_speaker')
def laptop():
    box((0, 0, 0.014), (0.38, 0.27, 0.028), GREYL, 0.012)
    for r in range(3): box((0, -0.04 + r * 0.04, 0.03), (0.3, 0.025, 0.006), DARK, 0.002)
    box((0, -0.1, 0.03), (0.1, 0.05, 0.004), GREY, 0.002)
    box((0, 0.145, 0.15), (0.38, 0.02, 0.26), GREYL, 0.012, (math.radians(14), 0, 0))
    box((0, 0.132, 0.152), (0.34, 0.004, 0.22), SCREEN, 0.006, (math.radians(14), 0, 0))
    box((-0.06, 0.128, 0.18), (0.14, 0.004, 0.06), SKY, 0.003, (math.radians(14), 0, 0))
    return finish('item_laptop')
def tv():
    box((0, 0, 0.32), (0.62, 0.035, 0.37), BLACK, 0.012)
    box((0, -0.02, 0.32), (0.58, 0.004, 0.33), SCREEN, 0.004)
    box((-0.12, -0.023, 0.37), (0.22, 0.002, 0.12), PINK, 0.002)
    box((0.14, -0.023, 0.28), (0.2, 0.002, 0.1), CYAN, 0.002)
    box((0, -0.02, 0.145), (0.06, 0.006, 0.012), WHITE, 0.002)
    cyl((0, 0.01, 0.07), 0.022, 0.13, GREY, verts=10); box((0, 0.01, 0.01), (0.26, 0.13, 0.02), GREY, 0.008)
    return finish('item_tv')
def vr():
    box((0, 0, 0.12), (0.26, 0.14, 0.13), WHITE, 0.05)
    box((0, -0.072, 0.12), (0.22, 0.01, 0.1), BLACK, 0.03)
    for x in (-0.05, 0.05): sph((x, -0.08, 0.13), 0.02, CYAN, seg=10, rings=6)
    torus((0, 0.06, 0.12), 0.13, 0.022, DARK, (0, 0, 0), arc=1.0)
    box((0, 0, 0.005), (0.3, 0.2, 0.01), GREYL, 0.004)
    return finish('item_vr')
def console():
    box((0, 0, 0.2), (0.12, 0.3, 0.38), WHITE, 0.03)
    box((0, 0, 0.2), (0.07, 0.31, 0.34), BLACK, 0.02)
    box((0.07, 0, 0.2), (0.02, 0.32, 0.4), WHITE, 0.02)
    box((-0.07, 0, 0.2), (0.02, 0.32, 0.4), WHITE, 0.02)
    sph((0, -0.16, 0.3), 0.012, CYAN, seg=8, rings=6)
    box((0, 0, 0.01), (0.2, 0.34, 0.02), DARK, 0.006)
    return finish('item_console')
def drone():
    box((0, 0, 0.08), (0.14, 0.14, 0.05), DARK, 0.02)
    sph((0, -0.07, 0.07), 0.025, BLACK, seg=10, rings=6)
    for a in (45, 135, 225, 315):
        r = math.radians(a); x, y = math.cos(r) * 0.14, math.sin(r) * 0.14
        box((x / 2, y / 2, 0.09), (0.15, 0.02, 0.015), GREY, 0.006, (0, 0, r))
        cyl((x, y, 0.1), 0.012, 0.03, DARK, verts=8); cyl((x, y, 0.118), 0.07, 0.006, hx(0xd0e8ff), verts=16)
        cyl((x, y, 0.03), 0.008, 0.06, DARK, verts=6)
    return finish('item_drone')
def camera():
    box((0, 0, 0.1), (0.22, 0.1, 0.14), BLACK, 0.025)
    cyl((0.02, -0.08, 0.1), 0.05, 0.09, DARK, (math.pi / 2, 0, 0), bevel=0.01)
    cyl((0.02, -0.126, 0.1), 0.038, 0.01, SCREEN, (math.pi / 2, 0, 0))
    box((-0.06, 0, 0.18), (0.06, 0.05, 0.03), DARK, 0.01); cyl((0.07, 0, 0.18), 0.015, 0.02, RED, verts=10)
    return finish('item_camera')
def watch():
    box((0, 0, 0.11), (0.05, 0.03, 0.22), PINK, 0.012)
    box((0, -0.012, 0.11), (0.1, 0.04, 0.12), DARK, 0.025)
    box((0, -0.033, 0.11), (0.08, 0.004, 0.1), SCREEN, 0.01)
    box((0, 0, 0.005), (0.14, 0.1, 0.01), WHITE, 0.004)
    return finish('item_watch')

# carried / stored box: cardboard with a coloured band (KEY_A) and white label
def pack():
    box((0, 0, 0.11), (0.36, 0.28, 0.22), CARD, 0.02)
    box((0, 0, 0.11), (0.37, 0.29, 0.06), KA, 0.01)
    box((0, -0.146, 0.165), (0.16, 0.006, 0.05), WHITE, 0.004)
    box((0, 0, 0.222), (0.05, 0.285, 0.004), CARDD, 0.0)
    return finish('pack')

# ============================================================ STANDS (KEY_A = accent colour)
def topper(x, z):
    cyl((x, 0.0, z), 0.025, 0.7, GREY, verts=10)
def stand_table():
    box((0, 0, 0.78), (2.4, 1.3, 0.08), WHITE, 0.04)
    box((0, 0, 0.62), (2.3, 1.2, 0.24), KA, 0.05)
    for x in (-1.0, 1.0):
        for y in (-0.48, 0.48): cyl((x, y, 0.25), 0.05, 0.5, GREY, verts=12)
    box((0, 0, 0.03), (2.2, 1.1, 0.06), DARK, 0.03)
    box((0, -0.62, 0.62), (0.7, 0.02, 0.14), YEL, 0.01)
    topper(1.05, 1.15)
    return finish('stand_table')
def stand_glass():
    box((0, 0, 0.45), (2.4, 0.9, 0.9), KA, 0.05)
    box((0, -0.455, 0.48), (2.2, 0.02, 0.6), SKY, 0.02)
    box((0, 0, 0.92), (2.45, 0.95, 0.06), WHITE, 0.03)
    box((0, 0, 0.05), (2.42, 0.92, 0.1), DARK, 0.03)
    box((0, -0.47, 0.78), (0.7, 0.02, 0.12), YEL, 0.01)
    topper(1.05, 1.3)
    return finish('stand_glass')
def stand_shelf():
    box((0, 0.27, 0.9), (2.4, 0.08, 1.8), KA, 0.04)
    for x in (-1.17, 1.17): box((x, 0, 0.9), (0.08, 0.62, 1.8), WHITE, 0.03)
    for z in (0.12, 0.62, 1.12, 1.62): box((0, 0, z), (2.3, 0.6, 0.05), WHITE, 0.015)
    box((0, -0.29, 0.12), (2.3, 0.02, 0.12), YEL, 0.01)
    box((0, 0.2, 1.95), (1.0, 0.06, 0.3), KA, 0.04)
    return finish('stand_shelf')
def stand_tvwall():
    box((0, 0.35, 1.2), (2.7, 0.1, 2.4), KA, 0.05)
    for z in (1.55,): box((0, 0.25, z), (2.6, 0.14, 0.04), GREY, 0.01)
    box((0, 0, 0.25), (2.7, 0.7, 0.5), WHITE, 0.04)
    box((0, -0.355, 0.25), (2.5, 0.02, 0.32), DARK, 0.01)
    for x in (-0.8, 0, 0.8): box((x, -0.37, 0.25), (0.04, 0.02, 0.1), GREY, 0.005)
    box((0, 0.3, 2.5), (1.2, 0.08, 0.3), YEL, 0.04)
    return finish('stand_tvwall')

# ============================================================ STORE FIXTURES
def counter():
    box((0, 0, 0.05), (3.0, 1.0, 0.1), hx(0xd98b7a), 0.03)
    box((0, 0, 0.5), (2.9, 0.9, 0.8), OFF, 0.06)
    box((0, -0.455, 0.5), (2.6, 0.02, 0.5), KA, 0.02)
    box((0, 0, 0.93), (3.0, 1.0, 0.06), GREYL, 0.03)
    box((-0.7, 0, 0.97), (1.3, 0.6, 0.02), BLACK, 0.01)
    box((0.7, 0.1, 1.08), (0.5, 0.4, 0.22), DARK, 0.04)
    box((0.7, 0.28, 1.32), (0.48, 0.05, 0.32), DARK, 0.02, (math.radians(-15), 0, 0))
    box((0.7, 0.25, 1.32), (0.42, 0.01, 0.26), SCREEN, 0.01, (math.radians(-15), 0, 0))
    box((-0.1, 0.1, 1.08), (0.22, 0.18, 0.3), hx(0xd9b48a), 0.02)
    return finish('counter')
def pallet():
    for y in (-0.45, 0, 0.45): box((0, y, 0.11), (1.7, 0.22, 0.04), WOOD, 0.01)
    for x in (-0.75, 0, 0.75): box((x, 0, 0.05), (0.14, 1.1, 0.09), WOODD, 0.01)
    return finish('pallet')

# ============================================================ OFFICE / HR ROOMS
def desk():
    box((0, 0, 0.74), (1.8, 0.9, 0.06), WOOD, 0.03)
    for x in (-0.8, 0.8): box((x, 0, 0.37), (0.08, 0.8, 0.72), OFF, 0.02)
    box((0.2, 0.22, 1.02), (0.7, 0.04, 0.42), DARK, 0.02); box((0.2, 0.2, 1.03), (0.62, 0.01, 0.34), SCREEN, 0.01)
    cyl((0.2, 0.25, 0.8), 0.04, 0.12, GREY, verts=10)
    box((-0.5, -0.1, 0.78), (0.4, 0.28, 0.02), WHITE, 0.005); box((-0.5, -0.1, 0.8), (0.38, 0.26, 0.02), hx(0xf4f4f4), 0.005)
    box((0.2, -0.15, 0.78), (0.45, 0.15, 0.02), DARK, 0.005)
    return finish('desk')
def chair():
    cyl((0, 0, 0.06), 0.3, 0.04, DARK, verts=16); cyl((0, 0, 0.25), 0.04, 0.38, GREY, verts=10)
    box((0, 0, 0.48), (0.55, 0.55, 0.1), BLUE, 0.04); box((0, 0.27, 0.8), (0.52, 0.1, 0.55), BLUE, 0.05)
    return finish('chair')
def bookshelf():
    box((0, 0, 1.0), (1.4, 0.4, 2.0), WOOD, 0.03)
    cols = [RED, BLUE, GREEN, YEL, PURP, ORANGE, TEAL, PINK]
    for row, z in enumerate((0.25, 0.75, 1.25, 1.72)):
        box((0, -0.02, z - 0.1), (1.3, 0.36, 0.03), WOODD, 0.005)
        for i in range(7):
            h = 0.28 + ((i * 7 + row * 3) % 4) * 0.03
            box((-0.55 + i * 0.17, -0.05, z - 0.08 + h / 2), (0.12, 0.26, h), cols[(i + row * 3) % len(cols)], 0.01)
    return finish('bookshelf')
def cabinet():
    box((0, 0, 0.65), (0.6, 0.6, 1.3), GREYL, 0.03)
    for z in (0.25, 0.65, 1.05): box((0, -0.305, z), (0.5, 0.02, 0.32), GREY, 0.01); box((0, -0.32, z + 0.08), (0.18, 0.03, 0.04), DARK, 0.01)
    return finish('cabinet')
def whiteboard():
    box((0, 0, 1.3), (1.6, 0.06, 1.0), WHITE, 0.02); box((0, 0, 1.3), (1.66, 0.04, 1.06), GREY, 0.02)
    for x in (-0.7, 0.7): cyl((x, 0, 0.6), 0.03, 1.2, GREY, verts=10)
    box((-0.3, -0.035, 1.5), (0.6, 0.005, 0.04), BLUE, 0); box((-0.2, -0.035, 1.35), (0.8, 0.005, 0.04), RED, 0); box((0.2, -0.035, 1.15), (0.5, 0.005, 0.18), GREEN, 0)
    return finish('whiteboard')
def plant():
    cyl((0, 0, 0.25), 0.25, 0.5, WHITE, verts=20, bevel=0.02); cyl((0, 0, 0.5), 0.22, 0.04, TRUNK, verts=20)
    sph((0, 0, 0.95), 0.4, LEAF, (1, 1, 1.15)); sph((0.22, 0.05, 1.15), 0.24, LEAFD); sph((-0.2, -0.1, 1.2), 0.22, LEAF)
    return finish('plant')

# ============================================================ DECOR you can buy at the furniture shop
def sofa():
    box((0, 0, 0.25), (2.0, 0.9, 0.3), TEAL, 0.08); box((0, 0.35, 0.62), (2.0, 0.22, 0.6), TEAL, 0.08)
    for x in (-0.95, 0.95): box((x, 0, 0.45), (0.22, 0.9, 0.5), hx(0x26968a), 0.08)
    for x in (-0.48, 0.48): box((x, -0.05, 0.45), (0.9, 0.75, 0.12), hx(0x5fd6c6), 0.06)
    for x in (-0.85, 0.85): cyl((x, 0, 0.05), 0.04, 0.1, DARK, verts=8)
    return finish('sofa')
def arcade():
    box((0, 0, 0.9), (0.9, 0.85, 1.8), PURP, 0.05)
    box((0, -0.43, 1.25), (0.72, 0.03, 0.55), BLACK, 0.02); box((0, -0.445, 1.25), (0.64, 0.01, 0.46), hx(0x5ad8ff), 0.01)
    box((0, -0.5, 0.88), (0.86, 0.3, 0.12), DARK, 0.03, (math.radians(-15), 0, 0))
    sph((-0.18, -0.55, 0.96), 0.05, RED); sph((0.12, -0.55, 0.95), 0.035, YEL); sph((0.24, -0.55, 0.95), 0.035, GREEN)
    box((0, -0.3, 1.85), (0.92, 0.3, 0.22), PINK, 0.04)
    return finish('arcade')
def vending():
    box((0, 0, 1.0), (1.0, 0.8, 2.0), RED, 0.05)
    box((-0.12, -0.405, 1.15), (0.62, 0.02, 1.4), SKY, 0.02)
    for z in (0.65, 0.95, 1.25, 1.55):
        for i in range(4): box((-0.35 + i * 0.155, -0.37, z), (0.1, 0.06, 0.18), (YEL, GREEN, BLUE, ORANGE)[(i + int(z * 10)) % 4], 0.01)
    box((0.35, -0.41, 1.1), (0.16, 0.02, 0.5), DARK, 0.01); box((0, -0.41, 0.25), (0.8, 0.02, 0.18), DARK, 0.02)
    return finish('vending')
def neon():
    box((0, 0, 0), (2.0, 0.08, 0.8), NAVY, 0.04)
    torus((-0.55, -0.05, 0), 0.22, 0.03, PINK, (math.pi / 2, 0, 0))
    box((0.3, -0.06, 0.12), (0.9, 0.04, 0.06), CYAN, 0.02); box((0.3, -0.06, -0.08), (0.9, 0.04, 0.06), YEL, 0.02)
    return finish('neon')
def rug():
    box((0, 0, 0.01), (3.6, 2.4, 0.02), hx(0xe86a8a), 0.01); box((0, 0, 0.021), (3.2, 2.0, 0.004), hx(0xffc2d0), 0.0)
    return finish('rug')
def coffee():
    box((0, 0, 0.45), (0.9, 0.6, 0.9), WOODD, 0.03)
    box((0, 0, 1.15), (0.55, 0.45, 0.5), hx(0xc9cfdc), 0.05); cyl((0, -0.2, 1.02), 0.04, 0.08, DARK, verts=10)
    cyl((0, -0.22, 0.93), 0.06, 0.1, WHITE, verts=12)
    return finish('coffee')

# ============================================================ TOWN
def shop_building():
    W, D, H = 10.0, 8.0, 4.4
    box((0, 0, H / 2), (W, D, H), KA, 0.06)                                    # walls (recoloured per shop)
    box((0, 0, H + 0.15), (W + 0.5, D + 0.5, 0.3), MAUVE, 0.08)                # roof slab
    box((0, -D / 2 - 0.01, 0.35), (W, 0.04, 0.7), DARK, 0.01)                  # base trim
    box((-2.4, -D / 2 - 0.03, 1.8), (3.6, 0.06, 1.9), WHITE, 0.03)             # window frame
    box((-2.4, -D / 2 - 0.06, 1.8), (3.3, 0.04, 1.65), SKY, 0.01)
    box((2.6, -D / 2 - 0.03, 1.35), (2.2, 0.08, 2.7), WHITE, 0.03)             # door frame
    box((2.6, -D / 2 - 0.07, 1.3), (1.9, 0.04, 2.5), hx(0x7fb9ff), 0.01)
    for i in range(10):                                                         # striped awning (KEY_B / white)
        box((-W / 2 + 0.5 + i * 1.0, -D / 2 - 0.55, 3.25), (1.0, 1.1, 0.1), KB if i % 2 == 0 else WHITE, 0.0, (math.radians(-22), 0, 0))
    box((0, -D / 2 - 0.08, 3.95), (6.0, 0.12, 0.8), WHITE, 0.05)               # sign board (text added in game)
    return finish('shop_building')
def car():
    box((0, 0, 0.5), (1.7, 3.4, 0.6), KA, 0.2)
    box((0, 0.2, 1.05), (1.5, 1.8, 0.6), KA, 0.25)
    box((0, 0.2, 1.05), (1.52, 1.5, 0.45), SKY, 0.15)
    for x in (-0.82, 0.82):
        for y in (-1.1, 1.1): cyl((x, y, 0.32), 0.32, 0.25, BLACK, (0, math.pi / 2, 0), verts=16); cyl((x * 1.02, y, 0.32), 0.15, 0.24, GREY, (0, math.pi / 2, 0), verts=12)
    box((0.55, -1.71, 0.6), (0.3, 0.02, 0.12), YEL, 0.02); box((-0.55, -1.71, 0.6), (0.3, 0.02, 0.12), YEL, 0.02)
    return finish('car')
def tree():
    cyl((0, 0, 0.8), 0.16, 1.6, TRUNK, verts=10)
    sph((0, 0, 2.2), 1.1, LEAF, (1, 1, 0.95)); sph((0.6, 0.3, 1.8), 0.7, LEAFD); sph((-0.55, -0.2, 1.9), 0.7, LEAF); sph((0, -0.4, 2.7), 0.6, hx(0x6fcf6a))
    return finish('tree')
def lamp():
    cyl((0, 0, 0.1), 0.2, 0.2, MAUVE, verts=12); cyl((0, 0, 1.6), 0.07, 3.0, MAUVE, verts=10)
    box((0, 0, 3.2), (0.36, 0.36, 0.12), hx(0x6f5a88), 0.03); box((0, 0, 3.42), (0.3, 0.3, 0.34), YEL, 0.04); cyl((0, 0, 3.7), 0.22, 0.2, hx(0x6f5a88), verts=12)
    return finish('lamp')
def bench():
    box((0, 0, 0.45), (1.8, 0.5, 0.08), WOOD, 0.03); box((0, 0.22, 0.75), (1.8, 0.08, 0.35), WOOD, 0.03)
    for x in (-0.75, 0.75): box((x, 0, 0.22), (0.1, 0.45, 0.45), DARK, 0.02)
    return finish('bench')
def hydrant():
    cyl((0, 0, 0.3), 0.14, 0.6, RED, verts=12, bevel=0.02); sph((0, 0, 0.62), 0.14, RED); cyl((0, 0, 0.4), 0.06, 0.4, REDD, (0, math.pi / 2, 0), verts=10)
    return finish('hydrant')
def bin_():
    cyl((0, 0, 0.45), 0.3, 0.9, GREEN, verts=16, bevel=0.02); cyl((0, 0, 0.92), 0.33, 0.06, GREEND, verts=16)
    return finish('bin')
def shutter():
    box((0, 0, 1.35), (0.3, 3.0, 2.7), OFF, 0.04)
    for i in range(11): box((0.16, 0, 0.2 + i * 0.22), (0.04, 2.6, 0.2), hx(0x7a4a4a), 0.01)
    box((0.45, 0, 2.6), (0.7, 3.0, 0.12), BLUE, 0.04, (0, math.radians(30), 0))
    return finish('shutter')


def stand_pedestal():
    for x in (-0.75, 0.75):
        cyl((x, 0, 0.45), 0.42, 0.9, WHITE, verts=28, bevel=0.03)
        cyl((x, 0, 0.6), 0.44, 0.08, KA, verts=28)
        cyl((x, 0, 0.92), 0.4, 0.04, GREYL, verts=28)
    box((0, 0, 0.03), (2.4, 1.0, 0.06), DARK, 0.03)
    topper(0, 0.45)
    return finish('stand_pedestal')
def cart():
    for z in (0.3, 0.75):
        box((0, 0, z), (0.6, 0.9, 0.025), GREYL, 0.008)
    for x in (-0.3, 0.3):
        box((x, 0, 0.52), (0.025, 0.9, 0.45), GREYL, 0.008)
        for i in range(5): box((x, -0.36 + i * 0.18, 0.52), (0.02, 0.012, 0.44), GREY, 0.0)
    box((0, -0.45, 0.52), (0.6, 0.025, 0.45), GREYL, 0.008); box((0, 0.45, 0.52), (0.6, 0.025, 0.45), GREYL, 0.008)
    for i in range(4): box((-0.21 + i * 0.14, 0.45, 0.52), (0.012, 0.02, 0.44), GREY, 0)
    cyl((0, 0.55, 0.88), 0.03, 0.66, KA, (0, math.pi / 2, 0), verts=12)
    for x in (-0.3, 0.3): box((x, 0.5, 0.82), (0.025, 0.12, 0.14), GREYL, 0.008)
    for x in (-0.25, 0.25):
        for y in (-0.38, 0.38): cyl((x, y, 0.07), 0.07, 0.05, DARK, (0, math.pi / 2, 0), verts=12); box((x, y, 0.17), (0.03, 0.03, 0.18), GREY, 0)
    return finish('cart')
def cart_bay():
    box((0, 0, 0.02), (1.8, 3.2, 0.04), GREYL, 0.01)
    for x in (-0.85, 0.85): box((x, 0, 0.5), (0.06, 3.2, 1.0), RED, 0.02)
    box((0, -1.6, 1.0), (1.8, 0.06, 0.1), RED, 0.02)
    return finish('cart_bay')
def recycle_bin():
    box((0, 0, 0.5), (0.9, 0.7, 1.0), GREEN, 0.08)
    box((0, 0, 1.03), (0.95, 0.75, 0.08), GREEND, 0.03)
    box((0, 0.3, 1.25), (0.95, 0.1, 0.5), GREEND, 0.03, (math.radians(-25), 0, 0))
    box((0, -0.355, 0.55), (0.5, 0.02, 0.5), WHITE, 0.05)
    for x in (-0.3, 0.3): cyl((x, -0.25, 0.06), 0.07, 0.06, DARK, (0, math.pi / 2, 0), verts=12)
    return finish('recycle_bin')
def clock():
    cyl((0, 0, 0), 0.35, 0.06, KA, (math.pi / 2, 0, 0), verts=32); cyl((0, -0.03, 0), 0.3, 0.02, WHITE, (math.pi / 2, 0, 0), verts=32)
    for i in range(12):
        a = i / 12 * math.pi * 2; box((math.sin(a) * 0.25, -0.045, math.cos(a) * 0.25), (0.02, 0.01, 0.05), DARK, 0, (0, -a, 0))
    sph((0, -0.05, 0), 0.025, DARK, seg=8, rings=6)
    return finish('clock')
def frame():
    box((0, 0, 0), (1.2, 0.06, 1.5), WOOD, 0.03); box((0, -0.035, 0), (1.06, 0.01, 1.36), WHITE, 0.0)
    return finish('frame')
def wall_tv():
    box((0, 0, 0), (2.0, 0.08, 1.15), BLACK, 0.03); box((0, -0.045, 0), (1.9, 0.01, 1.05), DARK, 0.0)
    box((0, 0.06, 0), (0.4, 0.06, 0.4), GREY, 0.01)
    return finish('wall_tv')
def wall_shelf():
    box((0, 0, 0), (1.6, 0.35, 0.05), WOOD, 0.015)
    for x in (-0.6, 0.6): box((x, 0.12, -0.12), (0.04, 0.1, 0.22), DARK, 0.005)
    cols = [RED, BLUE, GREEN, YEL, PURP]
    for i in range(5): box((-0.55 + i * 0.27, -0.02, 0.1), (0.16, 0.16, 0.16 + (i % 2) * 0.06), cols[i], 0.03)
    return finish('wall_shelf')
def marquee():
    box((0, 0, 0), (9.0, 0.3, 1.9), NAVY, 0.12)
    box((0, -0.16, 0), (8.6, 0.05, 1.55), hx(0x1d2b57), 0.05)
    for i in range(30):
        x = -4.3 + i * (8.6 / 29)
        for z in (-0.86, 0.86): sph((x, -0.2, z), 0.06, YEL, seg=8, rings=6)
    for z in range(5):
        for x in (-4.4, 4.4): sph((x, -0.2, -0.65 + z * 0.33), 0.06, YEL, seg=8, rings=6)
    for x in (-3.5, 3.5): box((x, 0.3, -1.3), (0.15, 0.15, 1.2), GREY, 0.02)
    return finish('marquee')
def rack():
    for x in (-0.95, 0.95):
        for y in (-0.38, 0.38): box((x, y, 1.0), (0.06, 0.06, 2.0), BLUE, 0.01)
    for z in (0.12, 0.92, 1.72): box((0, 0, z), (2.0, 0.85, 0.05), ORANGE, 0.012)
    for z in (0.12, 0.92, 1.72):
        for y in (-0.4, 0.4): box((0, y, z + 0.04), (2.0, 0.04, 0.04), hx(0xe86a12), 0.005)
    return finish('rack')
def traffic_light():
    cyl((0, 0, 1.6), 0.07, 3.2, DARK, verts=10); box((0, -0.12, 3.0), (0.36, 0.22, 0.9), BLACK, 0.06)
    for i, c in enumerate((RED, YEL, GREEN)): cyl((0, -0.235, 3.27 - i * 0.27), 0.09, 0.02, hx(0x444444), (math.pi / 2, 0, 0), verts=16)
    return finish('traffic_light')
def lamp_bulb():
    cyl((0, 0, 0), 0.09, 0.02, WHITE, (math.pi / 2, 0, 0), verts=16)
    return finish('lamp_bulb')
def fountain():
    cyl((0, 0, 0.25), 2.2, 0.5, GREYL, verts=40, bevel=0.05); cyl((0, 0, 0.42), 1.95, 0.2, hx(0x6fc6f0), verts=40)
    cyl((0, 0, 0.9), 0.3, 1.0, GREYL, verts=20); cyl((0, 0, 1.45), 0.9, 0.18, GREYL, verts=28, bevel=0.03); cyl((0, 0, 1.52), 0.78, 0.06, hx(0x6fc6f0), verts=28)
    cyl((0, 0, 1.8), 0.12, 0.5, GREYL, verts=16); sph((0, 0, 2.1), 0.18, hx(0x9fdcf5))
    return finish('fountain')
def water_jet():
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.5, radius2=0.08, depth=1.0, location=(0, 0, 0.5)); done(bpy.context.active_object, hx(0xbfe9ff))
    return finish('water_jet')
def bird():
    sph((0, 0, 0), 0.12, WHITE, (1, 1.6, 0.9)); sph((0, -0.16, 0.06), 0.07, WHITE); box((0, -0.24, 0.05), (0.03, 0.06, 0.02), ORANGE, 0.005)
    box((0, 0.18, 0.02), (0.1, 0.12, 0.02), GREYL, 0.005)
    return finish('bird')
def wing():
    box((0.18, 0, 0), (0.32, 0.12, 0.02), GREYL, 0.01)
    return finish('wing')
def barrier():
    for x in (-0.9, 0.9): box((x, 0, 0.45), (0.08, 0.08, 0.9), WHITE, 0.01); box((x, 0, 0.03), (0.3, 0.3, 0.06), DARK, 0.01)
    for z in (0.55, 0.8):
        for i in range(6): box((-0.75 + i * 0.3, 0, z), (0.3, 0.04, 0.16), ORANGE if i % 2 == 0 else WHITE, 0)
    return finish('barrier')
def cone():
    bpy.ops.mesh.primitive_cone_add(vertices=16, radius1=0.18, radius2=0.03, depth=0.6, location=(0, 0, 0.32)); done(bpy.context.active_object, ORANGE)
    cyl((0, 0, 0.3), 0.12, 0.08, WHITE, verts=16); box((0, 0, 0.02), (0.42, 0.42, 0.04), ORANGE, 0.01)
    return finish('cone')
def file_folder():
    box((0, 0, 0), (0.28, 0.02, 0.2), YEL, 0.005); box((0, -0.012, 0), (0.25, 0.005, 0.18), WHITE, 0.0)
    return finish('file_folder')
def umbrella_table():
    cyl((0, 0, 0.37), 0.5, 0.04, WHITE, verts=24); cyl((0, 0, 0.18), 0.04, 0.36, GREY, verts=10)
    cyl((0, 0, 1.2), 0.03, 2.0, GREY, verts=8)
    bpy.ops.mesh.primitive_cone_add(vertices=8, radius1=1.2, radius2=0.05, depth=0.5, location=(0, 0, 2.15)); done(bpy.context.active_object, KA)
    for a in range(3):
        r = a * 2.1; cyl((math.cos(r) * 0.75, math.sin(r) * 0.75, 0.25), 0.18, 0.04, KA, verts=16); cyl((math.cos(r) * 0.75, math.sin(r) * 0.75, 0.12), 0.03, 0.24, GREY, verts=8)
    return finish('umbrella_table')
def shop_building2():
    W, D, H = 10.0, 8.0, 3.6
    box((0, 0, H / 2), (W, D, H), KA, 0.06)
    bpy.ops.mesh.primitive_cone_add(vertices=4, radius1=7.4, radius2=0.0, depth=2.2, location=(0, 0, H + 1.1), rotation=(0, 0, math.pi / 4))
    o = bpy.context.active_object; o.scale = (1.0, 0.8, 1.0); tf(o); done(o, KB)
    box((-2.4, -D / 2 - 0.03, 1.6), (3.6, 0.06, 1.7), WHITE, 0.03); box((-2.4, -D / 2 - 0.06, 1.6), (3.3, 0.04, 1.45), SKY, 0.01)
    box((2.6, -D / 2 - 0.03, 1.3), (2.2, 0.08, 2.6), WHITE, 0.03); box((2.6, -D / 2 - 0.07, 1.25), (1.9, 0.04, 2.4), hx(0x7fb9ff), 0.01)
    box((0, -D / 2 - 0.08, 3.1), (6.0, 0.12, 0.7), WHITE, 0.05)
    box((0, -D / 2 - 0.01, 0.3), (W, 0.04, 0.6), DARK, 0.01)
    return finish('shop_building2')
def pallet_box_stack():
    return None

for fn in (headphones, vr, console, drone, camera, watch, stand_pedestal, cart, cart_bay, recycle_bin, clock, frame, wall_tv, wall_shelf, marquee, rack, traffic_light, lamp_bulb, fountain, water_jet, bird, wing, barrier, cone, file_folder, umbrella_table, shop_building2, phone, gamepad, speaker, laptop, tv, pack, stand_table, stand_glass, stand_shelf, stand_tvwall,
           counter, pallet, desk, chair, bookshelf, cabinet, whiteboard, plant, sofa, arcade, vending, neon, rug, coffee,
           shop_building, car, tree, lamp, bench, hydrant, bin_, shutter):
    o = fn()
    if o: o.hide_set(False)

mat = bpy.data.materials.new('Toon'); mat.use_nodes = True
nt = mat.node_tree; bsdf = nt.nodes.get('Principled BSDF')
vc = nt.nodes.new('ShaderNodeVertexColor'); vc.layer_name = 'Col'; nt.links.new(vc.outputs['Color'], bsdf.inputs['Base Color'])
for o in bpy.data.objects:
    if o.type == 'MESH': o.data.materials.append(mat)
bpy.ops.object.select_all(action='SELECT')
kw = dict(filepath=OUT, export_format='GLB', export_texcoords=False, export_animations=False, export_yup=True)
try: bpy.ops.export_scene.gltf(**kw, export_vertex_color='ACTIVE')
except TypeError: bpy.ops.export_scene.gltf(**kw)
print('EXPORTED', OUT, len(bpy.data.objects))
