"""Иконки доспехов: вырезка слота, центрирование, свет и тень."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageFilter
from scipy import ndimage as nd

from tint import grade, ramp, smooth

SIZE = 192
ROOT = Path(__file__).resolve().parents[2]


def to_image(a):
    return Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8), 'RGBA')


def trim(im, floor=20):
    return im.crop(im.getchannel('A').point(lambda v: 255 if v > floor else 0).getbbox())


def fit(im, size=SIZE, pad=10):
    k = min((size - pad * 2) / im.width, (size - pad * 2) / im.height)
    im = im.resize((max(1, round(im.width * k)), max(1, round(im.height * k))), Image.LANCZOS)
    out = Image.new('RGBA', (size, size))
    out.alpha_composite(im, ((size - im.width) // 2, (size - im.height) // 2))
    return out


def finish(im, path):
    """Четкость и тонкий темный контур, чтобы вещь читалась на любом фоне."""
    im = im.filter(ImageFilter.UnsharpMask(1.6, 70, 2))
    a = np.asarray(im, np.float32) / 255
    edge = np.clip(nd.gaussian_filter(a[..., 3], 1.6) * 1.9, 0, 1)
    out = np.dstack([a[..., :3] * a[..., 3:] / np.maximum(edge, 1e-3)[..., None], np.maximum(edge * 0.9, a[..., 3])])
    out[..., :3] = np.where(a[..., 3:] > 0.98, a[..., :3], np.clip(out[..., :3], 0, 1))
    to_image(out).save(path, quality=84, method=5)


def biggest(a, n=1):
    """Оставить n крупнейших кусков: убирает обрывки соседних слотов."""
    lab, cnt = nd.label(a[..., 3] > 0.3)
    if cnt > n:
        sizes = nd.sum(np.ones_like(lab), lab, range(1, cnt + 1))
        keep = np.isin(lab, np.argsort(sizes)[-n:] + 1)
        a = a.copy()
        a[..., 3] *= nd.binary_dilation(keep, iterations=3)
    return a


def side(a, right):
    a = a.copy()
    if right:
        a[:, :400, 3] = 0
    else:
        a[:, 400:, 3] = 0
    return trim(to_image(biggest(a)))


def pair(l, r, gap, drop=0):
    """Две половины рядом: перчатки, сапоги."""
    w = l.width + r.width + gap
    out = Image.new('RGBA', (w, max(l.height, r.height + drop)))
    out.alpha_composite(l, (0, 0))
    out.alpha_composite(r, (l.width + gap, drop))
    return out


HELMETS = {
    0: [(0, '#0d0705'), (0.25, '#34221a'), (0.5, '#6d4a35'), (0.75, '#9c7a60'), (1, '#c9b49c')],
    1: [(0, '#0a0a0b'), (0.25, '#2d2d2f'), (0.5, '#6b6a6a'), (0.75, '#aaa8a4'), (1, '#f6f2ea')],
    2: [(0, '#050a07'), (0.25, '#22322a'), (0.5, '#55705d'), (0.75, '#9dbb9f'), (1, '#f0ffec')],
    3: [(0, '#05070c'), (0.25, '#25303f'), (0.5, '#5d7088'), (0.75, '#a5b9d0'), (1, '#ffffff')],
}
CREST = [(0, '#120904'), (0.3, '#4a2c12'), (0.6, '#a8742f'), (0.85, '#e6bd70'), (1, '#fff3cf')]


def plain_helmet(q):
    im = Image.open(ROOT / 'img/planner/s-helmet.webp').convert('RGBA')
    im = im.resize((256, 256), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 90, 2))
    a = np.asarray(im, np.float32) / 255
    out = ramp(np.dstack([smooth(0.08, 0.86, a[..., :3]), a[..., 3]]), HELMETS[q])
    yy, xx = np.mgrid[0:256, 0:256]
    # гребень и нижний край другого металла: шлем перестает быть одноцветным
    crest = np.clip(smooth(13, 9, np.abs(xx - 128)) * smooth(150, 120, yy) + smooth(196, 206, yy), 0, 1)[..., None] * (q > 0)
    trimmed = ramp(np.dstack([smooth(0.1, 0.8, a[..., :3]), a[..., 3]]), CREST)
    return trim(to_image(np.dstack([out[..., :3] * (1 - crest) + trimmed[..., :3] * crest, a[..., 3]])))


def empty_face(a):
    """В открытом шлеме золотого воина вместо лица темнота."""
    yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    m = smooth(1.08, 0.94, np.hypot((xx - 406) / 34, (yy - 160) / 44)) * smooth(372, 377, xx) * smooth(443, 438, xx)
    a = a.copy()
    a[..., :3] = a[..., :3] * (1 - m[..., None]) + np.array([0.035, 0.03, 0.035]) * m[..., None]
    a[..., 3] *= 1 - smooth(199, 203, yy)
    return a


def armor_icons(q, fam, src, masks, out):
    def cut(k, extra=None):
        a = src.copy()
        a[..., 3] *= masks[k] if extra is None else extra
        return a

    boxes, save = {}, lambda im, k, pad=12: finish(fit(im, pad=pad), out / f'icon/{k}-{q}.webp')
    if fam == 's':
        im = plain_helmet(q)
        im.save(out / f'body/head-{q}.webp', quality=88, method=5)
        w = 138
        boxes['head'] = [round(v, 2) for v in ((397 - w / 2) / 7.68, 36 / 11.52, w / 7.68)]
    else:
        a = cut('head')
        im = trim(to_image(biggest(empty_face(a) if fam == 'g' else a)))
    save(im, 'helmet')
    save(side(cut('shoulders'), fam == 'd'), 'shoulders')
    yy, xx = np.mgrid[0:src.shape[0], 0:src.shape[1]]
    lo, hi = {'m': (292, 487), 'g': (288, 490), 's': (292, 492), 'd': (252, 458)}[fam]
    waist = {'m': 425, 'g': 446, 's': 396, 'd': 412}[fam]
    torso = masks['chest'] * smooth(lo - 4, lo + 2, xx) * smooth(hi + 4, hi - 2, xx)
    torso = np.maximum(torso, masks['shoulders'] * (xx > 165) * (xx < 605)) * smooth(waist + 2, waist - 2, yy)
    a = cut('chest', torso)
    if fam == 'g':  # шея в вороте
        m = smooth(1.15, 0.9, np.hypot((xx - 408) / 36, (yy - 208) / 22))[..., None]
        a[..., :3] *= 1 - m * 0.94
    save(trim(to_image(biggest(a))), 'body', 8)
    save(side(cut('bracers'), False), 'bracers')
    wrist = {'m': 550, 'g': 553, 's': 518, 'd': 547}[fam]
    glove = np.maximum(masks['hands'], masks['bracers'] * smooth(wrist - 78, wrist - 70, yy)) * (xx < 400)
    hand = side(cut('hands', glove), False)
    left, right = (h.rotate(r, Image.BICUBIC, expand=True) for h, r in ((hand, 14), (hand.transpose(Image.FLIP_LEFT_RIGHT), -14)))
    save(pair(trim(left), trim(right), -14, 10), 'gloves')
    low = {'m': 575, 'g': 600, 's': 548, 'd': 600}[fam]
    save(trim(to_image(biggest(cut('belt', masks['belt'] * smooth(low, low - 40, yy))))), 'belt', 8)
    save(trim(to_image(biggest(cut('legs', np.maximum(masks['legs'], masks['belt']))))), 'legs', 8)
    top = {'m': 850, 'g': 855, 's': 850, 'd': 885}[fam]
    feet = cut('feet', np.maximum(masks['feet'], masks['legs'] * smooth(top, top + 6, yy)))
    save(pair(side(feet, False), side(feet, True), 4), 'boots')
    return boxes
