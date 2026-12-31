/**
 * Реликвия: корона с зубцами и камнями.
 */
import { T, TAU, addMesh, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { clamp, ease, enamel, fuse, hoop, mix, shaded, sheet, sweep } from './relic-parts.js';

const HALF = Math.PI;

/* Высота верхнего края: зубцы с вогнутыми боками, передний самый высокий */
function skyline(k) {
  const n = k.g ? 8 : 6;
  return a => {
    const s = (((a / TAU) * n + 0.5) % 1) - 0.5,
      near = Math.round((a / TAU) * n) % n,
      front = Math.cos((near / n) * TAU),
      small = k.g > 1 && near % 2,
      top = (small ? 0.42 : 0.62) + (near ? 0.08 * front : 0.34 + k.g * 0.05) + (k.g ? 0 : near === 2 ? -0.24 : 0);
    return 0.43 + top * (1 - Math.min(1, Math.abs(s) * 2.02)) ** 1.15;
  };
}

export function relicCrown(g, k) {
  const high = skyline(k),
    m = shaded(k, k.q ? k.trim : k.steel),
    round = (h, a) => 0.8 + h * 0.03 + h * h * 0.09 + (k.g ? 0 : 0.02 * Math.sin(a * 2 + 1)),
    at = (a, y, d) => {
      const r = round(y, a) + d;
      return [Math.sin(a) * r, y - 0.55, Math.cos(a) * r];
    };
  fuse(g, to => {
    const t = new T.Group();
    t.rotation.x = 0.17;
    to.add(t);
    const N = 168,
      teeth = k.g ? 8 : 6;
    // наружная сторона: поле утоплено, края и ребра зубцов подняты
    addMesh(
      sheet((u, v) => {
        const a = v * TAU + HALF,
          h = high(a),
          y = h * u,
          s = Math.abs((((a / TAU) * teeth + 0.5) % 1) - 0.5),
          rim = Math.max(ease(h - 0.1, h - 0.03, y), ease(0.34, 0.37, y) * ease(0.44, 0.41, y), ease(0.1, 0.06, y)),
          spine = ease(0.045, 0, s) * ease(0.42, 0.5, y),
          up = k.g ? Math.max(rim, spine) : rim * 0.6;
        return [...at(a, y, -0.045 + up * 0.055), mix(k.g ? 0.5 : 0.75, 1, up)];
      }, 18, N, true),
      m,
      t,
    );
    addMesh(sheet((u, v) => {
      const a = v * TAU + HALF;
      return [...at(a, high(a) * (1 - u), -0.085 + 0.05 * ease(0.15, 0, u)), mix(1, 0.5, u)];
    }, 5, N, true), m, t);
    for (const [r, y, w] of [[round(0, 0), -0.55, 0.05], [round(0.4, 0), -0.15, 0.022]]) hoop(t, k.edge, r, y, w).geometry = new T.TorusGeometry(r, w, 7, 60);
    if (k.g) rope(t, k, round(0.08, 0));
    crownStones(t, k, high, at, teeth);
    if (k.g > 1) {
      // эмаль на поясе между шнуром и обручем
      addMesh(sheet((u, v) => [...at(v * TAU, 0.12 + u * 0.21, -0.022), 1 - 0.55 * Math.abs(Math.sin(v * TAU * 16)) ** 6], 2, 96, true), enamel(k, 0.3), t);
      velvet(t, k);
    }
    if (k.g > 2) spikes(t, k, at);
  });
}

/* Витой шнур по нижнему краю */
function rope(to, k, r) {
  for (const p of [0, Math.PI]) {
    const path = t => {
      const a = t * TAU,
        w = a * 26 + p;
      return vec3(Math.sin(a) * (r + 0.012 + Math.cos(w) * 0.016), -0.47 + Math.sin(w) * 0.016, Math.cos(a) * (r + 0.012 + Math.cos(w) * 0.016));
    };
    addMesh(sweep(path, () => [0.018, 0.018], () => vec3(0, 1, 0), 170, 3), k.trim, to);
  }
}

/* Камни: крупный спереди, по одному под каждым зубцом, шарики или осколки на остриях */
function crownStones(to, k, high, at, n) {
  for (let i = 0; i < n; i++) {
    const a = (i / n) * TAU,
      small = k.g > 1 && i % 2,
      tip = at(a, high(a), -0.035);
    if (k.g > 2 && !small) addMesh(shardGeometry(0.06, 0.26, 6), k.gem, to, [tip[0], tip[1] - 0.09, tip[2]]);
    else addMesh(new T.SphereGeometry(k.g ? 0.045 : 0.035, 9, 7), k.g ? k.edge : k.trim, to, tip);
    if (!k.q) continue;
    jewel(to, k, 0.062 + (small ? 0 : 0.012), at(a, 0.23, -0.02), a, { sides: small ? 6 : 8 });
    if (k.g) jewel(to, k, i ? (small ? 0.045 : 0.075) : 0.14 + k.g * 0.006, at(a, i ? 0.52 : 0.62, i ? -0.01 : 0.01), a, { sy: 1.4, lean: -0.2 });
    if (k.g > 1) addMesh(new T.OctahedronGeometry(0.036), k.edge, to, at(a + TAU / n / 2, 0.23, 0)).scale.y = 1.5;
  }
}

/* Бархатная шапка внутри со складками */
function velvet(to, k) {
  const m = enamel(k, 0.2, { metalness: 0, roughness: 0.75, clearcoat: 0, emissiveIntensity: 0.02 }),
    cap = sheet((u, v) => {
      const a = v * TAU,
        fold = Math.abs(Math.sin(a * 4)) ** 0.6,
        r = 0.71 * Math.cos((u * Math.PI) / 2) * mix(0.88, 1, fold);
      return [Math.sin(a) * r, -0.32 + 0.36 * Math.sin((u * Math.PI) / 2) * mix(0.86, 1, fold), Math.cos(a) * r, mix(0.15, 1, fold) * clamp(0.5 + u)];
    }, 8, 64, true);
  addMesh(cap, m, to);
  addMesh(new T.SphereGeometry(0.075, 12, 8), k.trim, to, [0, 0.05, 0]);
}

/* Изогнутые шипы между зубцами */
function spikes(to, k, at) {
  for (let i = 0; i < 8; i++) {
    const a = ((i + 0.5) / 8) * TAU,
      out = k.g > 3 ? 0.34 : 0.2,
      c = new T.CatmullRomCurve3([at(a, 0.36, -0.02), at(a, 0.6, out * 0.55), at(a, k.g > 3 ? 0.98 : 0.84, out * 0.8)].map(p => vec3(...p))),
      side = vec3(Math.cos(a), 0, -Math.sin(a));
    addMesh(sweep(t => c.getPoint(t), t => [0.05 * (1 - t) + 0.002, 0.034 * (1 - t) + 0.002], () => side, 8, 6), k.edge, to);
  }
}
