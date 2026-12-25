"""Turns the raw bake into web files: denoises lightmaps and writes WebP lightmaps + material textures.
Usage: python tools/scene/pack.py <tex-dir> <work-dir> <public/scene dir>
Then: npx @gltf-transform/cli meshopt <work>/home-smooth.glb public/scene/home.glb --quantize-texcoord 14
"""
import json, os, sys
import cv2
import numpy as np
import pyoidn

tex, work, out = sys.argv[1:4]
os.makedirs(out, exist_ok=True)
MAX = {'floor': 4.0, 'furnA': 4.0, 'furnB': 4.0, 'walls': 4.0, 'ext': 7.6}


def webp(path, bgr, q):
    cv2.imwrite(path, bgr, [cv2.IMWRITE_WEBP_QUALITY, q])


def fill(rgb, mask, steps=24):
    """Grows baked texels into the gaps so filtering never picks up black."""
    m = mask.astype(np.uint8); img = rgb.copy(); k = np.ones((3, 3), np.float32)
    for _ in range(steps):
        w = cv2.filter2D(m.astype(np.float32), -1, k); s = cv2.filter2D(img * m[..., None], -1, k)
        new = (m == 0) & (w > 0)
        img[new] = s[new] / w[new][:, None]; m[new] = 1
    return img


def coverage(size):
    """True texel coverage of every lightmap patch, drawn from the model's second UV set."""
    import pygltflib
    g = pygltflib.GLTF2().load(f'{work}/home.glb'); blob = g.binary_blob()
    def arr(i):
        ac = g.accessors[i]; bv = g.bufferViews[ac.bufferView]
        dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32}[ac.componentType]; k = {'SCALAR': 1, 'VEC2': 2, 'VEC3': 3, 'VEC4': 4}[ac.type]
        return np.frombuffer(blob, dt, ac.count * k, (bv.byteOffset or 0) + (ac.byteOffset or 0)).reshape(ac.count, k)
    masks = {}
    for nd in g.nodes:
        t = (nd.name or '').split('_')
        if t[0] != 'L': continue
        s = size[t[1]]; m = masks.setdefault(t[1], np.zeros((s, s), np.uint8))
        for pr in g.meshes[nd.mesh].primitives:
            uv = arr(pr.attributes.TEXCOORD_1); ix = arr(pr.indices).reshape(-1, 3)
            tri = np.round((uv[ix] * s - 0.5) * 16).astype(np.int32)
            for q in tri: cv2.fillConvexPoly(m, q, 1, cv2.LINE_8, 4)
    return masks


def smooth_soft_parts():
    """Evens out sampling noise in the per-point light of upholstery, bedding and curtains, and drops unused data."""
    import pygltflib
    path = f'{work}/home.glb'
    g = pygltflib.GLTF2().load(path); blob = bytearray(g.binary_blob())
    soft = ('boucle', 'linen', 'leather', 'sheer')
    finishes = json.load(open(f'{work}/materials.json'))
    for me in g.meshes:  # plain-coloured parts (leaves, ceramics, metal) need no texture coordinates
        for pr in me.primitives:
            if not finishes[g.materials[pr.material].name][1]:
                pr.attributes.TEXCOORD_0 = None
    for nd in g.nodes:
        if not (nd.name or '').startswith('V_'): continue
        for pr in g.meshes[nd.mesh].primitives:
            if not g.materials[pr.material].name.startswith(soft): continue
            def view(i):
                ac = g.accessors[i]; bv = g.bufferViews[ac.bufferView]
                dt = {5126: np.float32, 5123: np.uint16, 5125: np.uint32, 5121: np.uint8}[ac.componentType]; k = {'SCALAR': 1, 'VEC3': 3, 'VEC4': 4}[ac.type]
                return np.frombuffer(blob, dt, ac.count * k, (bv.byteOffset or 0) + (ac.byteOffset or 0)).reshape(ac.count, k)
            pos, col, ix = view(pr.attributes.POSITION), view(pr.attributes.COLOR_0), view(pr.indices).ravel()
            top = 1.0 if col.dtype == np.float32 else np.iinfo(col.dtype).max
            _, inv = np.unique(np.round(pos * 2000).astype(np.int64), axis=0, return_inverse=True)
            inv = inv.ravel(); n = inv.max() + 1
            light = (col[:, :3] / top) ** 2
            cnt = np.bincount(inv, minlength=n)
            L = np.stack([np.bincount(inv, light[:, k], n) for k in range(3)], 1) / cnt[:, None]
            t = inv[ix.reshape(-1, 3)]
            e = np.unique(np.sort(np.concatenate([t[:, [0, 1]], t[:, [1, 2]], t[:, [2, 0]]]), 1), axis=0); e = e[e[:, 0] != e[:, 1]]
            a, b = np.concatenate([e[:, 0], e[:, 1]]), np.concatenate([e[:, 1], e[:, 0]])
            deg = np.maximum(np.bincount(a, minlength=n), 1)[:, None]
            for _ in range(9):
                L = 0.35 * L + 0.65 * np.stack([np.bincount(a, L[b, k], n) for k in range(3)], 1) / deg
            out = np.sqrt(np.clip(L, 0, 1))[inv] * top
            col[:, :3] = out.astype(col.dtype)
    g.set_binary_blob(bytes(blob)); g.save(f'{work}/home-smooth.glb')


smooth_soft_parts()
raw = {a: np.load(f'{work}/lm_{a}.npy') for a in MAX}
masks = coverage({a: raw[a].shape[0] for a in MAX})
for a, mx in MAX.items():
    # glTF counts v from the top, the bake from the bottom
    rgb = np.ascontiguousarray(np.nan_to_num(raw[a][::-1, :, :3])).astype(np.float32); m = masks[a]
    dn = pyoidn.denoise(fill(rgb, raw[a][::-1, :, 3] > 0.5), filter_type='RTLightmap')
    # Patch borders catch light from whatever lies next to them. Keep only each patch's interior and regrow it outwards.
    core = cv2.erode(m, np.ones((3, 3), np.uint8), iterations=1 if a == 'ext' else 2, borderValue=0)
    nlab, lab = cv2.connectedComponents(m, connectivity=4)
    has = np.zeros(nlab, bool); has[np.unique(lab[core > 0])] = True
    core[(m > 0) & ~has[lab]] = 1  # patches too thin to trim stay as they are
    if a != 'floor': dn = fill(dn * core[..., None], core > 0, 14)
    print(a, 'patches', nlab - 1, flush=True)
    v = np.clip(dn / mx, 0, 1)
    s = np.where(v <= 0.0031308, v * 12.92, 1.055 * np.power(np.maximum(v, 1e-9), 1 / 2.4) - 0.055)
    s = s * 255 + np.random.default_rng(1).random(s.shape[:2])[..., None]  # dither against banding
    im = np.clip(s, 0, 255).astype(np.uint8)[:, :, ::-1]
    webp(f'{out}/lm-{a}.webp', im, 90)
    webp(f'{out}/lm-{a}-m.webp', cv2.resize(im, None, fx=0.5, fy=0.5, interpolation=cv2.INTER_AREA), 88)

os.makedirs(f'{out}/tex', exist_ok=True)
for n, q, s in (('teak', 82, 1024), ('limestone', 80, 1024), ('marble', 84, 1024), ('kota', 80, 1024), ('rug', 80, 1024), ('plaster', 82, 512), ('boucle', 80, 512), ('linen', 78, 512), ('leather', 80, 512),
                ('teak_n', 72, 512), ('limestone_n', 80, 512), ('rug_n', 74, 512), ('boucle_n', 78, 512), ('linen_n', 74, 512), ('leather_n', 78, 512), ('plaster_n', 78, 512)):
    im = cv2.imread(f'{tex}/{n}.png')
    if im.shape[0] != s: im = cv2.resize(im, (s, s), interpolation=cv2.INTER_AREA)
    webp(f'{out}/tex/{n}.webp', im, q)
print('total', sum(os.path.getsize(os.path.join(d, f)) for d, _, fs in os.walk(out) for f in fs) // 1024, 'KB')
