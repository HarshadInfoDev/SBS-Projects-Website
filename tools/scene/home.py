"""The SBS demonstration home, modelled in code (Blender Python, Z up, metres).
Four rooms in a 2 x 2 plan: living (SW), kitchen (SE), bedroom (NE), study (NW), plus a planted courtyard.
Imported by render.py (stills) and bake.py (lightmaps + GLB for the website).
"""
import math
import random
import bmesh
import bpy
from mathutils import Matrix, Vector, noise

R = random.Random(11)
TAU = math.tau

# name: (tint, texture, metres per tile, roughness, metallic, normal strength)
MATERIALS = {
    'teak': ('#ffffff', 'teak', 1.1, 0.46, 0, 0.5),
    'teakDark': ('#a98a74', 'teak', 1.1, 0.5, 0, 0.5),
    'limestone': ('#ffffff', 'limestone', 2.4, 0.26, 0, 0.35),
    'paving': ('#d9cfbf', 'limestone', 2.4, 0.8, 0, 0.6),
    'marble': ('#ffffff', 'marble', 1.7, 0.14, 0, 0),
    'kota': ('#ffffff', 'kota', 1.3, 0.3, 0, 0),
    'plaster': ('#efe8dc', 'plaster', 2.2, 0.92, 0, 0.35),
    'ceiling': ('#f4efe7', None, 1, 0.95, 0, 0),
    'plasterGreen': ('#7d877c', 'plaster', 2.2, 0.86, 0, 0.6),
    'lacquer': ('#e7ddcd', None, 1, 0.42, 0, 0),
    'boucle': ('#e6dccb', 'boucle', 0.42, 0.98, 0, 1.0),
    'linen': ('#f1ebe1', 'linen', 0.3, 0.95, 0, 0.6),
    'linenRust': ('#83503b', 'linen', 0.3, 0.95, 0, 0.8),
    'linenGreen': ('#6d776a', 'linen', 0.3, 0.95, 0, 0.8),
    'linenSand': ('#c6b498', 'linen', 0.3, 0.95, 0, 0.8),
    'rug': ('#ffffff', 'rug', 1.3, 1.0, 0, 1.0),
    'leather': ('#7c4a33', 'leather', 0.45, 0.48, 0, 0.6),
    'leatherDark': ('#4a3226', 'leather', 0.45, 0.5, 0, 0.6),
    'brass': ('#d0a765', None, 1, 0.27, 1, 0),
    'bronze': ('#2c2723', None, 1, 0.42, 0.6, 0),
    'steel': ('#9b9a96', None, 1, 0.3, 1, 0),
    'blackGlass': ('#0f0f0f', None, 1, 0.08, 0, 0),
    'ceramic': ('#d9cdba', None, 1, 0.6, 0, 0),
    'ceramicDark': ('#35312d', None, 1, 0.55, 0, 0),
    'terracotta': ('#a9694a', None, 1, 0.85, 0, 0),
    'soil': ('#3a2d23', None, 1, 1.0, 0, 0),
    'leaf': ('#5b6b42', None, 1, 0.6, 0, 0),
    'leafDark': ('#3f5236', None, 1, 0.55, 0, 0),
    'bark': ('#6b5747', None, 1, 0.95, 0, 0),
    'paper': ('#f4efe5', None, 1, 0.95, 0, 0),
    'bookA': ('#c9b89c', None, 1, 0.9, 0, 0),
    'bookB': ('#7a3f2a', None, 1, 0.9, 0, 0),
    'bookC': ('#56645a', None, 1, 0.9, 0, 0),
    'bookD': ('#2e2b28', None, 1, 0.9, 0, 0),
    'sheer': ('#f6f1e8', 'linen', 0.3, 0.95, 0, 0),
    'glass': ('#e9efec', None, 1, 0.03, 0, 0),
    'glow': ('#ffdba6', None, 1, 1.0, 0, 0),
    'cove': ('#ffe6c4', None, 1, 1.0, 0, 0),
}

CHAMFER = True  # small edge chamfers for stills; bake.py turns them off (they waste lightmap space)
PARTS = {}  # (mode, atlas, room) -> [objects]


def srgb(h):
    h = h.lstrip('#')
    c = [int(h[i:i + 2], 16) / 255 for i in (0, 2, 4)]
    return [x / 12.92 if x <= 0.04045 else ((x + 0.055) / 1.055) ** 2.4 for x in c]


def make_materials(tex_dir):
    for name, (tint, tex, _tile, rough, metal, bump) in MATERIALS.items():
        m = bpy.data.materials.new(name)
        m.use_nodes = True
        nt = m.node_tree
        b = nt.nodes['Principled BSDF']
        out = nt.nodes['Material Output']
        b.inputs['Roughness'].default_value = rough
        b.inputs['Metallic'].default_value = metal
        col = (*srgb(tint), 1)
        b.inputs['Base Color'].default_value = col
        if tex:
            uv = nt.nodes.new('ShaderNodeUVMap'); uv.uv_map = 'uv0'
            im = nt.nodes.new('ShaderNodeTexImage')
            im.image = bpy.data.images.load(f'{tex_dir}/{tex}.png', check_existing=True)
            mx = nt.nodes.new('ShaderNodeMix'); mx.data_type = 'RGBA'; mx.blend_type = 'MULTIPLY'
            mx.inputs['Factor'].default_value = 1
            ins = [i for i in mx.inputs if i.type == 'RGBA']
            ins[1].default_value = col
            nt.links.new(uv.outputs['UV'], im.inputs['Vector'])
            nt.links.new(im.outputs['Color'], ins[0])
            nt.links.new([o for o in mx.outputs if o.type == 'RGBA'][0], b.inputs['Base Color'])
            if bump:
                ni = nt.nodes.new('ShaderNodeTexImage')
                ni.image = bpy.data.images.load(f'{tex_dir}/{tex}_n.png', check_existing=True)
                ni.image.colorspace_settings.name = 'Non-Color'
                nm = nt.nodes.new('ShaderNodeNormalMap'); nm.uv_map = 'uv0'
                nm.inputs['Strength'].default_value = bump
                nt.links.new(uv.outputs['UV'], ni.inputs['Vector'])
                nt.links.new(ni.outputs['Color'], nm.inputs['Color'])
                nt.links.new(nm.outputs['Normal'], b.inputs['Normal'])
        if name in ('glow', 'cove'):
            e = nt.nodes.new('ShaderNodeEmission')
            e.inputs['Color'].default_value = col; e.inputs['Strength'].default_value = 9 if name == 'glow' else 6
            nt.links.new(e.outputs[0], out.inputs['Surface'])
        if name == 'glass':
            tr = nt.nodes.new('ShaderNodeBsdfTransparent'); gl = nt.nodes.new('ShaderNodeBsdfGlossy')
            gl.inputs['Roughness'].default_value = 0.02
            ms = nt.nodes.new('ShaderNodeMixShader'); ms.inputs[0].default_value = 0.06
            nt.links.new(tr.outputs[0], ms.inputs[1]); nt.links.new(gl.outputs[0], ms.inputs[2])
            nt.links.new(ms.outputs[0], out.inputs['Surface'])
        if name == 'sheer':
            tl = nt.nodes.new('ShaderNodeBsdfTranslucent'); tl.inputs[0].default_value = col
            tr = nt.nodes.new('ShaderNodeBsdfTransparent')
            m1 = nt.nodes.new('ShaderNodeMixShader'); m1.inputs[0].default_value = 0.55
            m2 = nt.nodes.new('ShaderNodeMixShader'); m2.inputs[0].default_value = 0.22
            nt.links.new(b.outputs[0], m1.inputs[1]); nt.links.new(tl.outputs[0], m1.inputs[2])
            nt.links.new(m1.outputs[0], m2.inputs[1]); nt.links.new(tr.outputs[0], m2.inputs[2])
            nt.links.new(m2.outputs[0], out.inputs['Surface'])


# ---------- mesh helpers ----------
def commit(bm, mat, room, mode='L', atlas=None, dens=1.0, smooth=False, at=None, grain=None):
    """Adds UVs in metres, moves the part into place and files it under its bake group."""
    bm.normal_update()
    tile = MATERIALS[mat][2]
    uv = bm.loops.layers.uv.new('uv0')
    vs = [v.co for v in bm.verts]
    dims = [max(v[i] for v in vs) - min(v[i] for v in vs) for i in range(3)]
    g = {'x': 0, 'y': 1, 'z': 2}[grain] if grain else (dims.index(max(dims)) if MATERIALS[mat][1] == 'teak' else 0)
    if at is not None and MATERIALS[mat][1] in ('teak', 'marble', 'linen', 'boucle', 'leather'):
        off = (R.random(), R.random())
    else:
        off = (R.random(), R.random()) if MATERIALS[mat][1] == 'teak' else (0, 0)
    for f in bm.faces:
        n = f.normal
        ax = max(range(3), key=lambda i: abs(n[i]))
        rest = [i for i in range(3) if i != ax]
        if g in rest:
            a = g; b = [i for i in rest if i != g][0]
        else:
            a, b = rest
        for lp in f.loops:
            c = lp.vert.co
            lp[uv].uv = (c[a] / tile + off[0], c[b] / tile + off[1])
        f.smooth = smooth
    lo = [math.floor(min(lp[uv].uv[i] for f in bm.faces for lp in f.loops)) for i in (0, 1)]
    for f in bm.faces:
        for lp in f.loops:
            lp[uv].uv = (lp[uv].uv[0] - lo[0], lp[uv].uv[1] - lo[1])
    if at is not None:
        bm.transform(at)
    me = bpy.data.meshes.new(mat)
    bm.to_mesh(me); bm.free()
    me.materials.append(bpy.data.materials[mat])
    d = me.attributes.new('dens', 'FLOAT', 'FACE')
    d.data.foreach_set('value', [dens] * len(me.polygons))
    if smooth:
        me.set_sharp_from_angle(angle=math.radians(50))
    ob = bpy.data.objects.new(mat, me)
    bpy.context.scene.collection.objects.link(ob)
    atlas = 'v' if mode == 'V' else (atlas or ('furnA' if room in ('living', 'kitchen') else 'furnB' if room in ('bedroom', 'study') else 'ext'))
    PARTS.setdefault((mode, atlas, room), []).append(ob)
    return ob


def T(x=0, y=0, z=0, rz=0, rx=0, ry=0, s=1):
    return Matrix.Translation((x, y, z)) @ Matrix.Rotation(math.radians(rz), 4, 'Z') @ Matrix.Rotation(math.radians(ry), 4, 'Y') @ Matrix.Rotation(math.radians(rx), 4, 'X') @ Matrix.Scale(s, 4)


def box(a, b, mat, room, bevel=0.003, div=None, **k):
    """Axis-aligned box from corner a to corner b with a small chamfer. div = max segment length (for vertex light)."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=1)
    s = [b[i] - a[i] for i in range(3)]
    for v in bm.verts:
        v.co = Vector([a[i] + (v.co[i] + 0.5) * s[i] for i in range(3)])
    if div:
        for ax in range(3):
            n = int(s[ax] / div)
            for j in range(1, n + 1):
                p = [0, 0, 0]; p[ax] = a[ax] + s[ax] * j / (n + 1)
                nn = [0, 0, 0]; nn[ax] = 1
                bmesh.ops.bisect_plane(bm, geom=bm.verts[:] + bm.edges[:] + bm.faces[:], plane_co=p, plane_no=nn)
    elif CHAMFER and bevel and min(s) > bevel * 3:
        bmesh.ops.bevel(bm, geom=bm.edges[:], offset=bevel, segments=1, affect='EDGES')
    return commit(bm, mat, room, **k)


def soft(sx, sy, sz, mat, room, at, r=0.07, puff=0.03, n=12, wrinkle=0.004, mode='V', **k):
    """Upholstered block: rounded box with a crowned top. Origin at the centre of its base."""
    bm = bmesh.new()
    bmesh.ops.create_cube(bm, size=2)
    bmesh.ops.subdivide_edges(bm, edges=bm.edges[:], cuts=n, use_grid_fill=True)
    h = Vector((sx / 2, sy / 2, sz / 2))
    r = min(r, min(h) * 0.98)
    seed = R.random() * 50
    for v in bm.verts:
        c = v.co.copy()
        # denser rows near the edges keep the rounding smooth
        q = Vector([math.copysign(abs(c[i]) ** 0.6, c[i]) * h[i] for i in range(3)])
        inner = Vector([max(-h[i] + r, min(h[i] - r, q[i])) for i in range(3)])
        d = q - inner
        p = inner + d.normalized() * r if d.length > 1e-6 else q
        ux, uy = p.x / h.x, p.y / h.y
        crown = max(0, 1 - ux ** 2) * max(0, 1 - uy ** 2)
        if p.z > 0:
            p.z += puff * crown
        if wrinkle:
            w = noise.noise(Vector((p.x * 5 + seed, p.y * 5, p.z * 5))) * wrinkle
            p += d.normalized() * w if d.length > 1e-6 else Vector((0, 0, w))
        p.z += h.z
        v.co = p
    return commit(bm, mat, room, smooth=True, at=at, mode=mode, **k)


def pillow(w, h, t, mat, room, at, n=14, mode='V', **k):
    bm = bmesh.new()
    seed = R.random() * 90
    grid = {}
    for side in (1, -1):
        for i in range(n + 1):
            for j in range(n + 1):
                u, v = i / n * 2 - 1, j / n * 2 - 1
                edge = i in (0, n) or j in (0, n)
                if side == -1 and edge:
                    grid[side, i, j] = grid[1, i, j]; continue
                th = t / 2 * ((1 - u ** 4) * (1 - v ** 4)) ** 0.55
                pin = 1 - 0.07 * (1 - abs(u * v)) * (abs(u) ** 3 + abs(v) ** 3) / 2
                wr = noise.noise(Vector((u * 2.2 + seed, v * 2.2, side))) * 0.012
                grid[side, i, j] = bm.verts.new((u * w / 2 * pin, v * h / 2 * pin, side * (th + wr * (0 if edge else 1))))
        for i in range(n):
            for j in range(n):
                q = [grid[side, i, j], grid[side, i + 1, j], grid[side, i + 1, j + 1], grid[side, i, j + 1]]
                bm.faces.new(q if side == 1 else q[::-1])
    return commit(bm, mat, room, smooth=True, at=at, mode=mode, **k)


def lathe(profile, mat, room, at, seg=28, mode='V', **k):
    bm = bmesh.new()
    rings = []
    for r_, z in profile:
        rings.append([bm.verts.new((r_ * math.cos(TAU * i / seg), r_ * math.sin(TAU * i / seg), z)) for i in range(seg)] if r_ > 1e-5 else [bm.verts.new((0, 0, z))])
    for a, b in zip(rings, rings[1:]):
        for i in range(seg):
            j = (i + 1) % seg
            if len(a) == 1 and len(b) == 1: continue
            if len(a) == 1: bm.faces.new((a[0], b[j], b[i]))
            elif len(b) == 1: bm.faces.new((a[i], a[j], b[0]))
            else: bm.faces.new((a[i], a[j], b[j], b[i]))
    if profile[0][1] > profile[2][1]:  # lamp shades are drawn from the top down: turn them the right way out
        bmesh.ops.reverse_faces(bm, faces=bm.faces[:])
    return commit(bm, mat, room, mode=mode, smooth=True, at=at, **k)


def cyl(r, h, mat, room, at, seg=20, mode='V', rows=1, **k):
    return lathe([(0, 0), (r, 0)] + [(r, h * i / rows) for i in range(1, rows + 1)] + [(0, h)], mat, room, at, seg=seg, mode=mode, **k)


def tube(pts, r, mat, room, seg=8, mode='V', at=None, taper=1.0, **k):
    bm = bmesh.new()
    raw = [Vector(p) for p in pts]
    pts = [raw[0]]
    for a, b in zip(raw, raw[1:]):  # enough rings for the light to follow the length of a leg or rail
        n = max(1, math.ceil((b - a).length / 0.12))
        pts += [a.lerp(b, i / n) for i in range(1, n + 1)]
    if (pts[1] - pts[0]).length > 0.03: pts.insert(1, pts[0].lerp(pts[1], 0.012 / (pts[1] - pts[0]).length))
    if (pts[-1] - pts[-2]).length > 0.03: pts.insert(-1, pts[-1].lerp(pts[-2], 0.012 / (pts[-1] - pts[-2]).length))
    prev = None
    for i, p in enumerate(pts):
        d = (pts[min(i + 1, len(pts) - 1)] - pts[max(i - 1, 0)]).normalized()
        a = d.orthogonal().normalized() if prev is None else (prev - d * prev.dot(d)).normalized()
        prev = a
        b = d.cross(a)
        rr = r * (1 + (taper - 1) * i / (len(pts) - 1))
        ring = [bm.verts.new(p + (a * math.cos(TAU * j / seg) + b * math.sin(TAU * j / seg)) * rr) for j in range(seg)]
        if i:
            for j in range(seg):
                bm.faces.new((last[j], last[(j + 1) % seg], ring[(j + 1) % seg], ring[j]))
        else:
            bm.faces.new(ring[::-1])
        last = ring
    bm.faces.new(last)
    return commit(bm, mat, room, mode=mode, smooth=True, at=at, **k)


def quad(p, mat, room, **k):
    bm = bmesh.new()
    bm.faces.new([bm.verts.new(v) for v in p])
    return commit(bm, mat, room, **k)


# ---------- architecture ----------
H = 3.0
WALLS = [
    # axis, along0, along1, near, far, openings (along0, along1, z0, z1)
    ('x', -0.2, 12.8, -0.2, 0.0, [(0.5, 4.2, 0, 2.6), (4.5, 6.7, 0, 2.6), (8.2, 11.6, 0, 2.6)]),
    ('x', -0.2, 12.8, 11.0, 11.2, []),
    ('y', 0.0, 11.0, -0.2, 0.0, [(6.5, 9.2, 0.45, 2.6)]),
    ('y', 0.0, 11.0, 12.6, 12.8, [(0.7, 2.1, 1.05, 2.4), (6.9, 10.1, 0, 2.6)]),
    ('y', 0.0, 11.0, 7.0, 7.2, [(1.1, 3.9, 0, 2.6), (6.2, 7.3, 0, 2.4)]),
    ('x', 0.0, 12.6, 5.6, 5.8, [(7.7, 8.8, 0, 2.4)]),
]
ROOMS = {'living': (0, 0, 7, 5.6), 'kitchen': (7.2, 0, 12.6, 5.6), 'bedroom': (7.2, 5.8, 12.6, 11), 'study': (0, 5.8, 7, 11)}


def wall(axis, a0, a1, n, f, ops):
    """One wall as clean quads: two faces with openings cut out, plus reveals. Study faces get green plaster."""
    crossings = [5.6, 5.8] if axis == 'y' else [7.0, 7.2]
    As = sorted({a0, a1, *crossings, *[o[0] for o in ops], *[o[1] for o in ops]})
    Zs = sorted({0, 2.84, H + 0.1, *[o[2] for o in ops], *[o[3] for o in ops]})
    inside = lambda a, z: any(o[0] < a < o[1] and o[2] < z < o[3] for o in ops)
    groups = {}

    def face(pts, c, normal, mat, dens):
        v = [Vector((p[0], p[1], p[2]) if axis == 'x' else (p[1], p[0], p[2])) for p in pts]
        nv = Vector(normal if isinstance(normal, tuple) else (0, normal, 0))
        if axis == 'y':
            nv = Vector((nv.y, nv.x, nv.z))
        if (v[1] - v[0]).cross(v[2] - v[0]).dot(nv) < 0:
            v = v[::-1]
        groups.setdefault((mat, dens), []).append(v)

    for a, b in zip(As, As[1:]):
        for z, w in zip(Zs, Zs[1:]):
            ca, cz = (a + b) / 2, (z + w) / 2
            if inside(ca, cz):
                continue
            for pos, nrm in ((n, -1), (f, 1)):
                x, y = (ca, pos + nrm * 0.1) if axis == 'x' else (pos + nrm * 0.1, ca)
                room = next((r for r, (x0, y0, x1, y1) in ROOMS.items() if x0 < x < x1 and y0 < y < y1), None)
                if room and cz > 2.84:
                    continue  # hidden above the dropped ceiling
                green = room == 'study' and (axis == 'y' or pos == 11.0)
                face([(a, pos, z), (b, pos, z), (b, pos, w), (a, pos, w)], 0, nrm, 'plasterGreen' if green else 'plaster', 1.0 if room else 0.45)
    for o in ops:
        for a, s in ((o[0], 1), (o[1], -1)):
            face([(a, n, o[2]), (a, f, o[2]), (a, f, o[3]), (a, n, o[3])], 0, (s, 0, 0), 'plaster', 1)
        face([(o[0], n, o[3]), (o[1], n, o[3]), (o[1], f, o[3]), (o[0], f, o[3])], 0, (0, 0, -1), 'plaster', 1)
        if o[2] > 0:
            face([(o[0], n, o[2]), (o[1], n, o[2]), (o[1], f, o[2]), (o[0], f, o[2])], 0, (0, 0, 1), 'plaster', 1)
    for (mat, dens), faces in groups.items():
        bm = bmesh.new()
        for v in faces:
            bm.faces.new([bm.verts.new(p) for p in v])
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
        commit(bm, mat, 'living', atlas='walls', dens=dens)


def shell():
    for w in WALLS:
        wall(*w)
    for r, (x0, y0, x1, y1) in ROOMS.items():
        # floors reach under the walls so doorways are continuous
        e = 0.1
        a, b, c, d = max(x0 - e, -0.2), max(y0 - e, -0.2), x1 + e + (0.1 if x1 > 12 else 0), y1 + e + (0.1 if y1 > 10 else 0)
        quad([(a, b, 0), (c, b, 0), (c, d, 0), (a, d, 0)], 'limestone', r, atlas='floor')
        # dropped ceiling border with a lit recess
        i, zb = 0.62, 2.84
        X = [x0, x0 + i, x1 - i, x1]; Y_ = [y0, y0 + i, y1 - i, y1]
        bm = bmesh.new()
        V = lambda x, y, z: bm.verts.new((x, y, z))
        P = 0.14  # hidden pocket behind the ceiling edge that carries the light strip
        for ix in range(3):
            for iy in range(3):
                if ix == 1 and iy == 1: continue
                bm.faces.new([V(X[ix], Y_[iy], zb), V(X[ix], Y_[iy + 1], zb), V(X[ix + 1], Y_[iy + 1], zb), V(X[ix + 1], Y_[iy], zb)])
        c0, c1, c2, c3 = (X[1] - P, Y_[1] - P), (X[2] + P, Y_[1] - P), (X[2] + P, Y_[2] + P), (X[1] - P, Y_[2] + P)
        bm.faces.new([V(*c, H) for c in (c0, c3, c2, c1)])
        i0, i1, i2, i3 = (X[1], Y_[1]), (X[2], Y_[1]), (X[2], Y_[2]), (X[1], Y_[2])
        for p, q in ((c0, c1), (c1, c2), (c2, c3), (c3, c0)):
            bm.faces.new([V(*q, zb + 0.02), V(*p, zb + 0.02), V(*p, H), V(*q, H)])
        for p, q in ((i0, i1), (i1, i2), (i2, i3), (i3, i0)):
            bm.faces.new([V(*p, zb), V(*q, zb), V(*q, zb + 0.02), V(*p, zb + 0.02)])
        bmesh.ops.remove_doubles(bm, verts=bm.verts[:], dist=1e-4)
        commit(bm, 'ceiling', r, atlas='walls', dens=0.55)
        g = 0.11
        for a, b in (((X[1] - g, Y_[1] - g), (X[2] + g, Y_[1] - g + 0.02)), ((X[1] - g, Y_[2] + g - 0.02), (X[2] + g, Y_[2] + g)), ((X[1] - g, Y_[1]), (X[1] - g + 0.02, Y_[2])), ((X[2] + g - 0.02, Y_[1]), (X[2] + g, Y_[2]))):
            box((*a, zb + 0.05), (*b, zb + 0.075), 'cove', r, bevel=0, mode='V')
    # teak linings to the internal openings
    t = 0.035
    for x0, y0, x1, y1, h in ((6.98, 1.1, 7.22, 3.9, 2.6), (6.98, 6.2, 7.22, 7.3, 2.4)):
        box((x0, y0, 0), (x1, y0 + t, h), 'teak', 'living'); box((x0, y1 - t, 0), (x1, y1, h), 'teak', 'living')
        box((x0, y0 + t, h - t), (x1, y1 - t, h), 'teak', 'living')
    box((7.7, 5.58, 0), (7.7 + t, 5.82, 2.4), 'teak', 'kitchen'); box((8.8 - t, 5.58, 0), (8.8, 5.82, 2.4), 'teak', 'kitchen')
    box((7.7 + t, 5.58, 2.4 - t), (8.8 - t, 5.82, 2.4), 'teak', 'kitchen')


def glazing(axis, a0, a1, z0, z1, pos, panes, room):
    """Slim bronze frames with glass."""
    f, d = 0.045, 0.06
    P = (lambda a, p, z: (a, p, z)) if axis == 'x' else (lambda a, p, z: (p, a, z))
    def bar(a, b, z, w):
        c, e = P(a, pos - d / 2, z), P(b, pos + d / 2, w)
        box(tuple(min(c[i], e[i]) for i in range(3)), tuple(max(c[i], e[i]) for i in range(3)), 'bronze', room, bevel=0, mode='V', div=0.5)
    bar(a0, a1, z0, z0 + f); bar(a0, a1, z1 - f, z1)
    for i in range(panes + 1):
        a = a0 + (a1 - a0) * i / panes
        a = min(max(a, a0 + f / 2), a1 - f / 2)
        bar(a - f / 2, a + f / 2, z0 + f, z1 - f)
    v = [P(a0, pos, z0), P(a1, pos, z0), P(a1, pos, z1), P(a0, pos, z1)]
    quad(v, 'glass', room, mode='V')


def jaali(x0, x1, z0, z1, y, t, room):
    """Star-and-diamond teak screen: regular octagon cells with 8-point star holes; diamonds open between them."""
    cell = 0.183
    nx, nz = round((x1 - x0 - 0.1) / cell), round((z1 - z0 - 0.1) / cell)
    h = min((x1 - x0 - 0.1) / nx, (z1 - z0 - 0.1) / nz) / 2
    W, D = nx * h, nz * h
    cx, cz = (x0 + x1) / 2, (z0 + z1) / 2
    bm = bmesh.new()
    def ring(r_, y_, ox, oz):
        return [bm.verts.new((ox + r_[k] * math.cos(TAU * k / 16), y_, oz + r_[k] * math.sin(TAU * k / 16))) for k in range(16)]
    octa = [h if k % 2 == 0 and (k // 2) % 2 == 0 else (h * math.sqrt(2) * 0.707 / 0.7654 * 0.7654 * 1.0 if k % 2 == 0 else h / math.cos(TAU / 16)) for k in range(16)]
    star = [h * 0.60 if k % 2 == 0 else h * 0.87 for k in range(16)]
    for i in range(nx):
        for j in range(nz):
            ox, oz = cx - W + (2 * i + 1) * h, cz - D + (2 * j + 1) * h
            of, ob_, sf, sb = ring(octa, y, ox, oz), ring(octa, y + t, ox, oz), ring(star, y, ox, oz), ring(star, y + t, ox, oz)
            for k in range(16):
                m = (k + 1) % 16
                bm.faces.new((of[k], of[m], sf[m], sf[k]))
                bm.faces.new((sb[k], sb[m], ob_[m], ob_[k]))
                bm.faces.new((sf[k], sf[m], sb[m], sb[k]))
                if k % 4 in (1, 2):  # diagonal edges face the diamond openings
                    bm.faces.new((of[m], of[k], ob_[k], ob_[m]))
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    commit(bm, 'teak', room, mode='V', grain='z')
    for a, b in (((x0, z0), (cx - W, z1)), ((cx + W, z0), (x1, z1)), ((cx - W, z0), (cx + W, cz - D)), ((cx - W, cz + D), (cx + W, z1))):
        box((a[0], y - 0.01, a[1]), (b[0], y + t + 0.01, b[1]), 'teak', room, bevel=0, mode='V', div=0.4)


def curtain(axis, a0, a1, pos, room, z1=2.84, pleat=0.115, amp=0.05, mat='sheer'):
    bm = bmesh.new()
    n = int(abs(a1 - a0) / pleat * 8)
    rows = 9
    seed = R.random() * 9
    g = []
    for j in range(rows + 1):
        z = 0.012 + (z1 - 0.012) * j / rows
        row = []
        for i in range(n + 1):
            u = i / n
            a = a0 + (a1 - a0) * u
            ph = TAU * (a - a0) / pleat
            k = amp * (0.75 + 0.35 * noise.noise(Vector((a * 3 + seed, z * 0.5, 0))))
            off = math.sin(ph) * k + noise.noise(Vector((a * 1.5, z * 0.8, seed))) * 0.02
            a += math.cos(ph * 2) * 0.008
            row.append(bm.verts.new((a, pos + off, z) if axis == 'x' else (pos + off, a, z)))
        g.append(row)
    for j in range(rows):
        for i in range(n):
            bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
    commit(bm, mat, room, mode='V', smooth=True)


# ---------- objects ----------
def tree(x, y, z, room, height=1.7, spread=0.6, leaves=700, leaf=(0.062, 0.02), trunk=0.022, mat='leaf', seed=3, first=0.45):
    r = random.Random(seed)
    tips = []
    def grow(p, d, length, rad, depth):
        pts = [p]
        for _ in range(5):
            d = (d + Vector((r.uniform(-1, 1), r.uniform(-1, 1), r.uniform(-0.3, 0.6))) * 0.17).normalized()
            p = p + d * length / 5
            pts.append(p)
            if depth >= 1: tips.append((p, d))
        tube(pts, rad, 'bark', room, seg=6 if depth else 8, taper=0.62)
        if depth < 3:
            for _ in range(3 if depth else 5):
                q = pts[r.randint(2, 5)] if depth else pts[r.randint(3, 5)]
                a = r.uniform(0, TAU)
                nd = (d * 0.6 + Vector((math.cos(a), math.sin(a), r.uniform(0.1, 0.7))) * 0.9).normalized()
                grow(q, nd, length * r.uniform(0.5, 0.72) * (spread / 0.6 if depth == 0 else 1), rad * 0.55, depth + 1)
    grow(Vector((x, y, z)), Vector((0.04, 0.02, 1)), height * first, trunk, 0)
    bm = bmesh.new()
    for _ in range(leaves):
        p, d = r.choice(tips)
        p = p + Vector((r.gauss(0, 0.035), r.gauss(0, 0.035), r.gauss(0, 0.035))) * height / 1.7
        a = r.uniform(0, TAU)
        d = (d * 0.5 + Vector((math.cos(a), math.sin(a), r.uniform(-0.4, 0.6)))).normalized()
        s = d.cross(Vector((r.uniform(-0.4, 0.4), r.uniform(-0.4, 0.4), 1))).normalized()
        up = s.cross(d)
        L, W = leaf[0] * r.uniform(0.7, 1.25), leaf[1] * r.uniform(0.8, 1.2)
        a_, b_, c_, e_ = p, p + d * L * 0.45 + s * W / 2 + up * W * 0.15, p + d * L - up * L * 0.08, p + d * L * 0.45 - s * W / 2 + up * W * 0.15
        va, vb, vc, ve = [bm.verts.new(q) for q in (a_, b_, c_, e_)]
        bm.faces.new((va, vb, vc)); bm.faces.new((va, vc, ve))
    commit(bm, mat, room, mode='V')


def blades(x, y, z, room, n=34, h=0.7, w=0.05, mat='leafDark', seed=1, lean=0.55):
    r = random.Random(seed)
    bm = bmesh.new()
    for i in range(n):
        a = r.uniform(0, TAU); L = h * r.uniform(0.6, 1.1); ln = lean * r.uniform(0.5, 1.3)
        d = Vector((math.cos(a), math.sin(a), 0)); s = Vector((-d.y, d.x, 0))
        prev = None
        for k in range(6):
            t = k / 5
            p = Vector((x, y, z)) + d * (0.03 + ln * L * t ** 1.6) + Vector((0, 0, L * (t - 0.32 * t ** 3 * ln * 1.6)))
            ww = w * (1 - t) ** 0.6 * (0.6 + 0.8 * min(1, t * 3)) / 2
            cur = (bm.verts.new(p - s * ww), bm.verts.new(p + s * ww))
            if prev: bm.faces.new((prev[0], prev[1], cur[1], cur[0]))
            prev = cur
    commit(bm, mat, room, mode='V', smooth=True)


def pot(x, y, r_, h, mat, room, z=0):
    lathe([(0, 0), (r_ * 0.72, 0), (r_ * 0.95, h * 0.45), (r_, h * 0.85), (r_ * 0.97, h), (r_ * 0.86, h), (r_ * 0.84, h * 0.88)], mat, room, T(x, y, z), seg=32)
    cyl(r_ * 0.85, 0.01, 'soil', room, T(x, y, z + h * 0.88), seg=24)


def books(x, y, z, length, room, axis='x', depth=0.2, hmax=0.27, stack=False, seed=0):
    r = random.Random(seed)
    mats = ['bookA', 'bookA', 'paper', 'bookB', 'bookC', 'bookD', 'paper']
    if stack:
        for i in range(3 + r.randint(0, 2)):
            t = r.uniform(0.018, 0.034); w, d = length * r.uniform(0.8, 1), depth * r.uniform(0.85, 1)
            box((-w / 2, -d / 2, 0), (w / 2, d / 2, t), r.choice(mats), room, bevel=0, mode='V', div=0.12, at=T(x, y, z, rz=r.uniform(-9, 9)))
            z += t
        return
    p = 0
    while p < length:
        t = r.uniform(0.016, 0.042); h = hmax * r.uniform(0.72, 1); d = depth * r.uniform(0.75, 1)
        if axis == 'x': box((x + p, y - d, z), (x + p + t - 0.001, y, z + h), r.choice(mats), room, bevel=0, mode='V', div=0.14)
        else: box((x, y + p, z), (x + d, y + p + t - 0.001, z + h), r.choice(mats), room, bevel=0, mode='V', div=0.14)
        p += t


def vase(x, y, z, s, room, mat='ceramic', kind=0):
    prof = [
        [(0, 0), (0.055, 0), (0.095, 0.09), (0.085, 0.17), (0.035, 0.23), (0.032, 0.27), (0.042, 0.285), (0.03, 0.28)],
        [(0, 0), (0.05, 0), (0.12, 0.035), (0.155, 0.085), (0.148, 0.085), (0.11, 0.04), (0, 0.022)],
        [(0, 0), (0.06, 0), (0.065, 0.2), (0.06, 0.21), (0.052, 0.2), (0.05, 0.1)],
    ][kind]
    lathe([(r_ * s, h * s) for r_, h in prof], mat, room, T(x, y, z), seg=28)


def living():
    r = 'living'
    glazing('x', 0.5, 4.2, 0, 2.6, -0.12, 3, r)
    jaali(4.5, 6.7, 0, 2.6, -0.14, 0.045, r)
    curtain('x', 0.06, 0.62, 0.17, r); curtain('x', 3.86, 4.42, 0.17, r)
    box((0.0, 0.12, 2.8), (6.98, 0.22, 2.835), 'bronze', r, bevel=0, mode='V', div=0.6)
    # rug
    bm = bmesh.new()
    bmesh.ops.create_grid(bm, x_segments=2, y_segments=2, size=0.5)
    for v in bm.verts: v.co = Vector((v.co.x * 3.9, v.co.y * 2.75, 0))
    e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    for g in e['geom']:
        if isinstance(g, bmesh.types.BMVert): g.co.z += 0.014
    commit(bm, 'rug', r, dens=1.3, at=T(3.35, 2.95, 0.001))
    # sofa along the north wall, facing the garden
    S = T(3.3, 4.55, 0)
    box((-1.42, -0.42, 0.05), (1.42, 0.44, 0.13), 'teakDark', r, at=S)
    soft(2.9, 1.0, 0.2, 'boucle', r, S @ T(0, 0, 0.12), r=0.05, puff=0, n=16)
    for i in (-1, 0, 1):
        soft(0.845, 0.8, 0.17, 'boucle', r, S @ T(i * 0.85, -0.1, 0.29), r=0.065, puff=0.035)
        soft(0.83, 0.44, 0.2, 'boucle', r, S @ T(i * 0.85, 0.33, 0.45, rx=76) @ T(0, 0, -0.1), r=0.085, puff=0.045)
    soft(3.0, 0.2, 0.62, 'boucle', r, S @ T(0, 0.45, 0.12), r=0.08, puff=0.0, n=16)
    for s in (-1, 1):
        soft(0.2, 1.02, 0.46, 'boucle', r, S @ T(s * 1.4, 0, 0.12), r=0.085, puff=0.012, n=10)
    for x, m, sz, rz, ry in ((-1.12, 'linenRust', 0.5, 14, 3), (-0.78, 'linenSand', 0.44, -8, -4), (1.1, 'linenGreen', 0.5, -12, 2), (0.74, 'linen', 0.42, 6, 5)):
        pillow(sz, sz, 0.17, m, r, S @ T(x, 0.08 if sz > 0.45 else -0.03, 0.47 + sz * 0.42, rz=rz, rx=70, ry=ry))
    # throw folded over the arm side
    # tables
    box((-0.72, -0.4, 0.27), (0.72, 0.4, 0.315), 'marble', r, bevel=0.005, at=T(3.2, 2.95), dens=1.4)
    box((-0.62, -0.31, 0.014), (-0.5, 0.31, 0.27), 'teak', r, at=T(3.2, 2.95)); box((0.5, -0.31, 0.014), (0.62, 0.31, 0.27), 'teak', r, at=T(3.2, 2.95))
    box((-0.5, -0.04, 0.05), (0.5, 0.04, 0.2), 'teak', r, at=T(3.2, 2.95))
    books(2.95, 3.0, 0.315, 0.32, r, depth=0.24, stack=True, seed=4)
    vase(2.95, 3.0, 0.415, 0.55, r, 'ceramicDark', 1)
    vase(3.6, 2.85, 0.315, 1.0, r, 'ceramic', 1)
    lathe([(0, 0), (0.2, 0), (0.21, 0.02), (0.05, 0.05), (0.035, 0.4), (0.05, 0.43), (0.235, 0.44), (0.24, 0.46), (0, 0.46)], 'kota', r, T(5.12, 3.95), seg=36)
    vase(5.1, 3.95, 0.46, 0.85, r, 'ceramic', 0)
    # pair of leather lounge chairs with teak frames, backs to the garden
    for x, rz in ((2.35, 187), (3.85, 172)):
        C = T(x, 1.35, 0, rz=rz)
        for s in (-1, 1):
            tube([(s * 0.36, -0.34, 0.0), (s * 0.36, -0.33, 0.52), (s * 0.36, -0.3, 0.56), (s * 0.36, 0.34, 0.5), (s * 0.36, 0.38, 0.46), (s * 0.36, 0.42, 0.0)], 0.019, 'teak', r, at=C)
        tube([(-0.36, -0.3, 0.25), (0.36, -0.3, 0.25)], 0.016, 'teak', r, at=C); tube([(-0.36, 0.38, 0.22), (0.36, 0.38, 0.22)], 0.016, 'teak', r, at=C)
        soft(0.66, 0.7, 0.13, 'leather', r, C @ T(0, -0.03, 0.27, rx=-7), r=0.05, puff=0.03)
        soft(0.66, 0.62, 0.12, 'leather', r, C @ T(0, 0.33, 0.36, rx=-72 + 180) @ T(0, 0.3, -0.06), r=0.05, puff=0.03)
    # brass floor lamp
    cyl(0.15, 0.025, 'brass', r, T(0.72, 4.8), seg=32)
    tube([(0.72, 4.8, 0.02), (0.72, 4.8, 1.45), (0.74, 4.78, 1.58), (0.82, 4.71, 1.66), (0.99, 4.55, 1.68)], 0.0095, 'brass', r)
    lathe([(0.02, 0.1), (0.05, 0.095), (0.12, 0.05), (0.155, 0), (0.148, 0), (0.11, 0.045), (0.02, 0.085)], 'brass', r, T(1.03, 4.51, 1.58), seg=32)
    lathe([(0, 0.0), (0.035, 0.015), (0.04, 0.045), (0, 0.075)], 'glow', r, T(1.03, 4.51, 1.6), seg=16)
    # slatted teak wall beside the opening
    box((6.955, 3.94, 0.0), (6.995, 5.6, 2.84), 'teakDark', r)
    y = 3.955
    while y < 5.58:
        box((6.92, y, 0.0), (6.958, y + 0.028, 2.84), 'teak', r, bevel=0, mode='V', div=0.35, grain='z')
        y += 0.052
    pot(6.35, 4.85, 0.24, 0.42, 'ceramicDark', r)
    tree(6.35, 4.85, 0.36, r, height=2.1, spread=0.62, leaves=1500, leaf=(0.075, 0.021), mat='leaf', seed=5, first=0.42)


def kitchen():
    r = 'kitchen'
    glazing('x', 8.2, 11.6, 0, 2.6, -0.12, 3, r)
    glazing('y', 0.7, 2.1, 1.05, 2.4, 12.72, 2, r)
    # east counter
    y0, y1 = 0.35, 5.0
    box((12.05, y0, 0.0), (12.58, y1, 0.1), 'bronze', r, bevel=0)
    n = 7
    for i in range(n):
        a = y0 + (y1 - y0) * i / n
        b = y0 + (y1 - y0) * (i + 1) / n
        box((11.98, a + 0.002, 0.1), (12.0, b - 0.002, 0.83), 'teak', r, bevel=0.0015, grain='z')
    box((12.0, y0, 0.1), (12.58, y1, 0.855), 'teakDark', r, bevel=0, dens=0.4)
    box((11.95, y0 - 0.02, 0.86), (12.6, y1, 0.9), 'marble', r, dens=1.2)
    quad([(12.592, 2.15, 0.9), (12.592, y1, 0.9), (12.592, y1, 1.62), (12.592, 2.15, 1.62)][::-1], 'kota', r, dens=1.2)
    quad([(12.592, 0.0, 0.9), (12.592, 2.15, 0.9), (12.592, 2.15, 1.05), (12.592, 0.0, 1.05)][::-1], 'kota', r)
    box((12.32, 2.4, 1.62), (12.6, 4.95, 1.66), 'teak', r)
    # plaster hood
    bm = bmesh.new(); bmesh.ops.create_cube(bm, size=1)
    for v in bm.verts:
        up = v.co.z > 0
        v.co = Vector((12.6 - (0.0 if v.co.x > 0 else (0.3 if up else 0.52)), 3.65 + v.co.y * (0.62 if up else 1.0), 2.84 if up else 1.86))
    commit(bm, 'plaster', r)
    box((12.07, 3.14, 1.8), (12.6, 4.16, 1.87), 'plaster', r)
    box((12.1, 3.28, 0.9), (12.5, 4.02, 0.912), 'blackGlass', r)
    for i, (y, kd, s, m) in enumerate(((2.6, 0, 0.75, 'ceramic'), (2.85, 2, 0.8, 'ceramicDark'), (4.45, 1, 0.8, 'ceramic'), (4.75, 0, 0.6, 'terracotta'))):
        vase(12.46, y, 1.66, s, r, m, kd)
    box((12.5, 2.35, 0.9), (12.53, 2.72, 1.32), 'teak', r, mode='V', bevel=0, div=0.15)
    vase(12.35, 4.55, 0.9, 1.1, r, 'ceramic', 0)
    # tall lacquer cabinets on the north wall
    x0, x1, d = 9.0, 11.95, 0.62
    box((x0, 5.6 - d + 0.02, 0.08), (x1, 5.6, 2.6), 'lacquer', r, bevel=0, dens=0.5)
    box((x0, 5.6 - d + 0.06, 0.0), (x1, 5.6, 0.08), 'bronze', r, bevel=0, dens=0.4)
    n = 5
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        if i == 1:
            for za, zb, m in ((0.08, 0.72, 'lacquer'), (0.724, 1.32, 'blackGlass'), (1.324, 1.76, 'blackGlass'), (1.764, 2.6, 'lacquer')):
                box((a + 0.002, 5.6 - d, za), (b - 0.002, 5.6 - d + 0.02, zb), m, r, bevel=0.0015)
            for z in (1.26, 1.71):
                tube([(a + 0.06, 5.6 - d - 0.035, z), (b - 0.06, 5.6 - d - 0.035, z)], 0.007, 'brass', r)
        else:
            box((a + 0.002, 5.6 - d, 0.08), (b - 0.002, 5.6 - d + 0.02, 2.6), 'lacquer', r, bevel=0.0015)
            hx = b - 0.05 if i % 2 == 0 else a + 0.05
            tube([(hx, 5.6 - d - 0.03, 0.95), (hx, 5.6 - d - 0.03, 1.45)], 0.0075, 'brass', r)
    # island: waterfall marble with a fluted teak front facing the living room
    X0, X1, Y0, Y1 = 9.55, 10.5, 1.0, 3.95
    box((X0 - 0.28, Y0, 0.86), (X1, Y1, 0.92), 'marble', r, bevel=0.004, dens=1.7)
    box((X0 - 0.28, Y0, 0.0), (X1, Y0 + 0.05, 0.86), 'marble', r, bevel=0.004, dens=1.3)
    box((X0 - 0.28, Y1 - 0.05, 0.0), (X1, Y1, 0.86), 'marble', r, bevel=0.004, dens=1.3)
    box((X0 + 0.01, Y0 + 0.05, 0.0), (X1 - 0.02, Y1 - 0.05, 0.86), 'teakDark', r, bevel=0)
    bm = bmesh.new()
    nf = 82; w = (Y1 - Y0 - 0.1) / nf
    prev = None
    pts = []
    for i in range(nf):
        for k in range(5):
            a = math.pi * k / 5
            pts.append((X0 + 0.01 - math.sin(a) * w * 0.55, Y0 + 0.05 + w * (i + 0.5) - math.cos(a) * w * 0.5))
    pts.append((X0 + 0.01, Y1 - 0.05))
    for p in pts:
        cur = [bm.verts.new((p[0], p[1], z)) for z in (0.0, 0.2, 0.45, 0.7, 0.86)]
        if prev:
            for q in range(4): bm.faces.new((prev[q + 1], cur[q + 1], cur[q], prev[q])[::-1])
        prev = cur
    bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
    for f in bm.faces:
        pass
    ob = commit(bm, 'teak', r, mode='V', grain='z')
    if sum(p.normal.x for p in ob.data.polygons) > 0: ob.data.flip_normals()
    # stools
    for y in (1.62, 2.47, 3.32):
        S = T(8.98, y, 0, rz=90)
        for sx in (-1, 1):
            for sy in (-1, 1):
                tube([(sx * 0.2, sy * 0.19, 0), (sx * 0.16, sy * 0.155, 0.62)], 0.014, 'teak', r, at=S)
        for q in ((-1, -1, 1, -1), (-1, 1, 1, 1), (-1, -1, -1, 1), (1, -1, 1, 1)):
            tube([(q[0] * 0.187, q[1] * 0.178, 0.22), (q[2] * 0.187, q[3] * 0.178, 0.22)], 0.009, 'brass', r, at=S)
        soft(0.42, 0.4, 0.075, 'leather', r, S @ T(0, 0, 0.61), r=0.034, puff=0.018, n=7)
        tube([(-0.19, 0.17, 0.62), (-0.2, 0.2, 0.86)], 0.011, 'teak', r, at=S); tube([(0.19, 0.17, 0.62), (0.2, 0.2, 0.86)], 0.011, 'teak', r, at=S)
        arc = [(0.215 * math.cos(math.radians(a)) * 1.0, 0.06 + 0.17 * math.sin(math.radians(a)), 0) for a in range(20, 161, 14)]
        bm = bmesh.new(); prev = None
        for p in arc:
            cur = [bm.verts.new((p[0] * k, 0.06 + (p[1] - 0.06) * k, z)) for k, z in ((1, 0.78), (1, 0.9), (1.09, 0.9), (1.09, 0.78))]
            if prev:
                for q in range(4): bm.faces.new((prev[q], cur[q], cur[(q + 1) % 4], prev[(q + 1) % 4]))
            prev = cur
        bmesh.ops.holes_fill(bm, edges=bm.edges[:]); bmesh.ops.recalc_face_normals(bm, faces=bm.faces[:])
        commit(bm, 'leather', r, mode='V', smooth=True, at=S)
    # pendants
    for y in (1.7, 2.475, 3.25):
        tube([(9.95, y, 2.99), (9.95, y, 1.98)], 0.004, 'bronze', r, seg=6)
        cyl(0.05, 0.015, 'brass', r, T(9.95, y, 2.985), seg=20)
        lathe([(0.012, 0.27), (0.03, 0.26), (0.035, 0.2), (0.09, 0.17), (0.14, 0.1), (0.155, 0.0), (0.149, 0.0), (0.133, 0.095), (0.085, 0.16), (0.02, 0.18)], 'brass', r, T(9.95, y, 1.74), seg=36)
        lathe([(0, 0.0), (0.04, 0.02), (0.045, 0.05), (0, 0.09)], 'glow', r, T(9.95, y, 1.78), seg=16)
    # island styling: tap, bowl, branches
    tube([(10.3, 1.5, 0.92), (10.3, 1.5, 1.2), (10.28, 1.5, 1.27), (10.22, 1.5, 1.3), (10.12, 1.5, 1.28), (10.1, 1.5, 1.2)], 0.012, 'brass', r)
    box((9.92, 1.24, 0.905), (10.24, 1.76, 0.922), 'steel', r, bevel=0, mode='V')
    vase(9.85, 2.75, 0.92, 1.25, r, 'ceramic', 1)
    for i in range(5):
        a = i * 1.3
        lathe([(0, 0), (0.028, 0.01), (0.038, 0.036), (0.028, 0.062), (0, 0.07)], 'terracotta', r, T(9.85 + 0.07 * math.cos(a), 2.75 + 0.07 * math.sin(a), 0.965 + 0.012 * (i % 2)), seg=14)
    vase(10.0, 3.55, 0.92, 1.15, r, 'ceramicDark', 0)
    tree(10.0, 3.55, 1.18, r, height=0.95, spread=0.7, leaves=320, leaf=(0.07, 0.03), trunk=0.006, seed=9, first=0.5)
    pot(7.62, 0.55, 0.2, 0.36, 'terracotta', r); blades(7.62, 0.55, 0.32, r, n=40, h=0.95, w=0.075, seed=6)


def bedroom():
    r = 'bedroom'
    glazing('y', 6.9, 10.1, 0, 2.6, 12.72, 3, r)
    curtain('y', 6.0, 7.5, 12.42, r, pleat=0.12); curtain('y', 9.5, 10.95, 12.42, r, pleat=0.12)
    box((12.37, 5.8, 2.8), (12.47, 11.0, 2.835), 'bronze', r, bevel=0, mode='V', div=0.6)
    # panelled teak headboard wall
    x0, x1 = 7.9, 12.1; n = 7
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        box((a + 0.003, 10.95, 0.0), (b - 0.003, 11.0, 1.32), 'teak', r, grain='z')
    box((x0, 10.925, 1.32), (x1, 11.0, 1.35), 'teak', r)
    cx = 10.0
    B = T(cx, 9.78, 0)
    box((-0.88, -1.0, 0.0), (0.88, 1.05, 0.12), 'teakDark', r, at=B)
    soft(1.98, 2.2, 0.24, 'linenSand', r, B @ T(0, 0, 0.1), r=0.05, puff=0, n=12)
    soft(2.0, 0.12, 0.86, 'linenSand', r, B @ T(0, 1.1, 0.12), r=0.05, puff=0, n=11)
    soft(1.84, 2.04, 0.24, 'linen', r, B @ T(0, 0, 0.32), r=0.07, puff=0.01, n=12)
    # duvet draped over the sides and foot
    def drape(w, y0, y1, top, drop, mat, thick, seed, nu=64, nv=44, foot=True):
        bm = bmesh.new(); g = []
        L = w / 2; r_ = 0.09
        def section(s):  # arc-length from the centre -> (offset, height)
            a = abs(s); sg = 1 if s >= 0 else -1
            if a < L - r_: return s, 0.0
            q = a - (L - r_)
            if q < r_ * math.pi / 2:
                t_ = q / r_; return sg * (L - r_ + r_ * math.sin(t_)), -r_ * (1 - math.cos(t_))
            return sg * L, -r_ - (q - r_ * math.pi / 2)
        S_ = L - r_ + r_ * math.pi / 2 + drop
        for j in range(nv + 1):
            row = []
            for i in range(nu + 1):
                s = -S_ + 2 * S_ * i / nu
                x, z = section(s)
                y = y0 + (y1 - y0) * j / nv
                hang = min(1, max(0, -z / 0.2))
                f = 0
                if foot and y < y0 + 0.0: f = 0
                n1 = noise.noise(Vector((x * 2.6 + seed, y * 2.1, 0.3))) * 0.028 + noise.noise(Vector((x * 6 + seed, y * 5, 1.3))) * 0.010
                z += n1 * (1 - hang) + 0.018
                out = (0.02 + 0.022 * math.sin(y * 13 + seed + noise.noise(Vector((y * 2, seed, 0))) * 3)) * hang
                x += math.copysign(out, s)
                row.append(bm.verts.new((x, y, top + z)))
            g.append(row)
        for j in range(nv):
            for i in range(nu):
                bm.faces.new((g[j][i], g[j][i + 1], g[j + 1][i + 1], g[j + 1][i]))
        # turn the foot end down
        if foot:
            last = g[0]
            for k in range(1, 7):
                t_ = k / 6
                row = [bm.verts.new((v.co.x, v.co.y - 0.05 * math.sin(min(1, t_ * 2) * math.pi / 2) - 0.012 * math.sin(v.co.x * 15) * t_, max(0.12, v.co.z - 0.36 * t_ ** 1.2))) for v in g[0]]
                for i in range(nu): bm.faces.new((row[i], row[i + 1], last[i + 1], last[i]))
                last = row
        ob = commit(bm, mat, r, smooth=True, at=B, mode='V')
        return ob
    drape(1.94, -1.06, 0.42, 0.575, 0.27, 'linen', 0.05, 2.0)
    drape(1.99, 0.22, 0.52, 0.605, 0.22, 'linen', 0.05, 7.0, nv=10, foot=False)
    drape(2.02, -0.92, -0.3, 0.605, 0.3, 'linenRust', 0.02, 4.0, nv=20, foot=False)
    for x in (-0.47, 0.47):
        pillow(0.72, 0.5, 0.2, 'linen', r, B @ T(x, 0.9, 0.80, rx=66))
        pillow(0.70, 0.48, 0.19, 'linenSand', r, B @ T(x, 0.73, 0.77, rx=58, rz=x * 6))
    pillow(0.62, 0.34, 0.15, 'linenGreen', r, B @ T(0, 0.52, 0.73, rx=52))
    # bedside drawers and pendants
    for s in (-1, 1):
        x = cx + s * 1.42
        box((x - 0.29, 10.5, 0.3), (x + 0.29, 10.95, 0.54), 'teak', r)
        box((x - 0.285, 10.492, 0.415), (x + 0.285, 10.5, 0.42), 'bronze', r, bevel=0, mode='V')
        cyl(0.013, 0.02, 'brass', r, T(x, 10.49, 0.48, rx=90), seg=14)
        tube([(x, 10.72, 2.84), (x, 10.72, 1.3)], 0.004, 'bronze', r, seg=6)
        lathe([(0.01, 0.24), (0.05, 0.235), (0.075, 0.2), (0.075, 0.02), (0.07, 0.0), (0.066, 0.02), (0.066, 0.19), (0.01, 0.22)], 'brass', r, T(x, 10.72, 1.08), seg=28)
        lathe([(0, 0), (0.05, 0.012), (0.055, 0.06), (0, 0.1)], 'glow', r, T(x, 10.72, 1.085), seg=16)
        books(x + 0.05, 10.75, 0.54, 0.22, r, depth=0.16, stack=True, seed=20 + s)
    vase(cx - 1.55, 10.66, 0.54, 0.7, r, 'ceramic', 0)
    # rug and bench
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts: v.co = Vector((v.co.x * 3.5, v.co.y * 2.6, 0))
    e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    for g in e['geom']:
        if isinstance(g, bmesh.types.BMVert): g.co.z += 0.014
    commit(bm, 'rug', r, at=T(cx, 8.75, 0.001))
    soft(1.4, 0.42, 0.1, 'leather', r, T(cx, 8.27, 0.36), r=0.045, puff=0.015)
    for x in (-0.6, 0.6):
        box((x - 0.03, -0.17, 0.014), (x + 0.03, 0.17, 0.37), 'teak', r, at=T(cx, 8.27))
    # wardrobe on the south wall
    x0, x1, d = 9.2, 12.05, 0.62; n = 5
    box((x0, 5.8, 0.06), (x1, 5.8 + d - 0.02, 2.6), 'teakDark', r, bevel=0, dens=0.5)
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        m = 'lacquer' if i != 0 else 'teak'
        box((a + 0.002, 5.8 + d - 0.02, 0.06), (b - 0.002, 5.8 + d, 2.6), m, r, bevel=0.0015, grain='z')
        hx = b - 0.045 if i % 2 else a + 0.045
        tube([(hx, 5.8 + d + 0.028, 0.9), (hx, 5.8 + d + 0.028, 1.35)], 0.007, 'brass', r)
    # reading chair by the window
    pot(7.62, 10.5, 0.2, 0.34, 'ceramic', r); blades(7.62, 10.5, 0.3, r, n=38, h=1.05, w=0.09, seed=12, lean=0.5)


def study():
    r = 'study'
    glazing('y', 6.5, 9.2, 0.45, 2.6, -0.12, 2, r)
    box((0.0, 6.4, 0.41), (0.3, 9.3, 0.45), 'teak', r)
    # wall-to-wall shelving
    x0, x1, yb, d = 0.35, 6.65, 11.0, 0.36
    box((x0, yb - 0.02, 0.6), (x1, yb - 0.002, 2.6), 'teakDark', r, bevel=0)
    box((x0, yb - 0.5, 0.0), (x1, yb - 0.46, 0.08), 'bronze', r, bevel=0)
    n = 6
    for i in range(n):
        a, b = x0 + (x1 - x0) * i / n, x0 + (x1 - x0) * (i + 1) / n
        box((a + 0.002, yb - 0.52, 0.08), (b - 0.002, yb - 0.5, 0.62), 'teak', r, bevel=0.0015, grain='z')
    box((x0, yb - 0.5, 0.08), (x1, yb, 0.62), 'teakDark', r, bevel=0, dens=0.3)
    box((x0 - 0.01, yb - 0.54, 0.62), (x1 + 0.01, yb, 0.655), 'teak', r)
    zs = [1.08, 1.5, 1.92, 2.34]
    for z in zs + [2.6]:
        box((x0, yb - d, z), (x1, yb - 0.02, z + 0.028), 'teak', r)
        box((x0 + 0.03, yb - 0.05, z - 0.012), (x1 - 0.03, yb - 0.035, z - 0.002), 'glow', r, bevel=0, mode='V')
    for i in range(n + 1):
        a = x0 + (x1 - x0) * i / n
        box((a - 0.012, yb - d, 0.655), (a + 0.012, yb - 0.02, 2.62), 'teak', r, grain='z')
    rr = random.Random(5)
    for zi, z in enumerate([0.655] + [q + 0.028 for q in zs[:3]]):
        for i in range(n):
            a = x0 + (x1 - x0) * i / n + 0.03
            k = rr.random()
            if k < 0.5: books(a, yb - 0.06, z, rr.uniform(0.35, 0.85), r, seed=rr.randint(0, 999))
            elif k < 0.72: books(a + 0.3, yb - 0.2, z, 0.3, r, depth=0.2, stack=True, seed=rr.randint(0, 999))
            if k >= 0.5 or rr.random() < 0.3:
                vase(a + 0.72, yb - 0.2, z, rr.uniform(0.75, 1.05), r, rr.choice(['ceramic', 'ceramicDark', 'terracotta', 'ceramic']), rr.choice([0, 1, 2]))
    # desk
    D = T(3.1, 8.35, 0)
    box((-1.25, -0.42, 0.7), (1.25, 0.42, 0.742), 'teak', r, bevel=0.004, dens=1.5, at=D)
    box((-1.2, -0.38, 0.0), (-1.16, 0.38, 0.7), 'teak', r, at=D); box((0.72, -0.38, 0.0), (1.2, 0.38, 0.7), 'teak', r, at=D)
    box((-1.16, 0.3, 0.35), (0.72, 0.33, 0.7), 'teak', r, at=D)
    box((-0.42, -0.36, 0.742), (0.42, 0.12, 0.746), 'leatherDark', r, bevel=0, at=D)
    box((-0.19, -0.12, 0.746), (0.19, 0.13, 0.76), 'steel', r, at=D, mode='V', bevel=0, div=0.15)
    box((-0.19, 0.0, 0.0), (0.19, 0.008, 0.25), 'bronze', r, at=D @ T(0, 0.13, 0.757, rx=-16), mode='V', bevel=0)
    # drawings and sample tiles, as on a real design desk
    box((-0.42, -0.3, 0), (0.42, 0.3, 0.003), 'paper', r, bevel=0, at=D @ T(0.78, 0.02, 0.742, rz=6), dens=1.4)
    # the drawing is this home's own floor plan
    P_ = D @ T(0.78, 0.02, 0.7455, rz=6); k = 0.052
    for axis, a0, a1, n, f, ops in WALLS:
        at_ = a0
        for o in sorted(ops) + [(a1, a1, 0, 0)]:
            if o[0] - at_ > 0.05:
                p, q = (((at_, n), (o[0], f)) if axis == 'x' else ((n, at_), (f, o[0])))
                box(((p[0] - 6.3) * k, (p[1] - 5.5) * k - 0.0, 0), ((q[0] - 6.3) * k, (q[1] - 5.5) * k, 0.0012), 'bookD', r, bevel=0, mode='V', at=P_ @ T(rz=-90, s=0.82))
            at_ = o[1]
    for i in range(3): cyl(0.022, 0.75, 'paper', r, D @ T(-0.98 + 0.055 * i, 0.36 - i * 0.02, 0.765, rz=8 * i - 6) @ T(ry=90), seg=14)
    for i, m in enumerate(('marble', 'kota', 'limestone', 'teakDark')):
        box((0, 0, 0), (0.13, 0.13, 0.012), m, r, at=D @ T(-1.1 + 0.15 * (i % 2), -0.34 + 0.15 * (i // 2), 0.742, rz=4))
    cyl(0.085, 0.018, 'brass', r, D @ T(-0.62, 0.26, 0.742), seg=28)
    tube([(-0.62, 0.26, 0.75), (-0.62, 0.26, 1.13), (-0.6, 0.25, 1.17), (-0.42, 0.14, 1.2)], 0.007, 'brass', r, at=D)
    lathe([(0.01, 0.09), (0.05, 0.08), (0.1, 0.0), (0.095, 0.0), (0.045, 0.07)], 'brass', r, D @ T(-0.4, 0.13, 1.12), seg=28)
    lathe([(0, 0), (0.025, 0.01), (0.03, 0.035), (0, 0.06)], 'glow', r, D @ T(-0.4, 0.13, 1.13), seg=14)
    # desk chair
    C = T(3.1, 7.55, 0, rz=196)
    for sx in (-1, 1):
        tube([(sx * 0.24, -0.23, 0), (sx * 0.22, -0.21, 0.44)], 0.016, 'teak', r, at=C)
        tube([(sx * 0.24, 0.27, 0), (sx * 0.22, 0.22, 0.44), (sx * 0.22, 0.27, 0.8)], 0.016, 'teak', r, at=C)
        tube([(sx * 0.25, -0.18, 0.44), (sx * 0.27, -0.16, 0.66), (sx * 0.26, 0.22, 0.68)], 0.013, 'teak', r, at=C)
    soft(0.48, 0.47, 0.09, 'leather', r, C @ T(0, 0, 0.41), r=0.04, puff=0.02)
    soft(0.46, 0.3, 0.07, 'leather', r, C @ T(0, 0.265, 0.66, rx=82) @ T(0, 0.02, 0), r=0.032, puff=0.012)
    # rug and lounge corner
    bm = bmesh.new(); bmesh.ops.create_grid(bm, x_segments=1, y_segments=1, size=0.5)
    for v in bm.verts: v.co = Vector((v.co.x * 3.6, v.co.y * 2.4, 0))
    e = bmesh.ops.extrude_face_region(bm, geom=bm.faces[:])
    for g in e['geom']:
        if isinstance(g, bmesh.types.BMVert): g.co.z += 0.014
    commit(bm, 'rug', r, at=T(3.1, 8.05, 0.001))
    pot(0.55, 9.85, 0.21, 0.38, 'ceramicDark', r); tree(0.55, 9.85, 0.32, r, height=1.8, spread=0.55, leaves=700, leaf=(0.11, 0.05), mat='leafDark', seed=21, first=0.45)


def courtyard():
    r = 'ext'
    # one paved plinth with the house standing on it, like a presentation model
    x0, y0, x1, y1 = -1.6, -4.2, 15.4, 12.4
    # paving is a ring, so nothing is hidden under the house
    for a, b, c, d in ((x0, y0, x1, -0.2), (x0, 11.2, x1, y1), (x0, -0.2, -0.2, 11.2), (12.8, -0.2, x1, 11.2)):
        quad([(a, b, -0.015), (c, b, -0.015), (c, d, -0.015), (a, d, -0.015)], 'paving', r, atlas='ext')
    for p, q in (((x0, y0), (x1, y0)), ((x1, y0), (x1, y1)), ((x1, y1), (x0, y1)), ((x0, y1), (x0, y0))):
        quad([(*p, -0.35), (*q, -0.35), (*q, -0.015), (*p, -0.015)], 'paving', r, atlas='ext', dens=0.5)
    # garden walls and planted beds
    box((x0, y0, -0.015), (x1, y0 + 0.2, 1.75), 'plaster', r, atlas='ext', bevel=0)
    box((x1 - 0.2, y0 + 0.2, -0.015), (x1, y1, 1.75), 'plaster', r, atlas='ext', bevel=0)
    box((x0, y0 + 0.2, -0.015), (x1 - 0.2, y0 + 1.15, 0.28), 'kota', r, atlas='ext', dens=0.7)
    box((x1 - 1.05, y0 + 1.15, -0.015), (x1 - 0.2, y1, 0.28), 'kota', r, atlas='ext', dens=0.7)
    quad([(x0 + 0.08, y0 + 0.28, 0.285), (x1 - 0.3, y0 + 0.28, 0.285), (x1 - 0.3, y0 + 1.07, 0.285), (x0 + 0.08, y0 + 1.07, 0.285)], 'soil', r, atlas='ext', dens=0.5)
    quad([(x1 - 0.97, y0 + 1.1, 0.285), (x1 - 0.3, y0 + 1.1, 0.285), (x1 - 0.3, y1 - 0.1, 0.285), (x1 - 0.97, y1 - 0.1, 0.285)], 'soil', r, atlas='ext', dens=0.5)
    rr = random.Random(31)
    x = x0 + 0.45
    while x < x1 - 0.7:
        blades(x, y0 + 0.65 + rr.uniform(-0.15, 0.15), 0.28, r, n=26, h=rr.uniform(0.6, 1.15), w=0.07, mat=rr.choice(['leaf', 'leafDark']), seed=rr.randint(0, 999), lean=0.6)
        x += rr.uniform(0.42, 0.66)
    y = y0 + 1.6
    while y < y1 - 0.4:
        blades(x1 - 0.63 + rr.uniform(-0.1, 0.1), y, 0.28, r, n=24, h=rr.uniform(0.6, 1.1), w=0.07, mat=rr.choice(['leaf', 'leafDark']), seed=rr.randint(0, 999), lean=0.6)
        y += rr.uniform(0.45, 0.7)
    for i, (x, y, h) in enumerate(((1.6, y0 + 0.65, 3.6), (7.9, y0 + 0.65, 3.9), (12.2, y0 + 0.65, 3.3), (x1 - 0.63, 4.4, 3.4), (x1 - 0.63, 9.4, 3.7))):
        tree(x, y, 0.28, r, height=h, spread=0.62, leaves=1500, leaf=(0.13, 0.05), trunk=0.05, mat='leaf' if i % 2 else 'leafDark', seed=40 + i, first=0.42)


def west_court():
    box((-1.6, 5.4, -0.015), (-1.4, 12.4, 1.75), 'plaster', 'ext', atlas='ext', bevel=0)
    tree(-0.95, 8.9, -0.01, 'ext', height=3.4, spread=0.6, leaves=1300, leaf=(0.13, 0.05), trunk=0.045, mat='leaf', seed=77, first=0.42)
    for y in (6.5, 7.1, 7.9, 9.7): blades(-1.1, y, -0.01, 'ext', n=26, h=0.9, w=0.07, mat='leafDark', seed=int(y * 10), lean=0.6)


def build(tex_dir):
    bpy.ops.wm.read_factory_settings(use_empty=True)
    PARTS.clear()
    make_materials(tex_dir)
    shell(); living(); kitchen(); bedroom(); study(); courtyard(); west_court()
    joined = {}
    for key, obs in PARTS.items():
        bpy.ops.object.select_all(action='DESELECT')
        for o in obs: o.select_set(True)
        bpy.context.view_layer.objects.active = obs[0]
        if len(obs) > 1: bpy.ops.object.join()
        o = bpy.context.view_layer.objects.active
        o.name = o.data.name = '_'.join(key)
        joined[key] = o
    lights()
    return joined


def lights():
    sc = bpy.context.scene
    w = bpy.data.worlds.new('sky'); sc.world = w; w.use_nodes = True
    nt = w.node_tree
    bg = nt.nodes['Background'] if 'Background' in nt.nodes else nt.nodes.new('ShaderNodeBackground')
    tc = nt.nodes.new('ShaderNodeTexCoord'); sp = nt.nodes.new('ShaderNodeSeparateXYZ'); cr = nt.nodes.new('ShaderNodeValToRGB')
    nt.links.new(tc.outputs['Generated'], sp.inputs[0]); nt.links.new(sp.outputs['Z'], cr.inputs[0]); nt.links.new(cr.outputs[0], bg.inputs[0])
    cr.color_ramp.elements[0].position = 0.0; cr.color_ramp.elements[0].color = (1.0, 0.95, 0.88, 1)
    cr.color_ramp.elements[1].position = 0.7; cr.color_ramp.elements[1].color = (0.62, 0.76, 0.95, 1)
    bg.inputs[1].default_value = 4.4
    lp = nt.nodes.new('ShaderNodeLightPath'); mt = nt.nodes.new('ShaderNodeMath'); mt.operation = 'MULTIPLY_ADD'
    mt.inputs[1].default_value = -3.35; mt.inputs[2].default_value = 4.4
    nt.links.new(lp.outputs['Is Camera Ray'], mt.inputs[0]); nt.links.new(mt.outputs[0], bg.inputs[1])
    s = bpy.data.lights.new('sun', 'SUN'); s.energy = 17; s.angle = math.radians(0.9); s.color = (1.0, 0.89, 0.74)
    so = bpy.data.objects.new('sun', s); sc.collection.objects.link(so)
    so.rotation_euler = Vector((-0.52, 0.66, -0.60)).to_track_quat('-Z', 'Y').to_euler()
    # roof slab: keeps daylight out from above (never exported)
    bpy.ops.mesh.primitive_cube_add(size=1, location=(6.3, 5.5, 3.2)); roof = bpy.context.object
    roof.scale = (13.0, 11.4, 0.2); roof.name = 'ROOF'
    # portals guide sampling through the windows
    for ax, a0, a1, z0, z1, pos, d in (('x', 0.5, 4.2, 0, 2.6, -0.02, 1), ('x', 4.5, 6.7, 0, 2.6, 0.0, 1), ('x', 8.2, 11.6, 0, 2.6, -0.02, 1), ('y', 0.7, 2.1, 1.05, 2.4, 12.62, -1), ('y', 6.9, 10.1, 0, 2.6, 12.62, -1), ('y', 6.5, 9.2, 0.45, 2.6, -0.02, 1)):
        l = bpy.data.lights.new('portal', 'AREA'); l.shape = 'RECTANGLE'; l.size = a1 - a0; l.size_y = z1 - z0
        l.cycles.is_portal = True
        o = bpy.data.objects.new('portal', l); sc.collection.objects.link(o)
        dirv = Vector((0, d, 0)) if ax == 'x' else Vector((d, 0, 0))
        o.location = ((a0 + a1) / 2, pos, (z0 + z1) / 2) if ax == 'x' else (pos, (a0 + a1) / 2, (z0 + z1) / 2)
        o.rotation_euler = dirv.to_track_quat('-Z', 'Z').to_euler()


def cycles(samples, denoise=True):
    sc = bpy.context.scene
    sc.render.engine = 'CYCLES'
    c = sc.cycles
    c.device = 'CPU'; c.samples = samples; c.use_adaptive_sampling = True; c.adaptive_threshold = 0.02
    c.use_denoising = denoise
    c.max_bounces = 8; c.diffuse_bounces = 6; c.glossy_bounces = 4; c.transparent_max_bounces = 12
    c.sample_clamp_indirect = 6; c.caustics_reflective = False; c.caustics_refractive = False
    c.blur_glossy = 0.5
    sc.view_settings.view_transform = 'AgX'
    sc.view_settings.look = 'AgX - Base Contrast'
    sc.view_settings.exposure = 0.55
