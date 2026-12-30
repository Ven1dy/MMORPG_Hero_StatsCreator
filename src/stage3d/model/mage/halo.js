/**
 * Рога и нимб венца, парящие осколки.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { crystalGeometry } from './gems.js';
import { hoodAt } from './hood.js';
import { addPlate, cord } from './metal.js';
import { mix } from './numbers.js';
import { runeCell } from './ornament.js';
import { sheet } from './weave.js';

/* Обруч: спереди ниже, к затылку выше */
export const level = a => 3.535 + 0.03 * (1 - Math.cos(a)) * 0.5;

/* Рога по бокам венца, загнуты вверх */
export function horns(F, k) {
  for (const s of [-1, 1]) {
    const p = hoodAt(s * 1.35, level(1.35), 0),
      pts = [
        [p[0], p[1], p[2]],
        [s * 0.4 * mix(0.85, 1, k), 3.56, -0.05],
        [s * 0.5 * mix(0.75, 1, k), 3.73, -0.1],
        [s * 0.46 * mix(0.75, 1, k), mix(3.8, 3.94, k), -0.1],
        [s * 0.34 * mix(0.8, 1, k), mix(3.88, 4.1, k), -0.05],
      ];
    F.add(
      'plate',
      cord(pts, t => 0.052 * Math.pow(1 - t, 0.75) * (1 + 0.1 * Math.sin(t * 70)) + 0.001, { n: 32, seg: 8 }),
    );
    for (const t of [0.02, 0.24]) {
      const c = new T.CatmullRomCurve3(
          pts.map(x => vec3(...x)),
          false,
          'centripetal',
        ),
        a = c.getPoint(t),
        b = c.getPoint(t + 0.07);
      F.add('trim', cord([a, a.clone().lerp(b, 0.5), b], 0.058 - t * 0.05, { n: 6, seg: 10 }));
    }
  }
}

/* Нимб за головой: 8 - полумесяц, 9 - солнечный диск с лучами, 10 - два кольца и парящие осколки */
export function halo(F, q) {
  const c = [0, q > 9 ? 3.46 : 3.5, -0.3],
    R = q === 8 ? 0.5 : q === 9 ? 0.46 : 0.47,
    from = q === 8 ? 0.72 : 0,
    at = (a, r, z = 0) => [c[0] + Math.sin(a) * r, c[1] + Math.cos(a) * r, c[2] + z],
    ang = u => mix(from, TAU - from, u),
    thin = u => (q === 8 ? Math.pow(Math.sin(u * Math.PI), 0.6) : 1);
  const ring = (r, w, key) => {
    const f = (u, v) => at(ang(u), r + (v - 0.5) * 2 * w * thin(u), 0.014 * Math.sin(v * Math.PI));
    F.add(key, sheet(f, { nu: 56, nv: 2, thick: 0.014 }));
    if (w < 0.02) return; // тонкому кольцу кант не нужен
    for (const v of [0, 1])
      F.add(
        'trim',
        cord(
          Array.from({ length: 49 }, (_, i) => f(i / 48, v)),
          0.008,
          { n: 56, seg: 4 },
        ),
      );
  };
  ring(R, q === 8 ? 0.06 : 0.034, 'plate');
  if (q === 10) ring(R * 0.76, 0.014, 'trim');
  const runes = q === 8 ? 16 : 22;
  for (let i = 0; i < runes; i++) {
    const a = ang((i + 0.5) / runes);
    if (q === 8 && thin((i + 0.5) / runes) < 0.7) continue;
    runeCell(F, (s, t) => at(a + ((s - 0.5) * 0.034) / R, R + (t - 0.5) * 0.05, 0.02), i * 3);
  }
  if (q === 8) return;
  for (let i = 0; i < 24; i++) {
    const a = (i * TAU) / 24,
      long = q === 9 ? (i % 2 ? 0.07 : i % 4 ? 0.12 : 0.18) : i % 2 ? 0.03 : 0.07;
    if (Math.cos(a) < -0.55) continue;
    addPlate(F, {
      spine: [at(a, R + 0.03), at(a, R + 0.03 + long * 0.5), at(a, R + 0.03 + long)],
      side: [Math.cos(a), -Math.sin(a), 0],
      width: v => 0.02 * Math.pow(1 - v, 0.8),
      bulge: 0.008,
      rim: 0,
      thick: 0.008,
      nv: 2,
      small: true,
      dark: 0.9,
      key: 'trim',
    });
  }
  if (q === 10) shards(F, c, R);
}

/* Осколки над нимбом медленно качаются */
function shards(F, c, R) {
  for (let i = -3; i <= 3; i++) {
    const a = i * 0.36,
      r = R + 0.13 + (i ? 0 : 0.03),
      y = c[1] + Math.cos(a) * r - 0.05;
    F.float(
      crystalGeometry(0.024 - Math.abs(i) * 0.002, 0.15 - Math.abs(i) * 0.018),
      [c[0] + Math.sin(a) * r, y, c[2]],
      -a,
      (m, t) => (m.position.y = y + 0.014 * Math.sin(t * 1.4 + i)),
    );
  }
}
