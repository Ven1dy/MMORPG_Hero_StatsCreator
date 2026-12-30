"""Плащи и крылья: перекраска готовых рисунков из img/character."""
import numpy as np
from PIL import Image

from icons import ROOT
from palette import QUALITY, mix
from tint import grade, ramp, shift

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
