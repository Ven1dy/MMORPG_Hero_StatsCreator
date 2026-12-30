"""Камни на рисунках: где они лежат, как выглядят и как светят на металл."""
import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

from icons import ROOT
from palette import QUALITY
from tint import smooth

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
