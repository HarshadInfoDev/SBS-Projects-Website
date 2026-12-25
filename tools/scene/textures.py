"""Generates every material texture used in the 3D home (original, procedural, tileable).
Usage: python tools/scene/textures.py <out-dir>   -> <name>.png colour maps and <name>_n.png normal maps
"""
import os
import sys
import numpy as np
import cv2
from scipy.ndimage import map_coordinates, gaussian_filter

OUT = sys.argv[1]
os.makedirs(OUT, exist_ok=True)
N = 1024
rng = np.random.default_rng(7)
Y, X = np.mgrid[0:N, 0:N] / N


def noise(scale, stretch=(1.0, 1.0), slope=1.6, seed=None):
    """Tileable fractal noise in 0..1. `scale` = features per tile; stretch >1 elongates along that axis (y, x)."""
    r = np.random.default_rng(seed if seed is not None else int(rng.integers(1 << 30)))
    fy = np.fft.fftfreq(N)[:, None] * N * stretch[0]
    fx = np.fft.fftfreq(N)[None, :] * N * stretch[1]
    f = np.hypot(fy, fx)
    amp = np.where(f < 0.5, 0, 1 / (1 + (f / scale) ** (2 * slope)) ** 0.5)
    amp *= np.clip(f / scale, 0, 1) ** 0.5
    n = np.fft.ifft2(np.fft.fft2(r.standard_normal((N, N))) * amp).real
    n = (n - n.mean()) / (n.std() * 5) + 0.5
    return np.clip(n, 0, 1)


def warp(img, dx, dy):
    return map_coordinates(img, [(Y + dy) * N, (X + dx) * N], order=1, mode='grid-wrap')


def mix(a, b, t):
    t = np.clip(t, 0, 1)[..., None]
    return a * (1 - t) + b * t


def rgb(h):
    h = h.lstrip('#')
    return np.array([int(h[i:i + 2], 16) for i in (0, 2, 4)], float) / 255


def save(name, img, size=N):
    im = (np.clip(img, 0, 1) * 255 + 0.5).astype(np.uint8)[..., ::-1]
    if size != N:
        im = cv2.resize(im, (size, size), interpolation=cv2.INTER_AREA)
    cv2.imwrite(f'{OUT}/{name}.png', im)


def save_normal(name, h, strength, size=N):
    gx = (np.roll(h, -1, 1) - np.roll(h, 1, 1)) * strength
    gy = (np.roll(h, -1, 0) - np.roll(h, 1, 0)) * strength
    n = np.dstack([-gx, gy, np.ones_like(h)])
    n /= np.linalg.norm(n, axis=2, keepdims=True)
    save(name + '_n', n * 0.5 + 0.5, size)


def base(h):
    return np.ones((N, N, 3)) * rgb(h)


# Teak: grain runs along x
w = noise(2, (1, 5), 2.4, 1) - 0.5
rings = 0.5 + 0.5 * np.sin(2 * np.pi * (Y * 11 + w * 3.4))
fine = noise(260, (1, 26), 0.9, 2)
pores = noise(420, (1, 16), 0.6, 3)
tone = noise(4, (1, 4), 2, 4)
t = 0.30 * rings + 0.75 * (fine - 0.5) + 0.7 * (tone - 0.5) + 0.30
teak = mix(base('#6a4830'), base('#a47b56'), t)
teak = mix(teak, base('#463020'), np.clip((pores - 0.66) * 3.2, 0, 0.55))
save('teak', teak)
save_normal('teak', gaussian_filter(fine * 0.6 + pores * 0.4, 0.7, mode='wrap'), 0.9)

# Ivory limestone, laid as two 1.2 x 1.2 m slabs per tile row (tile = 2.4 m)
cloud = noise(5, (1, 1.8), 1.8, 10)
speck = noise(180, (1, 1), 0.7, 11)
bed = noise(16, (1, 6), 1.5, 12)
lime = mix(base('#cfc2ab'), base('#e6dccb'), 0.5 + 0.7 * (cloud - 0.5) + 0.5 * (bed - 0.5))
lime = mix(lime, base('#b3a48b'), np.clip((speck - 0.7) * 2.4, 0, 0.5))
src = lime.copy()
for sy in range(2):
    for sx in range(2):
        s = np.s_[sy * 512:(sy + 1) * 512, sx * 512:(sx + 1) * 512]
        lime[s] = np.roll(src, (sy * 211 + sx * 377, sx * 131 + sy * 59), (0, 1))[s] * (0.975 + 0.05 * ((sx * 2 + sy * 3) % 4) / 3)
joint = np.zeros((N, N))
for k in (0, 512):
    for d in (-1, 0):
        joint[(k + d) % N, :] = 1
        joint[:, (k + d) % N] = 1
lime = mix(lime, base('#a59782'), joint * 0.75)
save('limestone', lime)
save_normal('limestone', gaussian_filter(-joint * 0.6, 0.8, mode='wrap') + 0.05 * bed, 1.2)

# White marble with grey-gold veins
def veins(width, seed, bend, detail):
    """Long diagonal veins: a low-frequency field bent by smooth noise, thin where |sin| crosses zero."""
    b = noise(1.6, (1, 1), 3.2, seed) - 0.5
    d = noise(7, (1, 1), 2.6, seed + 1) - 0.5
    v = np.abs(np.sin(np.pi * (X + Y + b * bend + d * detail)))
    return np.exp(-(v / width) ** 1.2)
mm = mix(base('#ebe7df'), base('#f7f4ef'), noise(2, (1, 1), 2.4, 20))
fade = np.clip((noise(3, (1, 1), 2.4, 21) - 0.28) * 2.4, 0.12, 1)
mm = mix(mm, base('#c9c2b7'), veins(0.34, 22, 2.6, 0.5) * 0.5 * fade)
mm = mix(mm, base('#8f877b'), veins(0.055, 22, 2.6, 0.5) * 0.7 * fade)
mm = mix(mm, base('#b8965c'), veins(0.022, 22, 2.6, 0.62) * 0.7 * fade)
mm = mix(mm, base('#a79f93'), veins(0.03, 31, 4.2, 0.8) * 0.5 * (1.1 - fade))
save('marble', mm)

# Kota stone: green-grey, layered
k = mix(base('#66726a'), base('#8a948a'), 0.5 + 1.2 * (noise(4, (1, 3), 1.8, 40) - 0.5) + 0.8 * (noise(40, (1, 5), 1.2, 41) - 0.5))
k = mix(k, base('#a39c82'), np.clip((noise(6, (1, 5), 1.6, 42) - 0.66) * 2, 0, 0.2))
save('kota', k)

# Troweled lime plaster (near white: tinted per material)
tr = noise(6, (1, 1.6), 1.5, 50)
tr2 = noise(30, (1.4, 1), 1.3, 51)
p = 0.955 + 0.06 * (tr - 0.5) + 0.03 * (tr2 - 0.5)
save('plaster', np.repeat(p[..., None], 3, 2), 512)
save_normal('plaster', gaussian_filter(tr2 * 0.6 + tr, 1.5, mode='wrap'), 1.6, 512)

# Boucle: looped yarn (cells)
def cells(count, seed, jitter=0.9):
    r = np.random.default_rng(seed)
    g = count
    px = (np.arange(g)[None, :] + 0.5 + (r.random((g, g)) - 0.5) * jitter) / g
    py = (np.arange(g)[:, None] + 0.5 + (r.random((g, g)) - 0.5) * jitter) / g
    d = np.full((N, N), 9.0)
    cy, cx = (Y * g).astype(int), (X * g).astype(int)
    for oy in (-1, 0, 1):
        for ox in (-1, 0, 1):
            iy, ix = (cy + oy) % g, (cx + ox) % g
            dy = np.abs(Y - py[iy, ix]); dy = np.minimum(dy, 1 - dy)
            dx = np.abs(X - px[iy, ix]); dx = np.minimum(dx, 1 - dx)
            d = np.minimum(d, np.hypot(dx, dy) * g)
    return np.clip(d, 0, 1)
c1 = 1 - cells(46, 60)
c1 = warp(c1, (noise(30, seed=61) - 0.5) * 0.03, (noise(30, seed=62) - 0.5) * 0.03)
c2 = 1 - cells(100, 63)
h = np.clip(c1 * 0.75 + c2 * 0.35, 0, 1)
save('boucle', np.repeat((0.80 + 0.2 * h)[..., None], 3, 2), 512)
save_normal('boucle', gaussian_filter(h, 1.2, mode='wrap'), 5.5, 512)

# Linen / canvas weave
f = 96
over = (np.floor(X * f) + np.floor(Y * f)) % 2
warp_t = np.abs(np.sin(np.pi * X * f)); weft_t = np.abs(np.sin(np.pi * Y * f))
slub = noise(60, (1, 14), 1, 70) * 0.5 + noise(60, (14, 1), 1, 71) * 0.5
hh = np.where(over > 0, warp_t * 0.6 + weft_t * 0.4, weft_t * 0.6 + warp_t * 0.4) * (0.7 + 0.6 * slub)
save('linen', np.repeat(np.clip(0.86 + 0.1 * hh + 0.12 * (slub - 0.5), 0, 1)[..., None], 3, 2), 512)
save_normal('linen', gaussian_filter(hh, 1.0, mode='wrap'), 2.2, 512)

# Handwoven rug: flat weave with fine ribs and quiet broken lines
ribs = np.abs(np.sin(np.pi * Y * 90))
irr = noise(80, (1, 10), 1.1, 80)
rug = mix(base('#b8a88e'), base('#d9ccb6'), 0.35 + 0.5 * ribs + 0.9 * (irr - 0.5))
line = (np.abs(((Y * 4) % 1) - 0.5) < 0.035) & (noise(40, (1, 6), 1, 81) > 0.42)
rug = mix(rug, base('#6d5a45'), gaussian_filter(line.astype(float), 0.8, mode='wrap') * 0.75)
save('rug', rug)
save_normal('rug', gaussian_filter(ribs * 0.7 + irr * 0.5, 0.8, mode='wrap'), 2.0)

# Leather
l1 = cells(70, 90)
lh = gaussian_filter(l1, 0.8, mode='wrap')
le = 0.9 + 0.09 * (noise(5, seed=91) - 0.5) * 2 + 0.06 * (lh - 0.5)
save('leather', np.repeat(np.clip(le, 0, 1)[..., None], 3, 2), 512)
save_normal('leather', lh, 1.2, 512)
print('textures written to', OUT)
