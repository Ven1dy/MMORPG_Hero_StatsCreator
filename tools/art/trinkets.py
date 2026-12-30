"""Раскраска одного рисунка слота: щит, украшения, особые предметы, спутники."""
import numpy as np
from scipy import ndimage as nd

from gems import blend, cabochons, glow, ovals, source
from palette import BONE, LEATHER, QUALITY, enamel, jewel, metal, mix
from tint import grade, ramp, smooth


def painted(name, q):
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
