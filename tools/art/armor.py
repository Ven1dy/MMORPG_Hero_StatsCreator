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
from looks import LOOKS  # noqa: E402
from poses import ORDER, POINTS, SLOTS  # noqa: E402
from tint import grade, smooth  # noqa: E402

ROOT = Path(__file__).resolve().parents[2]
SRC, OUT = ROOT / 'img/character', ROOT / 'img/gear'
W, H = 768, 1152


def load(name):
    return np.asarray(Image.open(SRC / f'{name}.webp').convert('RGBA'), np.float32) / 255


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
