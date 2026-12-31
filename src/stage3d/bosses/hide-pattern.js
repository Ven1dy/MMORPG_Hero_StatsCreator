/**
 * Рисунок поверхности боссов: одна картинка на всех, четыре канала высоты без швов.
 * R - чешуя внахлест, G - камень, B - складки кожи, A - расстояние до трещины (0 - сама трещина).
 */
import { T } from '../kit/three.js';

const SIZE = 256;

const rnd = (i, s) => {
  const v = Math.sin(i * 127.1 + s * 311.7) * 43758.5453;
  return v - Math.floor(v);
};

/* Шум на квадрате без шва: n - число узлов по стороне */
function lattice(n, seed) {
  const a = Float32Array.from({ length: n * n }, (_, i) => rnd(i, seed));
  return (u, v) => {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y),
      s = (x - i) ** 2 * (3 - 2 * (x - i)),
      t = (y - j) ** 2 * (3 - 2 * (y - j)),
      at = (p, q) => a[(p % n) + (q % n) * n];
    return (at(i, j) * (1 - s) + at(i + 1, j) * s) * (1 - t) + (at(i, j + 1) * (1 - s) + at(i + 1, j + 1) * s) * t;
  };
}

/* Ячейки: разница расстояний до двух ближних центров, 0 - граница ячеек. n - ячеек по стороне */
function cells(n, seed) {
  const c = Array.from({ length: n * n }, (_, i) => [rnd(i, seed), rnd(i, seed + 7)]);
  return (u, v) => {
    const x = u * n,
      y = v * n,
      i = Math.floor(x),
      j = Math.floor(y);
    let a = 9,
      b = 9;
    for (let q = j - 1; q <= j + 1; q++)
      for (let p = i - 1; p <= i + 1; p++) {
        const e = c[((p + n) % n) + ((q + n) % n) * n],
          d = Math.hypot(p + e[0] - x, q + e[1] - y);
        if (d < a) ((b = a), (a = d));
        else if (d < b) b = d;
      }
    return b - a;
  };
}

/* Чешуя: 8 рядов на квадрат, у каждой чешуйки продольное ребро и приподнятый нижний край */
function scale(u, v) {
  let best = 0;
  const y = v * 8,
    row = Math.floor(y);
  for (let r = row - 1; r <= row + 1; r++) {
    const x = u * 8 - (r & 1) * 0.5,
      dx = x - Math.floor(x) - 0.5,
      dy = y - r - 0.5,
      d = Math.sqrt(dx * dx * 2.1 + (dy < 0 ? dy * 0.8 : dy * 1.2) ** 2);
    best = Math.max(best, (1 - d * 1.12) * (0.72 - dy * 0.38) + 0.12 * Math.max(0, 1 - Math.abs(dx) * 9) * (d < 0.6 ? 1 : 0));
  }
  return best;
}

let texture;
export const hidePattern = () => texture;

/* Нарисовать один раз, до первого материала. rest() - пауза между строками */
export async function drawPattern(rest) {
  if (texture) return;
  const d = new Uint8Array(SIZE * SIZE * 4),
    [n1, n2, n3, n4] = [lattice(5, 1), lattice(13, 2), lattice(33, 3), lattice(80, 4)],
    [big, chips, skin] = [cells(5, 5), cells(11, 6), cells(19, 7)];
  for (let y = 0, o = 0; y < SIZE; y++) {
    await rest();
    for (let x = 0; x < SIZE; x++, o += 4) {
      const u = x / SIZE,
        v = y / SIZE,
        soft = n1(u, v) * 0.5 + n2(u, v) * 0.3 + n3(u, v) * 0.2,
        /* изогнутые границы ячеек. Сдвиг сам повторяется, поэтому шва нет */
        a = (u + 0.05 * n2(u, v) + 1) % 1,
        b = (v + 0.05 * n2(v, u) + 1) % 1;
      d[o] = 255 * Math.max(0, Math.min(1, scale(u, v)));
      d[o + 1] = 255 * Math.min(1, soft * 0.6 + Math.min(0.25, chips(a, b)) * 0.8 + n4(u, v) * 0.2);
      d[o + 2] = 255 * Math.min(1, Math.min(0.45, skin(a, b)) * 1.5 + soft * 0.35);
      d[o + 3] = 255 * Math.min(1, big(a, b) * 1.6 + n3(u, v) * 0.06);
    }
  }
  const t = new T.DataTexture(d, SIZE, SIZE);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  t.magFilter = T.LinearFilter;
  t.minFilter = T.LinearMipmapLinearFilter;
  t.generateMipmaps = true;
  t.anisotropy = 4;
  t.needsUpdate = true;
  texture = t;
}
