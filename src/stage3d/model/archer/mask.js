/**
 * Лицо в тени капюшона: темная ткань, светящиеся глаза и маска на нижнюю половину лица.
 */
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { step, table } from './curves.js';
import { jewel, rivets } from './details.js';
import { spot, trace } from './maps.js';
import { rimProfile, surface, sweep } from './mesh.js';

const V = T.Vector3;

/* Лицо: высота, полуширина, глубина от оси головы */
const FACE = table([
  [3.05, 0.09, 0.14],
  [3.13, 0.135, 0.2],
  [3.22, 0.165, 0.215],
  [3.32, 0.185, 0.215],
  [3.42, 0.195, 0.225],
  [3.52, 0.19, 0.22],
  [3.6, 0.15, 0.17],
]);

/* Место на лице: a - угол от носа, y - высота. Нос и глазницы вылеплены */
const face = (a, y, h = 0) => {
  const [w, d] = FACE(y),
    nose = 0.05 * Math.exp(-((a / 0.17) ** 2)) * step(3.45, 3.29, y) * step(3.16, 3.25, y),
    eye = -0.024 * Math.exp(-(((Math.abs(a) - 0.42) / 0.2) ** 2) - ((y - 3.385) / 0.032) ** 2),
    r = 1 + (h + nose + eye) / Math.hypot(w * Math.sin(a), d * Math.cos(a));
  return new V(Math.sin(a) * w * r, y, 0.055 + Math.cos(a) * d * r);
};

/* Глаз: узкий миндаль, внешний угол выше */
function eye(side, h, k) {
  return surface(10, 4, (u, v) => {
    const t = u * 2 - 1,
      open = 0.0155 * k * (1 - t * t) ** 0.7 * (t < 0 ? 0.8 : 1);
    return face(side * (0.42 + t * 0.235 * k), 3.382 + t * 0.017 + (v * 2 - 1) * open, h);
  });
}

export function buildMask(to, m, x) {
  addMesh(surface(24, 14, (u, v) => face((u * 2 - 1) * 1.7, 3.05 + v * 0.55, 0.004)), m.gloom, to);

  for (const s of [-1, 1]) {
    addMesh(eye(s, 0.012, 1), m.eyes, to);
    if (m.tier.glow > 0.2) x.glow([0.17, 0.09], 0.3 + m.tier.glow * 0.35, face(s * 0.44, 3.385, 0.04).toArray());
  }

  /* Маска: верх поднимается к вискам, по оси острое ребро, у щек выпуклые грани */
  const steel = m.q > 1,
    top = a => 3.325 + 0.03 * Math.exp(-((a / 0.16) ** 2)) + 0.05 * step(0.5, 1.5, Math.abs(a)),
    low = a => 3.045 + 0.05 * step(0.2, 1.4, Math.abs(a)),
    shell = (a, v, h = 0) => {
      const y = low(a) + (top(a) - low(a)) * v,
        beak = 0.028 * Math.max(0, 1 - Math.abs(a) / 0.5) * Math.sin(Math.PI * Math.min(1, v * 1.1)),
        cheek = 0.014 * Math.exp(-(((Math.abs(a) - 0.8) / 0.22) ** 2) - ((v - 0.62) / 0.25) ** 2),
        fold = steel ? 0 : Math.sin(v * 22 + Math.abs(a) * 3) * 0.005;
      return face(a, y, 0.02 + beak + cheek + fold + h);
    };
  addMesh(surface(36, 10, (u, v) => shell((u * 2 - 1) * 1.62, v)), steel ? m.metal : m.coat, to);
  const rim = v => trace(shell, Array.from({ length: 25 }, (_, i) => [-1.6 + (i / 24) * 3.2, v]), 0.002, 32);
  addMesh(sweep(rim(1), rimProfile(0.008, 0.008)), m.trim, to);
  if (!steel) return;

  /* Прорези для дыхания и накладные линии скул */
  for (const s of [-1, 1]) {
    for (let i = 0; i < 3; i++)
      addMesh(
        sweep(trace(shell, [[s * (0.2 + i * 0.13), 0.5 - i * 0.03], [s * (0.27 + i * 0.13), 0.22 + i * 0.05]], 0.001, 6), rimProfile(0.007, 0.003), {
          size: t => 1.25 - Math.abs(t - 0.4) * 1.2,
        }),
        m.dark,
        to,
      );
    addMesh(
      sweep(trace(shell, [[s * 0.12, 0.8], [s * 0.5, 0.72], [s * 0.9, 0.8], [s * 1.35, 0.93]], 0.002, 16), rimProfile(0.006, 0.007), { size: t => 1.2 - t * 0.6 }),
      m.trim,
      to,
    );
  }
  rivets(to, shell, [[-1.1, 0.62], [1.1, 0.62], [-1.2, 0.3], [1.2, 0.3]], m.trim, 0.009);
  if (m.rich > 1) jewel(to, spot(shell, 0, 0.9, 0.006), 0.014, 0.022, m);
}
