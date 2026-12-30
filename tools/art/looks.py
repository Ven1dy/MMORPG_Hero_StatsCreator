"""Облики брони: какой рисунок берет каждое качество и как он перекрашен."""
import numpy as np

from tint import grade, hue_mask, shift, smooth, to_hsv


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
