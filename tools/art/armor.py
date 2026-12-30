"""Доспехи одиннадцати качеств: слои на герое и иконки. python tools/art/armor.py

Берет облики из img/character, приводит к одной позе и режет по слотам.
Нужны numpy, scipy, Pillow. Итог: img/gear/body, img/gear/icon и layers.json с местами слоев.
Можно пересчитать только часть качеств: python tools/art/armor.py 4 7
"""
import json
import sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw
from scipy import ndimage as nd
from scipy.interpolate import RBFInterpolator

sys.path.insert(0, str(Path(__file__).parent))
from icons import armor_icons  # noqa: E402
from poses import ORDER, POINTS, SLOTS  # noqa: E402
from tint import grade, hue_mask, shift, smooth, to_hsv  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'img/character', ROOT / 'img/gear'
W, H = 768, 1152


def load(name):
    return np.asarray(Image.open(SRC / f'{name}.webp').convert('RGBA'), np.float32) / 255


def rust(a):
    return grade(a, (1.12, 0.86, 0.66), 0.45, 0.72, 1.05)


def divine(a):
    """Сталь становится белой эмалью, красное - кремовым, золото ярче."""
    h, s, v = to_hsv(a[..., :3])
    cloth = hue_mask(h, s, 0.0, 0.055, 0.5)[..., None]
    steel = ((1 - smooth(0.45, 0.72, s)) * smooth(0.02, 0.16, v))[..., None]
    lum = (a[..., :3] @ [0.3, 0.59, 0.11])[..., None]
    out = np.clip(a[..., :3] * [1.45, 1.35, 1.1], 0, 1)
    white = np.clip(lum ** 0.6 * 1.42 * np.array([1, 0.97, 0.9]), 0, 1)
    ivory = np.clip(lum ** 0.55 * 1.5 * np.array([1, 0.93, 0.76]), 0, 1)
    out = out * (1 - steel) + white * steel
    return np.dstack([out * (1 - cloth) + ivory * cloth, a[..., 3]])


def celestial(a):
    """Фиолетовое - розовое, сталь - светлое серебро."""
    a = shift(a, 0.76, 0.13, 0.89, 0.85, 1.25)
    h, s, v = to_hsv(a[..., :3])
    steel = (1 - smooth(0.25, 0.45, s))[..., None]
    lum = (a[..., :3] @ [0.3, 0.59, 0.11])[..., None]
    silver = np.clip(lum ** 0.64 * 1.32 * np.array([1, 0.95, 1.04]), 0, 1)
    return np.dstack([np.clip(a[..., :3] * 1.12, 0, 1) * (1 - steel) + silver * steel, a[..., 3]])


# Качество: семейство позы, рисунок, перекраска
LOOKS = [
    ('s', 'a2', rust),
    ('s', 'a2', lambda a: a),
    ('s', 'a3', lambda a: grade(a, sat=1.2, gain=1.08)),
    ('s', 'w2', lambda a: grade(shift(a, 0.975, 0.05, 0.6, 1.5, 1.4, 0.3), (0.93, 1.0, 1.14), gain=1.15)),
    ('g', 'w3', lambda a: grade(a, sat=1.05, gain=1.12)),
    ('m', 'm4', lambda a: grade(a, (1.0, 0.93, 1.14), sat=1.15, gain=1.08)),
    ('m', 'm5', lambda a: grade(a, (1.15, 0.98, 0.82), sat=1.2, gain=1.1)),
    ('d', 'w4', lambda a: grade(a, gain=1.18)),
    ('d', 'w5', lambda a: grade(shift(a, 0.56, 0.11, 0.475, 1.0, 1.15), (0.96, 1.05, 1.02), gain=1.2)),
    ('g', 'w3', divine),
    ('m', 'm4', celestial),
]
NAMES = ['head', 'shoulders', 'chest', 'bracers', 'hands', 'belt', 'legs', 'feet']


def area(polys, soft=1.2):
    m = Image.new('L', (W * 2, H * 2), 0)
    d = ImageDraw.Draw(m)
    for p in polys:
        d.polygon([(x * 2, y * 2) for x, y in p], fill=255)
    return nd.gaussian_filter(np.asarray(m.resize((W, H), Image.LANCZOS), np.float32) / 255, soft)


def slot_masks(fam):
    p = SLOTS[fam]
    m = {k: area(v) for k, v in p.items()}
    m['bracers'] *= 1 - m['hands']
    m['legs'] *= (1 - m['hands']) * (1 - m['bracers']) * (1 - m['feet'])
    waist = max(y for x, y in p['belt'][0][:2]) + 25
    top = 1 - smooth(waist, waist + 4, np.arange(H, dtype=np.float32))[:, None]
    m['chest'] = top * np.ones((1, W), np.float32) * (1 - m['head']) * (1 - m['shoulders']) * (1 - m['bracers']) * (1 - m['hands'])
    return m


def warp_field(fam):
    """Откуда брать каждую точку общей позы."""
    i = ORDER.index(fam)
    dst = np.array([p[0] for p in POINTS], float)
    src = np.array([p[i] for p in POINTS], float)
    gx, gy = np.meshgrid(np.arange(0, W + 8, 8), np.arange(0, H + 8, 8))
    f = RBFInterpolator(dst, src - dst, kernel='thin_plate_spline', smoothing=20)(np.c_[gx.ravel(), gy.ravel()])
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    at = [yy / 8, xx / 8]
    dx, dy = (nd.map_coordinates(f[:, k].reshape(gx.shape), at, order=1) for k in (0, 1))
    return [yy + dy, xx + dx]


def warp(img, field):
    """Деформация всего облика. Цвет заранее продлен за край, поэтому каемки нет."""
    ch = [nd.map_coordinates(img[..., k], field, order=1 if k == 3 else 3, prefilter=k != 3) for k in range(4)]
    return np.clip(np.dstack(ch), 0, 1)


def bleed(img):
    """Продлить цвет края наружу: под прозрачными точками иначе черное."""
    _, (iy, ix) = nd.distance_transform_edt(img[..., 3] < 0.6, return_indices=True)
    return np.dstack([img[iy, ix, :3], img[..., 3]])


def save_layer(img, path, scale=1.0):
    im = Image.fromarray((np.clip(img, 0, 1) * 255).astype(np.uint8), 'RGBA')
    box = im.getchannel('A').point(lambda v: 255 if v > 8 else 0).getbbox()
    im = im.crop(box)
    if scale != 1:
        im = im.resize((round(im.width * scale), round(im.height * scale)), Image.LANCZOS)
    im.save(path, quality=86, method=5)
    return [round(v, 2) for v in (box[0] / W * 100, box[1] / H * 100, (box[2] - box[0]) / W * 100)]


def bake(q):
    fam, name, paint = LOOKS[q]
    src = paint(load(name))
    masks = slot_masks(fam)
    boxes = {}
    posed, cut = bleed(src), masks
    if fam != 'm':
        field = warp_field(fam)
        posed = warp(posed, field)
        cut = {k: nd.map_coordinates(v, field, order=1) for k, v in masks.items()}
    for k in NAMES:
        if k == 'head' and fam == 's':
            continue
        layer = posed.copy()
        # сапог заходит под поножи: стык не виден, даже если вещи из разных комплектов
        shaft = smooth(895, 910, np.arange(H))[:, None] * np.minimum(cut['feet'] + cut['legs'], 1)
        layer[..., 3] *= cut[k] if k != 'feet' else shaft
        boxes[k] = save_layer(layer, OUT / f'body/{k}-{q}.webp')
    if q == 1:  # одежда под доспехом: тот же кожаный облик, но темнее и по частям
        under = grade(posed, (0.95, 0.97, 1.0), 0.55, 0.72)
        for k in ('body', 'head', 'hands', 'feet'):
            part = (posed if k == 'head' else under).copy()
            part[..., 3] *= cut[k] if k != 'body' else (1 - cut['head']) * (1 - cut['hands']) * (1 - cut['feet'])
            boxes['base' if k == 'body' else 'base-' + k] = save_layer(part, OUT / f"body/base{'' if k == 'body' else '-' + k}.webp")
    boxes.update(armor_icons(q, fam, src, masks, OUT))
    return q, boxes


if __name__ == '__main__':
    for d in ('body', 'icon'):
        (OUT / d).mkdir(parents=True, exist_ok=True)
    path = Path(__file__).parent / 'layers.json'
    data = json.loads(path.read_text()) if path.exists() else {}
    todo = [int(x) for x in sys.argv[1:]] or range(11)
    with ProcessPoolExecutor(min(6, len(todo))) as ex:
        for q, boxes in ex.map(bake, todo):
            data |= {f'{k}-{q}' if not k.startswith('base') else k: v for k, v in boxes.items()}
    path.write_text(json.dumps(dict(sorted(data.items())), indent=0))
