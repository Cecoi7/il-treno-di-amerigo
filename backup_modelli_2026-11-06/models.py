# Modelli del gioco costruiti in Blender da script (senza interfaccia).
# Assi Blender: X = avanti (x del gioco), Y = lato, Z = alto. L'export glTF converte in Y-alto.
import bpy, math, sys
from math import pi
bpy.ops.wm.read_factory_settings(use_empty=True)
OUT = sys.argv[sys.argv.index('--') + 1]

MATS = {}
def mat(name, col, rough=.6, metal=0., emit=None):
    if name in MATS: return MATS[name]
    m = bpy.data.materials.new(name); m.use_nodes = True
    b = m.node_tree.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (*col, 1)
    b.inputs['Roughness'].default_value = rough
    b.inputs['Metallic'].default_value = metal
    if emit: b.inputs['Emission'].default_value = (*emit, 1)
    MATS[name] = m; return m

def srgb(h):
    # il gioco usa i colori esadecimali così come sono (nessuna conversione sRGB): qui facciamo lo stesso
    h = h.lstrip('#'); return tuple(int(h[i:i+2], 16) / 255 for i in (0, 2, 4))

def fin(o, m, smooth=True, bevel=0, seg=2):
    o.data.materials.clear(); o.data.materials.append(m)
    if bevel:
        bm = o.modifiers.new('b', 'BEVEL'); bm.width = bevel; bm.segments = seg; bm.limit_method = 'ANGLE'
    if smooth:
        o.data.use_auto_smooth = True; o.data.auto_smooth_angle = math.radians(40)
        for p in o.data.polygons: p.use_smooth = True
    return o

def cyl(r, d, loc, rot=(0, 0, 0), m=None, v=24, r2=None, bevel=0, cap=True):
    if r2 is None:
        bpy.ops.mesh.primitive_cylinder_add(vertices=v, radius=r, depth=d, location=loc, rotation=rot, end_fill_type='NGON' if cap else 'NOTHING')
    else:
        bpy.ops.mesh.primitive_cone_add(vertices=v, radius1=r, radius2=r2, depth=d, location=loc, rotation=rot, end_fill_type='NGON' if cap else 'NOTHING')
    return fin(bpy.context.object, m, bevel=bevel)

def box(sx, sy, sz, loc, m, bevel=0, rot=(0, 0, 0)):
    bpy.ops.mesh.primitive_cube_add(size=1, location=loc, rotation=rot)
    o = bpy.context.object; o.scale = (sx, sy, sz)
    bpy.ops.object.transform_apply(location=False, rotation=False, scale=True)
    return fin(o, m, smooth=bool(bevel), bevel=bevel)

def tor(R, r, loc, rot=(0, 0, 0), m=None, maj=32, mn=8):
    bpy.ops.mesh.primitive_torus_add(major_radius=R, minor_radius=r, major_segments=maj, minor_segments=mn, location=loc, rotation=rot)
    return fin(bpy.context.object, m)

def uvs(r, loc, m, seg=24, ring=12, scale=(1, 1, 1)):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg, ring_count=ring, radius=r, location=loc)
    o = bpy.context.object; o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    return fin(o, m)

def join(objs, name):
    bpy.ops.object.select_all(action='DESELECT')
    for o in objs: o.select_set(True)
    bpy.context.view_layer.objects.active = objs[0]
    for o in objs:
        bpy.context.view_layer.objects.active = o
        for md in list(o.modifiers): bpy.ops.object.modifier_apply(modifier=md.name)
    bpy.context.view_layer.objects.active = objs[0]
    bpy.ops.object.join(); o = bpy.context.object; o.name = name; o.data.name = name
    return o

AX = (0, pi / 2, 0)      # cilindro lungo X
AY = (pi / 2, 0, 0)      # cilindro lungo Y (assi delle ruote)

blk = mat('loco_black', srgb('#1e1d24'), .38, .85)
dk = mat('loco_dark', srgb('#121216'), .5, .8)
red = mat('loco_red', srgb('#9c2a24'), .45, .2)
brass = mat('brass', srgb('#c9a24a'), .25, 1.)
steel = mat('steel', srgb('#9a9aa2'), .3, 1.)
glass = mat('glass', srgb('#1c2430'), .08, 0.)
wood = mat('wood', srgb('#5a3420'), .62, 0.)
woodL = mat('wood_light', srgb('#7a4a2c'), .6, 0.)
roofM = mat('roof', srgb('#3a383c'), .75, .1)
iron = mat('iron', srgb('#1c1a1e'), .55, .7)
lit = mat('glass_lit', srgb('#ffcf80'), .3, 0., emit=srgb('#ffb050'))

# ---------------- locomotiva ----------------
P = []
P.append(cyl(.75, 3.2, (.5, 0, 1.45), AX, blk, v=40))                       # caldaia
for x in (-.7, .2, 1.1): P.append(tor(.765, .03, (x, 0, 1.45), AX, brass, 40, 6))
P.append(cyl(.8, .56, (2.12, 0, 1.45), AX, dk, v=40, bevel=.03))            # camera a fumo
P.append(cyl(.64, .08, (2.43, 0, 1.45), AX, dk, v=40, bevel=.02))           # sportello
P.append(cyl(.07, .1, (2.5, 0, 1.45), AX, brass, v=12))
for z in (1.15, 1.75): P.append(box(.04, .5, .05, (2.48, 0, z), dk))         # cerniere
P.append(cyl(.24, .9, (1.95, 0, 2.55), m=blk, r2=.19, v=28))                 # ciminiera a imbuto
P.append(cyl(.31, .16, (1.95, 0, 3.02), m=blk, r2=.25, v=28, bevel=.02))
P.append(tor(.27, .03, (1.95, 0, 3.1), m=dk, maj=28, mn=6))
bpy.ops.mesh.primitive_uv_sphere_add(segments=32, ring_count=12, radius=.3, location=(.7, 0, 2.1))
d = bpy.context.object; d.scale = (1, 1, .9); bpy.ops.object.transform_apply(scale=True); P.append(fin(d, brass))   # duomo
P.append(cyl(.31, .12, (.7, 0, 2.15), m=brass, v=32))
P.append(uvs(.22, (-.15, 0, 2.12), blk, 24, 10, (1, 1, .8)))                 # sabbiera
P.append(cyl(.05, .32, (-.6, 0, 2.35), m=brass, r2=.07, v=12))               # fischio
for s in (-1, 1):
    P.append(cyl(.025, 3.0, (.45, s * .62, 1.95), AX, brass, v=8))           # corrimano
    P.append(cyl(.06, 2.6, (.6, s * .74, 1.1), AX, steel, v=10))             # tubo
    P.append(box(.95, .34, .42, (2.0, s * .8, .78), blk, bevel=.04))         # cilindri a vapore
    P.append(cyl(.2, .1, (2.5, s * .8, .78), AX, steel, v=20))
    P.append(box(2.0, .04, .5, (.3, s * .98, .62), red, bevel=.01))          # paracolpi laterale
# telaio, piano di camminamento, trave dei respingenti, respingenti, fanali
P.append(box(5.0, 1.8, .26, (.05, 0, .62), red, bevel=.02))
P.append(box(4.0, 2.0, .05, (.35, 0, .99), iron))
P.append(box(.2, 2.1, .46, (2.6, 0, .62), red, bevel=.02))
for s in (-1, 1):
    P.append(cyl(.075, .36, (2.84, s * .62, .65), AX, steel, v=14))
    P.append(cyl(.17, .05, (3.03, s * .62, .65), AX, steel, v=24, bevel=.01))
    P.append(cyl(.12, .22, (2.45, s * .58, 1.08), AX, blk, v=18))
    P.append(cyl(.09, .02, (2.57, s * .58, 1.08), AX, mat('lamp', srgb('#fff2b0'), .2, 0, emit=srgb('#ffe8a0')), v=18))
P.append(cyl(.05, .5, (2.75, 0, .38), (0, pi / 2.6, 0), iron, v=8))          # gancio/scacciapietre
for s in (-1, 1):
    P.append(box(.06, .7, .55, (2.75, s * .35, .3), iron, rot=(0, -.5, 0)))
# cabina con finestre, tetto curvo, maniglie
P.append(box(1.6, 1.92, 2.0, (-1.6, 0, 1.6), blk, bevel=.03))
def roof(r, length, loc, sz, m):
    # tetto curvo: cilindro lungo X schiacciato in altezza (prima si applica la rotazione, poi si schiaccia in Z)
    bpy.ops.mesh.primitive_cylinder_add(vertices=40, radius=r, depth=length, location=loc, rotation=AX)
    o = bpy.context.object; bpy.ops.object.transform_apply(location=False, rotation=True, scale=False)
    o.scale = (1, 1, sz); bpy.ops.object.transform_apply(scale=True); return fin(o, m)
P.append(roof(1.12, 1.9, (-1.6, 0, 2.6), .3, dk))
for s in (-1, 1):
    P.append(box(.62, .02, .52, (-1.6, s * .965, 2.05), glass))
    P.append(box(.72, .04, .06, (-1.6, s * .97, 2.34), brass))
    P.append(box(.72, .04, .06, (-1.6, s * .97, 1.78), brass))
    P.append(cyl(.02, 1.0, (-.78, s * .99, 1.5), m=brass, v=8))
for s in (-1, 1): P.append(box(.02, .4, .42, (-.79, s * .48, 2.12), glass))
loco = join(P, 'LOCO')

# ruota motrice con raggi e contrappeso (asse lungo Y): un prototipo, istanziata nel gioco
P = []
P.append(cyl(.48, .1, (0, 0, 0), AY, red, v=36))
P.append(tor(.46, .045, (0, 0, 0), AY, steel, 36, 6))
P.append(cyl(.11, .16, (0, 0, 0), AY, brass, v=16))
for i in range(12):
    a = i / 12 * 2 * pi
    P.append(box(.36, .05, .045, (math.cos(a) * .24, .03, math.sin(a) * .24), dk, rot=(0, -a, 0)))
P.append(box(.22, .07, .14, (0, .04, -.3), dk, bevel=.02))
wheelB = join(P, 'WHEEL_BIG')

# biella (barra d'acciaio con occhielli)
P = [box(2.4, .05, .09, (0, 0, 0), steel, bevel=.015)]
for x in (-1.15, 0, 1.15): P.append(cyl(.075, .07, (x, 0, 0), AY, steel, v=16))
rod = join(P, 'ROD')

# ---------------- carrozza di legno, terza classe ----------------
P = []
L, W, H = 4.8, 1.9, 2.1
P.append(box(L, W, H, (0, 0, 1.45), wood, bevel=.03))
for s in (-1, 1):
    # pannelli in rilievo, cornici dei finestrini e vetri
    for x in (-1.8, -.9, 0, .9, 1.8):
        P.append(box(.62, .03, .48, (x, s * (W / 2 + .015), 1.88), woodL, bevel=.01))
        P.append(box(.52, .02, .4, (x, s * (W / 2 + .03), 1.88), glass))
        P.append(box(.66, .04, .05, (x, s * (W / 2 + .03), 2.12), woodL))
        P.append(box(.7, .035, .62, (x, s * (W / 2 + .018), 1.05), woodL, bevel=.012))
    P.append(box(L, .05, .06, (0, s * (W / 2 + .02), 1.48), woodL))
    P.append(box(L, .05, .06, (0, s * (W / 2 + .02), 2.42), woodL))
    P.append(box(.045, .04, 1.05, (2.33, s * (W / 2 + .03), 1.32), brass))
    P.append(box(.5, .3, .05, (2.05, s * 1.06, .25), iron))                 # predellino
# testate, tetto curvo con lanterne, sottocassa, carrelli, respingenti, mantici
for e in (-1, 1): P.append(box(.06, W, H, (e * (L / 2 + .02), 0, 1.45), woodL, bevel=.01))
P.append(roof(1.06, L + .2, (0, 0, 2.5), .28, roofM))
for x in (-1.8, -.9, 0, .9, 1.8): P.append(cyl(.08, .14, (x, 0, 2.83), m=dk, r2=.06, v=12))
P.append(box(4.5, 1.4, .2, (0, 0, .32), iron))
for dx in (-1.6, 1.6):
    P.append(box(1.5, 1.66, .2, (dx, 0, .34), iron, bevel=.02))
    for s in (-1, 1):
        for i in range(4): P.append(box(.9 - i * .14, .06, .03, (dx, s * .83, .52 - i * .035), steel))   # balestre
for e in (-1, 1):
    for s in (-1, 1):
        P.append(cyl(.1, .24, (e * 2.52, s * .6, .62), AX, steel, v=14))
        P.append(cyl(.16, .05, (e * 2.66, s * .6, .62), AX, steel, v=22))
    P.append(box(.22, 1.2, 1.8, (e * 2.5, 0, 1.4), mat('bellows', srgb('#141216'), .9, 0), bevel=.03))
car = join(P, 'CARRIAGE')

# ruota del carrello (asse lungo Y)
P = [cyl(.3, .09, (0, 0, 0), AY, iron, v=28), tor(.29, .03, (0, 0, 0), AY, steel, 28, 6), cyl(.07, .14, (0, 0, 0), AY, steel, v=12)]
wheelS = join(P, 'WHEEL_SMALL')

# ---------------- alberi: tronco (materiale 'bark') + chioma a ciuffi (materiale 'leaf'); il gioco ricolora ----------------
import random
random.seed(7)
barkM = mat('bark', srgb('#4a3a2c'), 1, 0)
leafM = mat('leaf', srgb('#5a6a3e'), .9, 0)
def blob(r, loc, scale, sub=1, jit=.18):
    bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=r, location=loc)
    o = bpy.context.object
    for v in o.data.vertices:
        k = 1 + random.uniform(-jit, jit); v.co = v.co * k
    o.scale = scale; bpy.ops.object.transform_apply(scale=True)
    return fin(o, leafM, smooth=False)
def trunk(r, h, r2=None, z0=0, v=7, loc=(0, 0), rot=(0, 0, 0)):
    return cyl(r, h, (loc[0], loc[1], z0 + h / 2), rot, barkM, v=v, r2=r2 if r2 is not None else r * .6, cap=False)

# pioppo: colonna slanciata di ciuffi sovrapposti
P = [trunk(.24, 6.4, .08)]
for i in range(7):
    z = 2.2 + i * .62; w = .95 * math.sin(pi * (i + .6) / 7.6) + .25
    P.append(blob(w, (random.uniform(-.12, .12), random.uniform(-.12, .12), z), (1, 1, .9)))
pioppo = join(P, 'TREE_pioppo')
# quercia: tronco largo con rami e chioma a nuvola
P = [trunk(.42, 2.6, .28)]
for a in (0, 2.1, 4.2):
    P.append(trunk(.16, 1.6, .07, 1.9, 6, (math.cos(a) * .25, math.sin(a) * .25), (math.sin(a) * .7, -math.cos(a) * .7, 0)))
for i in range(7):
    a = i / 7 * 2 * pi; d = random.uniform(.7, 1.3)
    P.append(blob(random.uniform(.95, 1.35), (math.cos(a) * d, math.sin(a) * d, 3.0 + random.uniform(-.2, .7)), (1, 1, .8)))
P.append(blob(1.4, (0, 0, 3.9), (1, 1, .8)))
quercia = join(P, 'TREE_quercia')
# cipresso: fuso stretto e appuntito
P = [trunk(.2, 1.0, .16)]
for i in range(6):
    z = 1.2 + i * .78; w = .62 * (1 - i / 6.5) + .08
    P.append(blob(w, (0, 0, z), (1, 1, 1.5), jit=.12))
P.append(cyl(.18, .8, (0, 0, 6.0), m=leafM, r2=0, v=6))
cipresso = join(P, 'TREE_cipresso')
# spoglio: tronco e rami nudi che si biforcano (inverno)
P = [trunk(.22, 5.2, .07)]
for i in range(9):
    a = i * 2.4; z = 1.6 + i * .34; tilt = random.uniform(.5, .95); ln = 1.5 - i * .08
    dx, dy = math.cos(a), math.sin(a)
    P.append(cyl(.07, ln, (dx * math.sin(tilt) * ln / 2, dy * math.sin(tilt) * ln / 2, z + math.cos(tilt) * ln / 2), (-dy * tilt, dx * tilt, 0), barkM, v=5, r2=.015, cap=False))
    tx, ty, tz = dx * math.sin(tilt) * ln * .8, dy * math.sin(tilt) * ln * .8, z + math.cos(tilt) * ln * .8
    for s in (-1, 1):
        b = a + s * .7
        P.append(cyl(.025, .7, (tx + math.cos(b) * .2, ty + math.sin(b) * .2, tz + .25), (-math.sin(b) * .6, math.cos(b) * .6, 0), barkM, v=4, r2=.005, cap=False))
spoglio = join(P, 'TREE_spoglio')
for o in (pioppo, quercia, cipresso, spoglio):   # ombreggiatura piatta per le chiome, alberi più leggeri
    o.data.use_auto_smooth = False
    for p in o.data.polygons: p.use_smooth = o.data.materials[p.material_index].name == 'bark'

# tutti all'origine (le posizioni le decide il gioco)
bpy.context.scene.cursor.location = (0, 0, 0)
for o in (loco, wheelB, rod, car, wheelS, pioppo, quercia, cipresso, spoglio):
    bpy.ops.object.select_all(action='DESELECT'); o.select_set(True); bpy.context.view_layer.objects.active = o
    bpy.ops.object.origin_set(type='ORIGIN_CURSOR')
    print(o.name, len(o.data.polygons), 'facce', len(o.data.materials), 'materiali')
bpy.ops.export_scene.gltf(filepath=OUT, export_format='GLB', export_apply=True, export_yup=True, export_texcoords=False)
print('EXPORTED', OUT)
