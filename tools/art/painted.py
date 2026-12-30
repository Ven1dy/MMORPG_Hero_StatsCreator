"""Раскраска серых рисунков слотов: щит, украшения, особые предметы, спутники, плащи, крылья.

python tools/art/painted.py [имена через запятую] [качества через запятую]
Серый рисунок из img/planner делится на материалы: металл, камень, ткань. У каждого качества свои цвета.
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

sys.path.insert(0, str(Path(__file__).parent))
from icons import finish, fit, to_image, trim  # noqa: E402
from tint import grade, ramp, shift, smooth  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
OUT = ROOT / 'img/gear'

QUALITY = ['#8a7a68', '#c9c5b8', '#4fc83c', '#3b8dff', '#ffcf24', '#a855ff', '#ff7d1e', '#ff2f3f', '#1fe0c4', '#ffe9a6', '#ff86e0']
# Металл отделки: темное, среднее, светлое
METAL = [
    ('#1c120c', '#6b4a36', '#b59a80'), ('#141414', '#77746f', '#eeebe4'), ('#181208', '#8f7440', '#f0dca4'), ('#0d131c', '#71859d', '#f2f8ff'),
    ('#1f1004', '#b87a22', '#fff0b8'), ('#170d1f', '#a67a3c', '#ffe9c0'), ('#200e04', '#c07a26', '#fff0c0'), ('#1a0606', '#94503a', '#ffd9b0'),
    ('#04151a', '#4b9b96', '#e4fff8'), ('#2a1a06', '#d99e3c', '#fffbe6'), ('#24101f', '#c78fbb', '#fff4fd'),
]


def mix(a, b, t):
    p, q = ([int(c[i:i + 2], 16) for i in (1, 3, 5)] for c in (a, b))
    return '#' + ''.join(f'{round(x + (y - x) * t):02x}' for x, y in zip(p, q))


def metal(q):
    d, m, h = METAL[q]
    return [(0, '#050404'), (0.16, d), (0.48, m), (0.78, mix(m, h, 0.7)), (1, h)]


def enamel(q):
    c = QUALITY[q]
    return [(0, '#030405'), (0.25, mix(c, '#05060a', 0.82)), (0.6, mix(c, '#05060a', 0.35)), (0.85, c), (1, mix(c, '#ffffff', 0.65))]


def jewel(q):
    c = QUALITY[q]
    return [(0, mix(c, '#05060a', 0.75)), (0.3, mix(c, '#05060a', 0.3)), (0.6, c), (0.85, mix(c, '#ffffff', 0.55)), (1, '#ffffff')]


LEATHER = [(0, '#070403'), (0.25, '#35200f'), (0.55, '#80532c'), (0.8, '#bf8c56'), (1, '#f3d3a2')]
BONE = [(0, '#0b0806'), (0.25, '#4a3a2a'), (0.55, '#a8957a'), (0.8, '#e2d6bd'), (1, '#fffaf0')]

# Где на рисунке 128x128 камень: 'o' - овал x, y, rx, ry; 'd' - ромб; 'c' - выпуклый камень, рисуется целиком
GEMS = {
    'ring': [('o', 52, 23, 19, 17)],
    'necklace': [('d', 63, 77, 15, 13)],
    'earring': [('o', 64, 88, 14, 26)],
    'talisman': [('o', 62, 74, 17, 27)],
    'talisman-diamond': [('o', 64, 58, 16, 16)],
    'artifact': [('o', 64, 66, 18, 18)],
    'artifact-vortex': [('o', 63, 62, 29, 29)],
    'relic-chalice': [('o', 64, 18, 26, 9)],
    'relic-hourglass': [('o', 64, 43, 20, 18), ('o', 64, 82, 20, 18)],
    'relic-crown': [('c', 46, 60, 9, 9), ('c', 81, 60, 9, 9), ('c', 42, 84, 6, 6), ('c', 83, 84, 6, 6), ('c', 23, 89, 4, 5), ('c', 102, 89, 4, 5)],
    'relic-skull': [('c', 43, 60, 6, 6), ('c', 82, 60, 6, 6)],
    'eye': [('o', 64, 62, 24, 30)],
    'eye-beast': [('o', 64, 75, 25, 25)],
    'charm-clover': [('o', 64, 62, 44, 42)],
    'charm-wolf': [('o', 46, 62, 9, 6), ('o', 80, 62, 9, 6)],
    'mount': [('o', 80, 37, 4, 3)],
}
ICON_NAMES = ['shield', 'backpack', 'spirit', 'pet', 'cloak', 'talisman-tree', 'relic-scroll', 'charm-feather', *GEMS]


def source(name):
    im = Image.open(ROOT / f'img/planner/s-{name}.webp').convert('RGBA').resize((256, 256), Image.LANCZOS)
    a = np.asarray(im.filter(ImageFilter.UnsharpMask(2, 80, 2)), np.float32) / 255
    v = (a[..., :3] @ [0.3, 0.59, 0.11])[a[..., 3] > 0.8]
    lo, hi = np.percentile(v, (2, 99))
    return np.dstack([np.clip((a[..., :3] - lo) / (hi - lo), 0, 1), a[..., 3]])


def ovals(name):
    yy, xx = np.mgrid[0:256, 0:256] / 2
    m = np.zeros((256, 256))
    for kind, x, y, rx, ry in GEMS.get(name, []):
        u, v = np.abs(xx - x) / rx, np.abs(yy - y) / ry
        m = np.maximum(m, smooth(1.08, 0.92, u + v if kind == 'd' else np.hypot(u, v)))
    return m


def cabochons(name, a):
    """Выпуклые камни: блик сверху слева, отсвет снизу. Рисуются в яркости, цвет даст jewel()."""
    yy, xx = np.mgrid[0:256, 0:256] / 2
    lum = a[..., 0].copy()
    for kind, x, y, rx, ry in GEMS.get(name, []):
        if kind != 'c':
            continue
        u, v = (xx - x) / rx, (yy - y) / ry
        r = np.hypot(u, v)
        ball = 0.62 - 0.45 * r**3 + 0.35 * smooth(0.9, 0.2, np.hypot(u - 0.2, v - 0.45)) + 0.9 * smooth(0.34, 0.1, np.hypot(u + 0.35, v + 0.4))
        lum = np.where(r < 1.1, np.clip(ball, 0.05, 1), lum)
    return np.dstack([lum, lum, lum, a[..., 3]])


def blend(a, b, m):
    out = a.copy()
    out[..., :3] = a[..., :3] * (1 - m[..., None]) + b[..., :3] * m[..., None]
    return out


def glow(a, q, m, power):
    """Свет от камня падает на соседний металл."""
    c = np.array([int(QUALITY[q][i:i + 2], 16) / 255 for i in (1, 3, 5)])
    halo = nd.gaussian_filter(m * a[..., 3], 9)[..., None] * power
    out = a.copy()
    out[..., :3] = 1 - (1 - a[..., :3]) * (1 - halo * c)
    return out


def painted(name, q):
    if name == 'cloak':
        return cloak(q)
    if name == 'pet':  # голова волка: мех под цвет качества, глаза горят
        a = source('charm-wolf')
        fur = [(0, '#060505'), (0.3, mix('#2e2a2a', QUALITY[q], 0.14)), (0.6, mix('#7b726c', QUALITY[q], 0.2)), (0.85, mix('#cfc5ba', QUALITY[q], 0.18)), (1, '#ffffff')]
        m = ovals('charm-wolf')
        eyes = grade(ramp(a, jewel(q)), gain=1.5)
        return glow(blend(ramp(a, fur), eyes, m * (q > 1)), q, m, 0 if q < 2 else 1.6)
    a = source(name)
    if name == 'spirit':
        c = QUALITY[q]
        out = ramp(a, [(0, mix(c, '#04060a', 0.7)), (0.3, mix(c, '#04060a', 0.25)), (0.62, c), (0.85, mix(c, '#ffffff', 0.6)), (1, '#ffffff')])
        out[..., 3] *= smooth(117, 78, np.mgrid[0:256, 0:256][0] / 2)  # низ растворяется
        return grade(out, gain=1.1)
    if name == 'shield':
        inner = smooth(9, 15, nd.distance_transform_edt(a[..., 3] > 0.5))
        lum = a[..., 0]
        lion = smooth(0.0, 0.14, nd.gaussian_filter(lum, 1) - nd.gaussian_filter(lum, 14))
        bright = np.dstack([np.clip(a[..., :3] * 1.25 + 0.08, 0, 1), a[..., 3]])
        field = blend(ramp(np.dstack([np.clip(a[..., :3] * 0.7 + 0.3, 0, 1), a[..., 3]]), enamel(q)), ramp(bright, metal(q)), lion)
        return blend(ramp(a, metal(q)), field, inner)
    if name == 'backpack':
        lum = a[..., 0]
        out = blend(ramp(a, LEATHER), ramp(a, enamel(q)), np.full(lum.shape, 0.0 if q < 2 else 0.55))
        return blend(out, ramp(a, metal(q)), smooth(0.66, 0.86, lum))
    if name == 'mount':
        coat = {0: '#5a4638', 1: '#7a5a3e', 2: '#6b5236', 3: '#6c7684', 4: '#8a5a2c', 5: '#3a3044', 6: '#3a2420', 7: '#2a1a1c', 8: '#36545a', 9: '#e4dccb', 10: '#e8cfe2'}[q]
        body = ramp(a, [(0, '#050404'), (0.3, mix(coat, '#050404', 0.62)), (0.62, coat), (0.86, mix(coat, '#ffffff', 0.45)), (1, '#ffffff')])
        yy, xx = np.mgrid[0:256, 0:256] / 2
        mane = smooth(6, -6, xx - (74 - (yy - 40) * 0.12)) * (q > 1)  # грива слева от шеи
        m = ovals(name)
        out = blend(body, ramp(a, jewel(q)), mane * 0.62)
        return glow(blend(out, grade(ramp(a, jewel(q)), gain=1.7), m * (q > 1)), q, m, 0 if q < 2 else 1.6)
    if name == 'charm-feather':
        return ramp(a, jewel(q))
    if name == 'relic-scroll':
        yy, xx = np.mgrid[0:256, 0:256] / 2
        along = (xx - 64) * 0.55 - (yy - 64) * 0.83
        caps = smooth(27, 31, np.abs(along))
        return blend(ramp(a, enamel(q)), ramp(a, metal(q)), caps)
    if name == 'talisman-tree':
        tree = smooth(0.4, 0.62, a[..., 0]) * smooth(17, 22, nd.distance_transform_edt(a[..., 3] > 0.5))
        out = blend(ramp(a, metal(q)), grade(ramp(a, jewel(q)), gain=1.1), tree)
        return glow(out, q, tree, 0 if q < 2 else 0.5)
    m = ovals(name)
    base = ramp(a, BONE if name == 'relic-skull' else metal(q))
    if name == 'charm-wolf':
        base = ramp(a, metal(q))
    a = cabochons(name, a)
    if q < 2 and name in ('relic-skull', 'charm-wolf'):  # без света глазницы пустые
        return base
    stone = grade(ramp(np.dstack([np.clip(a[..., :3] * 0.85 + 0.12, 0, 1), a[..., 3]]), jewel(q)), sat=1.1)
    return glow(blend(base, stone, m), q, m, 0 if q < 2 else 1.3 if name == 'relic-skull' else 0.65)


# Плащ: какой рисунок и как перекрасить
CLOAKS = [
    ('ember', lambda a: grade(a, (1.1, 0.95, 0.8), 0.25, 0.8)),
    ('ember', lambda a: grade(a, (1.05, 0.95, 0.85), 0.45, 1.1)),
    ('green', lambda a: grade(a, sat=1.1, gain=1.25)),
    ('blue', lambda a: grade(a, sat=1.1, gain=1.3)),
    ('gold', lambda a: grade(a, (1.1, 1.0, 0.75), 1.2, 1.35)),
    ('violet', lambda a: grade(a, sat=1.1, gain=1.35)),
    ('ember', lambda a: grade(shift(a, 0.0, 0.08, 0.065, 1.1, 1.7, 0.3), gain=1.2)),
    ('red', lambda a: grade(a, sat=1.15, gain=1.35)),
    ('blue', lambda a: grade(shift(a, 0.62, 0.12, 0.475, 0.95, 1.5, 0.3), gain=1.25)),
    ('white', lambda a: grade(shift(a, 0.58, 0.12, 0.12, 0.35, 1.25, 0.1), (1.05, 1.0, 0.9), 1.0, 1.35)),
    ('violet', lambda a: grade(shift(a, 0.76, 0.12, 0.89, 0.7, 2.0, 0.3), gain=1.3)),
]


def cloak(q):
    name, paint = CLOAKS[q]
    return paint(np.asarray(Image.open(ROOT / f'img/character/c-{name}.webp').convert('RGBA'), np.float32) / 255)


def wings(q):
    a = np.asarray(Image.open(ROOT / 'img/character/wings.webp').convert('RGBA'), np.float32) / 255
    lum = np.clip((a[..., :3] @ [0.3, 0.59, 0.11]) * 2.1, 0, 1)
    a = np.dstack([lum, lum, lum, a[..., 3]])
    c = QUALITY[q]
    if q < 2:
        return ramp(a, [(0, '#050403'), (0.4, '#3d2c20' if q == 0 else '#5b4632'), (1, '#a08a74' if q == 0 else '#e0cba8')])
    if q == 9:
        return ramp(a, [(0, '#2a1c0c'), (0.22, '#a07a44'), (0.5, '#f0dcae'), (1, '#ffffff')])
    edge = '#fff3a0' if q == 6 else mix(c, '#ffffff', 0.75)
    return ramp(a, [(0, '#04040a'), (0.25, mix(c, '#06060c', 0.72)), (0.55, mix(c, '#06060c', 0.22)), (0.8, c), (1, edge)])


def bake(job):
    name, q = job
    if name == 'wings':
        im = trim(to_image(wings(q)), 30)
        if q == 7 and (OUT / 'body/wings-7.webp').exists():  # драконьи крылья снимает render.mjs
            im = trim(Image.open(OUT / 'body/wings-7.webp').convert('RGBA'), 30)
        else:
            im.save(OUT / f'body/wings-{q}.webp', quality=84, method=4)
    else:
        im = trim(to_image(painted(name, q)), 30)
        if name == 'cloak':
            im.save(OUT / f'body/cloak-{q}.webp', quality=84, method=4)
    finish(fit(im, pad=10), OUT / f'icon/{name}-{q}.webp')


if __name__ == '__main__':
    names = sys.argv[1].split(',') if len(sys.argv) > 1 else [*ICON_NAMES, 'wings']
    qs = [int(x) for x in sys.argv[2].split(',')] if len(sys.argv) > 2 else range(11)
    with ProcessPoolExecutor(6) as ex:
        list(ex.map(bake, [(n, q) for n in names for q in qs], chunksize=4))
