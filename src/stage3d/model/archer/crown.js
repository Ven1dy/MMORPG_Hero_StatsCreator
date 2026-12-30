/**
 * Венец поверх капюшона: у качеств 4-6 обруч с камнем и перьями, у 7-10 каждый со своим силуэтом.
 */
import { addGlow } from '../../kit/glow.js';
import { addMesh } from '../../kit/shapes.js';
import { T } from '../../kit/three.js';
import { keepApart } from '../merge.js';
import { jewel, plume } from './details.js';
import { hoodMap } from './hood.js';
import { aim, leaf, spot } from './maps.js';
import { cordProfile, rimProfile, sweep } from './mesh.js';
import { addPlate, leafWidth } from './plate.js';

const V = T.Vector3;

/* Лист от точки капюшона (p, k): dir - направление, l и w - размеры, curl - загиб */
function ray(to, m, f, p, k, dir, l, w, curl = 0, { vein = 0, face = [0, 0.3, 1], h = 0.012, wide = 0.3 } = {}) {
  const map = leaf(aim(f(p, k, h).toArray(), dir, face), 2.5, curl);
  addPlate(to, map, { y0: -0.02, y1: l, half: leafWidth(w, wide, 0.6, 0.5), th: 0.011, ridge: 0.018, free: true, slim: true }, m, { rim: 0.007, vein });
}

const LOOKS = {
  /* 7: терновый венец, шипы назад */
  7(to, m, f) {
    for (const s of [-1, 1])
      [[0.14, 0.2, 0.55], [0.3, 0.26, 0.85], [0.46, 0.22, 1.15]].forEach(([p, l, a]) => ray(to, m, f, s * p, 0.2, [s * Math.sin(a), Math.cos(a), -0.35], l, 0.024, 0.9, { wide: 0.2 }));
    ray(to, m, f, 0, 0.16, [0, 1, 0.05], 0.22, 0.032, 0.8);
  },
  /* 8: крылатый шлем, по два плавника от висков назад и вверх */
  8(to, m, f) {
    for (const s of [-1, 1])
      [[0.5, 0.5, 0.62, 0.066], [0.6, 0.3, 0.44, 0.055], [0.42, 0.75, 0.36, 0.045]].forEach(([p, y, l, w]) => ray(to, m, f, s * p, 0.2, [s * 0.48, y + 0.35, -0.6], l, w, 0.8, { vein: 4, face: [s, 0.3, 0.7] }));
    ray(to, m, f, 0, 0.16, [0, 0.9, -0.3], 0.26, 0.042, 1, { vein: 2 });
  },
  /* 9: солнечная тиара, лучи разной длины */
  9(to, m, f) {
    for (let i = -4; i <= 4; i++) {
      const a = i * 0.26,
        l = (i % 2 ? 0.24 : 0.4) - Math.abs(i) * 0.022 + (i ? 0 : 0.1);
      ray(to, m, f, i * 0.1, 0.2, [Math.sin(a), Math.cos(a), -0.12], l, i % 2 ? 0.022 : 0.034, 0.25, { wide: 0.25 });
    }
  },
  /* 10: ветвистые рога и парящие осколки между ними */
  10(to, m, f, x) {
    for (const s of [-1, 1]) {
      const root = f(s * 0.36, 0.24, 0),
        stem = new T.CatmullRomCurve3([root, root.clone().add(new V(s * 0.12, 0.13, -0.04)), root.clone().add(new V(s * 0.2, 0.33, -0.09)), root.clone().add(new V(s * 0.15, 0.56, -0.08))]),
        line = Array.from({ length: 16 }, (_, i) => ({ p: stem.getPoint(i / 15), n: new V(0, 0, 1) }));
      addMesh(sweep(line, cordProfile(0.026, 0.02, 7), { size: t => 1.15 - t * 1.05 }), m.trim, to);
      [[0.25, 0.75, 0.5, 0.2], [0.5, 0.6, 0.7, 0.24], [0.72, -0.35, 0.95, 0.2], [0.8, 0.45, 0.9, 0.18]].forEach(([t, dx, dy, l]) =>
        addPlate(to, leaf(aim(stem.getPoint(t).toArray(), [s * dx, dy, -0.1], [0, 0.1, 1]), 2.5, 0.8), { y0: 0, y1: l, half: leafWidth(0.03, 0.4, 0.5, 0.5), th: 0.01, ridge: 0.014, free: true, slim: true }, m, { rim: 0.006, vein: 2 }),
      );
    }
    ray(to, m, f, 0, 0.16, [0, 1, 0.05], 0.24, 0.045, 0.6, { vein: 3 });
    x.extra((g, p, tick) => {
      const float = keepApart(new T.Group());
      [[0, 4.2, 0.062], [-0.1, 4.08, 0.03], [0.1, 4.08, 0.03]].forEach(([a, y, r]) => addMesh(new T.OctahedronGeometry(r).scale(0.55, 1.35, 0.55), p.gem, float, [a, y, 0.12]));
      addGlow(p.gem.color, 0.42, 0.4, [0, 4.18, 0.14], float);
      g.add(float);
      tick.push(t => (float.position.y = Math.sin(t * 1.3) * 0.018));
    });
  },
};

export function buildCrown(to, m, x) {
  if (m.q < 4) return;
  const f = hoodMap(m.q),
    end = m.q > 6 ? 0.62 : 0.52,
    band = (k, h) => Array.from({ length: 29 }, (_, i) => {
      const p = (i / 14 - 1) * end;
      return spot(f, p, k - 0.05 * (Math.abs(p) / end) ** 2, h);
    });
  addMesh(sweep(band(0.2, 0.016), [[-0.02, 0], [-0.017, 0.012], [0, 0.017], [0.017, 0.012], [0.02, 0]]), m.metal, to);
  for (const k of [0.175, 0.226]) addMesh(sweep(band(k, 0.018), rimProfile(0.006, 0.007, 5)), m.trim, to);
  /* Подвеска на лбу: лист острием к клюву */
  const drop = (a, y, h = 0) => f(a, y, h);
  addPlate(to, drop, { y0: 0.24, y1: 0.03, half: leafWidth(0.05 + m.rich * 0.012, 0.35, 0.5), th: 0.013, ridge: 0.014, h: 0.022 }, m, { rim: 0.007 });
  jewel(to, spot(f, 0, 0.17, 0.05), 0.022 + (m.q > 6 ? 0.008 : 0), 0.036 + (m.q > 6 ? 0.012 : 0), m, Math.PI);
  for (const s of [-1, 1]) {
    jewel(to, spot(f, s * end * 0.97, 0.155, 0.02), 0.024, 0.032, m);
    if (m.q < 7)
      for (let i = 0; i < m.q - 3; i++)
        if (s < 0 || m.q === 6) plume(to, aim(f(s * end * 0.97, 0.17, 0.02).toArray(), [s * (0.3 + i * 0.16), 0.75 - i * 0.22, -0.75], [s, 0.2, 0.4]), 0.036, 0.4 - i * 0.05, 0.05, m.feather, i);
  }
  LOOKS[m.q]?.(to, m, f, x);
  if (m.rich > 2) x.glow(0.26, 0.3 + m.tier.glow * 0.2, f(0, 0.17, 0.09).toArray());
}
