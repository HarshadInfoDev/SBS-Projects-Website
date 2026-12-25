"""Bakes the home's light and writes the website's 3D files.
Usage: python tools/scene/bake.py <tex-dir> <work-dir> <samples> <size>
Writes: <work>/home.glb, <work>/lm_<atlas>.npy (linear HDR) and <work>/materials.json
"""
import json, os, sys, time
sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import bpy
import numpy as np
import home

tex, work, spp, size = sys.argv[1], sys.argv[2], int(sys.argv[3]), int(sys.argv[4])
VERTEX_ONLY = '--vertex-only' in sys.argv  # reuse existing lightmaps, redo small parts and the model
os.makedirs(work, exist_ok=True)
home.CHAMFER = False
parts = home.build(tex)
home.cycles(spp, denoise=False)
sc = bpy.context.scene
sc.cycles.use_adaptive_sampling = False
bk = sc.render.bake
bk.use_pass_direct = bk.use_pass_indirect = True
bk.use_pass_color = False
bk.margin = 6
log = lambda *a: print(*a, round(time.time() - T0, 1), 's', flush=True)
T0 = time.time()


def select(obs):
    bpy.ops.object.select_all(action='DESELECT')
    for o in obs: o.select_set(True)
    bpy.context.view_layer.objects.active = obs[0]


atlases = {}
for (mode, atlas, room), o in parts.items():
    if mode == 'L': atlases.setdefault(atlas, []).append(o)

# metals have no diffuse light of their own: bake them as matte so the website knows how lit they are
for n, m in home.MATERIALS.items():
    if m[4]: bpy.data.materials[n].node_tree.nodes['Principled BSDF'].inputs['Metallic'].default_value = 0

# surface relief is added live on the website; in the bake it would only show up as blotches
for m in bpy.data.materials:
    for l in list(m.node_tree.links):
        if l.to_socket.name == 'Normal': m.node_tree.links.remove(l)

# ---------- second UV set: one non-overlapping layout per atlas ----------
for atlas, obs in atlases.items():
    for o in obs:
        lm = o.data.uv_layers.new(name='uv1'); o.data.uv_layers.active = lm
    if atlas == 'floor':
        S = 13.4
        for o in obs:
            me = o.data
            lay = me.uv_layers['uv1'].data
            for lp in me.loops:
                c = me.vertices[lp.vertex_index].co
                lay[lp.index].uv = ((c.x + 0.4) / S, (c.y + 0.9) / S)
        continue
    select(obs)
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.smart_project(angle_limit=1.13, island_margin=0.0, scale_to_bounds=False)
    bpy.ops.uv.average_islands_scale()
    bpy.ops.object.mode_set(mode='OBJECT')
    for o in obs:
        me = o.data
        n = len(me.loops)
        uv = np.empty(n * 2, np.float32); me.uv_layers['uv1'].data.foreach_get('uv', uv)
        d = np.empty(len(me.polygons), np.float32); me.attributes['dens'].data.foreach_get('value', d)
        tot = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', tot)
        uv = uv.reshape(-1, 2) * np.repeat(d, tot)[:, None]
        me.uv_layers['uv1'].data.foreach_set('uv', uv.ravel())
    bpy.ops.object.mode_set(mode='EDIT')
    bpy.ops.mesh.select_all(action='SELECT')
    bpy.ops.uv.pack_islands(rotate=True, scale=True, margin_method='FRACTION', margin=0.0016, shape_method='AABB')
    bpy.ops.object.mode_set(mode='OBJECT')
    log('uv', atlas)

# ---------- bake ----------
nodes = {}
for m in bpy.data.materials:
    n = m.node_tree.nodes.new('ShaderNodeTexImage'); m.node_tree.nodes.active = n; nodes[m.name] = n
maxes = {}
for atlas, obs in ({} if VERTEX_ONLY else atlases).items():
    s = size // 2 if atlas == 'ext' else size
    im = bpy.data.images.new('lm_' + atlas, s, s, float_buffer=True, alpha=True)
    im.generated_color = (0, 0, 0, 0)
    for n in nodes.values(): n.image = im
    for i, o in enumerate(obs):
        o.data.uv_layers.active = o.data.uv_layers['uv1']
        select([o])
        bpy.ops.object.bake(type='DIFFUSE', use_clear=(i == 0))
    px = np.empty(s * s * 4, np.float32); im.pixels.foreach_get(px)
    np.save(f'{work}/lm_{atlas}.npy', px.reshape(s, s, 4))
    log('baked', atlas)

bk.target = 'VERTEX_COLORS'
sc.cycles.samples = max(256, spp)
for (mode, atlas, room), o in parts.items():
    if mode != 'V': continue
    ca = o.data.color_attributes.new('light', 'FLOAT_COLOR', 'CORNER')
    o.data.color_attributes.active_color = ca
    select([o])
    bpy.ops.object.bake(type='DIFFUSE')
    me = o.data; n = len(me.loops)
    c = np.empty(n * 4, np.float32); ca.data.foreach_get('color', c); c = c.reshape(-1, 4)
    vi = np.empty(n, np.int32); me.loops.foreach_get('vertex_index', vi)
    # average corners that share a vertex and, on crisp parts, a facing: smooth light without blurring edges
    sm = np.empty(len(me.polygons), bool); me.polygons.foreach_get('use_smooth', sm)
    tot = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_total', tot)
    nrm = np.empty(len(me.polygons) * 3, np.float32); me.polygons.foreach_get('normal', nrm)
    face = np.where(sm[:, None], 0, np.round(nrm.reshape(-1, 3) * 4)).astype(np.int64)
    fk = (face[:, 0] + 8) * 289 + (face[:, 1] + 8) * 17 + face[:, 2] + 8
    key = vi.astype(np.int64) * 5000 + np.repeat(fk, tot)
    _, inv = np.unique(key, return_inverse=True)
    acc = np.zeros((inv.max() + 1, 3)); cnt = np.bincount(inv)
    np.add.at(acc, inv, c[:, :3])
    lit = acc / cnt[:, None]
    # points buried inside a neighbouring part bake black and would drag a dark patch over the visible surface:
    # give them the light of their nearest visible neighbours, dimmed like a contact shadow
    start = np.empty(len(me.polygons), np.int32); me.polygons.foreach_get('loop_start', start)
    nxt = np.arange(n) + 1; nxt[start + tot - 1] = start
    e0, e1 = np.concatenate([inv, inv[nxt]]), np.concatenate([inv[nxt], inv])
    lum = lit.mean(1); buried = lum < 0.12 * np.median(lum[lum > 0])
    for _ in range(3):
        ok = ~buried[e0]
        w = np.bincount(e1[ok], minlength=len(lit)); g = np.stack([np.bincount(e1[ok], lit[e0[ok], k], len(lit)) for k in range(3)], 1)
        fix = buried & (w > 0)
        lit[fix] = np.maximum(lit[fix], g[fix] / w[fix][:, None] * 0.5); buried &= ~fix
    c[:, :3] = lit[inv]
    VMAX = 6.0
    c[:, :3] = np.sqrt(np.clip(c[:, :3] / VMAX, 0, 1)); c[:, 3] = 1
    ca.data.foreach_set('color', c.ravel())
    log('vertex light', room)

for o in parts.values():
    if 'dens' in o.data.attributes: o.data.attributes.remove(o.data.attributes['dens'])
    if 'uv1' in o.data.uv_layers: o.data.uv_layers.active = o.data.uv_layers['uv0']
for o in parts.values():  # keep uv0 inside 0..1 so it compresses; the website multiplies it back by 24
    lay = o.data.uv_layers['uv0'].data
    uv = np.empty(len(lay) * 2, np.float32); lay.foreach_get('uv', uv)
    print(o.name, 'uv0 max', uv.max().round(2))
    lay.foreach_set('uv', uv / 24)
for m, n in nodes.items(): bpy.data.materials[m].node_tree.nodes.remove(n)
# materials travel by name only; the website assigns the textures
for m in bpy.data.materials:
    nt = m.node_tree
    for n in list(nt.nodes):
        if n.type not in ('BSDF_PRINCIPLED', 'OUTPUT_MATERIAL'): nt.nodes.remove(n)
select(list(parts.values()))
bpy.ops.export_scene.gltf(filepath=f'{work}/home.glb', export_format='GLB', use_selection=True, export_yup=True, export_apply=False,
                          export_materials='EXPORT', export_vertex_color='ACTIVE', export_normals=True, export_tangents=False, export_animations=False)
json.dump({k: [v[0], v[1], v[2], v[3], v[4], v[5]] for k, v in home.MATERIALS.items()}, open(f'{work}/materials.json', 'w'), indent=1)
log('exported')
