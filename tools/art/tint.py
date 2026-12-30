"""Перекраска рисунков: сдвиг оттенка, ржавчина, осветление стали. Картинка - массив RGBA от 0 до 1."""
import numpy as np


def to_hsv(rgb):
    mx, mn = rgb.max(-1), rgb.min(-1)
    d = mx - mn
    r, g, b = rgb[..., 0], rgb[..., 1], rgb[..., 2]
    safe = np.where(d > 1e-6, d, 1)
    h = np.where(mx == r, ((g - b) / safe) % 6, np.where(mx == g, (b - r) / safe + 2, (r - g) / safe + 4)) / 6
    return np.where(d > 1e-6, h, 0), np.where(mx > 1e-6, d / np.maximum(mx, 1e-6), 0), mx


def to_rgb(h, s, v):
    k = (np.array([5, 3, 1]) + h[..., None] * 6) % 6
    return v[..., None] * (1 - s[..., None] * np.clip(np.minimum(k, 4 - k), 0, 1))


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def hue_mask(h, s, center, width, floor=0.25):
    """Где цвет близок к center (0..1): мягкая маска."""
    d = np.abs((h - center + 0.5) % 1 - 0.5)
    return (1 - smooth(width * 0.7, width, d)) * smooth(floor * 0.6, floor * 1.3, s)


def shift(img, center, width, target, sat=1.0, val=1.0, floor=0.25):
    """Перевести один цвет в другой, остальное не трогать."""
    out = img.copy()
    h, s, v = to_hsv(img[..., :3])
    m = hue_mask(h, s, center, width, floor)[..., None]
    new = to_rgb(np.full_like(h, target), np.clip(s * sat, 0, 1), np.clip(v * val, 0, 1))
    out[..., :3] = img[..., :3] * (1 - m) + new * m
    return out


def grade(img, color=(1, 1, 1), sat=1.0, gain=1.0, gamma=1.0):
    """Общий тон: насыщенность, яркость, оттенок."""
    out = img.copy()
    rgb = img[..., :3]
    lum = (rgb @ [0.3, 0.59, 0.11])[..., None]
    out[..., :3] = np.clip((lum + (rgb - lum) * sat) * np.array(color) * gain, 0, 1) ** gamma
    return out


def ramp(img, stops, keep=0.0):
    """Раскрасить серый рисунок по яркости. stops: [(яркость, '#rrggbb'), ...]"""
    lum = img[..., :3] @ [0.3, 0.59, 0.11]
    xs = [x for x, _ in stops]
    cols = np.array([[int(c[i:i + 2], 16) / 255 for i in (1, 3, 5)] for _, c in stops])
    out = img.copy()
    new = np.stack([np.interp(lum, xs, cols[:, i]) for i in range(3)], -1)
    out[..., :3] = new * (1 - keep) + img[..., :3] * keep
    return out
