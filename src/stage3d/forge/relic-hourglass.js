/**
 * Реликвия: песочные часы. Две стеклянные колбы, песок цвета камня, точеные стойки.
 */
import { glowing } from '../kit/materials.js';
import { T, TAU, addMesh, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { ease, enamel, fuse, hoop, mix, shaded, sheet, sweep, turned } from './relic-parts.js';

/* Половина колбы: [радиус, высота от горлышка] */
const BULB = [[0.04, 0], [0.06, 0.05], [0.15, 0.13], [0.3, 0.24], [0.4, 0.4], [0.41, 0.54], [0.35, 0.66], [0.26, 0.72]];
const DISC = [[0.1, 0.17], [0.5, 0.17], [0.55, 0.14], [0.56, 0.1], [0.6, 0.07], [0.66, 0.05], [0.67, -0.02], [0.62, -0.06], [0.5, -0.08], [0.42, -0.06], [0.1, -0.06]];

const bulb = new T.CatmullRomCurve3(BULB.map(([r, y]) => vec3(r, y)), false, 'catmullrom', 0.4).getPoints(60);
/* Радиус колбы на высоте y от горлышка */
const glassAt = y => {
  const i = bulb.findIndex(p => p.y >= y);
  if (i < 1) return bulb[i ? 60 : 0].x;
  const a = bulb[i - 1],
    b = bulb[i];
  return mix(a.x, b.x, (y - a.y) / (b.y - a.y));
};

/* Стекло: прозрачно в середине, плотное и яркое по краю */
function glass(k) {
  const m = new T.MeshPhysicalMaterial({ color: '#5a727a', metalness: 0, roughness: 0.05, clearcoat: 1, clearcoatRoughness: 0.03, transparent: true, depthWrite: false, envMapIntensity: k.q ? 1.6 : 0.9, side: T.DoubleSide });
  m.onBeforeCompile = s => {
    s.fragmentShader = s.fragmentShader.replace(
      '#include <output_fragment>',
      `float edge=1.-abs(dot(normal,normalize(vViewPosition)));
      diffuseColor.a=clamp(.03+edge*edge*.6+max(max(outgoingLight.r,outgoingLight.g),outgoingLight.b)*.22*edge,0.,.9);
      #include <output_fragment>`,
    );
  };
  m.customProgramCacheKey = () => 'relic-glass';
  return m;
}

export function relicHourglass(g, k) {
  const spread = k.g > 1 ? 4 : 3;
  fuse(g, to => {
    const t = new T.Group();
    t.rotation.set(0.06, 0.28, 0);
    to.add(t);
    for (const s of [1, -1]) {
      const cap = addMesh(turned([...DISC].reverse(), (a, y) => (k.g && y < 0.09 && y > -0.05 ? -0.035 * (1 - Math.abs(Math.sin(a * (5 + k.g))) ** 0.5) : 0), 72, 15), shaded(k, k.q ? k.trim : k.steel), t, [0, s * 0.8, 0]);
      if (s < 0) cap.rotation.x = Math.PI;
      hoop(t, k.edge, 0.545, s * 0.93, 0.02);
      hoop(t, k.edge, 0.4, s * 0.735, 0.035);
      if (k.g) for (let i = 0; i < 6; i++) jewel(t, k, i ? 0.05 : 0.075, [Math.sin((i / 6) * TAU) * 0.645, s * 0.815, Math.cos((i / 6) * TAU) * 0.645], (i / 6) * TAU);
      if (k.g < 2 && s > 0) continue;
      for (let i = 0; i < 4; i++) {
        const a = ((i + 0.5) / 4) * TAU;
        if (s < 0) addMesh(new T.SphereGeometry(0.075, 10, 7), k.trim, t, [Math.sin(a) * 0.48, -1, Math.cos(a) * 0.48]).scale.y = 0.75;
        else if (k.g > 2) addMesh(shardGeometry(0.05, 0.26, 6), k.gem, t, [Math.sin(a) * 0.46, 0.95, Math.cos(a) * 0.46]);
        else addMesh(new T.ConeGeometry(0.055, 0.16, 10), k.trim, t, [Math.sin(a) * 0.46, 1.03, Math.cos(a) * 0.46]);
      }
    }
    // стойки стоят по бокам и сзади, спереди колбы открыты
    for (let i = 0; i < spread; i++) post(t, k, (spread === 4 ? [1.35, -1.35, 2.5, -2.5] : [1.45, -1.45, Math.PI])[i]);
    sand(t, k);
    hoop(t, k.trim, 0.065, 0, 0.035);
    if (k.g) for (const y of [0.05, -0.05]) hoop(t, k.edge, 0.075, y, 0.016);
    if (k.g > 3) crown(t, k);
  });
  // стекло рисуется последним, поверх песка
  const x = addMesh(sheet((u, v) => {
    const p = u < 0.5 ? bulb[Math.round((0.5 - u) * 120)] : bulb[Math.round((u - 0.5) * 120)],
      a = v * TAU;
    return [Math.sin(a) * p.x, p.y * (u < 0.5 ? -1 : 1), Math.cos(a) * p.x];
  }, 30, 32, true), glass(k), g);
  x.rotation.x = 0.06;
  x.renderOrder = 5;
}

/* Стойка: точеная с перехватами или витая на высоких ступенях */
function post(to, k, a) {
  const o = new T.Group();
  o.position.set(Math.sin(a) * 0.52, 0, Math.cos(a) * 0.52);
  to.add(o);
  if (k.g > 2)
    for (const p of [0, TAU / 3, (TAU * 2) / 3]) {
      const path = t => vec3(Math.cos(t * 13 + p) * 0.032, -0.76 + t * 1.52, Math.sin(t * 13 + p) * 0.032);
      addMesh(sweep(path, () => [0.032, 0.032], () => vec3(1, 0, 0.01), 32, 4), k.trim, o);
    }
  else addMesh(turned([[0.07, -0.76], [0.07, -0.68], [0.035, -0.62], [0.055, -0.4], [0.06, -0.2], [0.035, -0.08], [0.075, 0], [0.035, 0.08], [0.06, 0.2], [0.055, 0.4], [0.035, 0.62], [0.07, 0.68], [0.07, 0.76]], undefined, 12, 28), k.g ? k.trim : k.wood, o);
  for (const y of [0.64, -0.64, ...(k.g > 1 ? [0.06, -0.06] : [])]) hoop(o, k.edge, 0.055, y, 0.02);
  if (k.g > 1) jewel(o, k, 0.055, [Math.sin(a) * 0.05, 0, Math.cos(a) * 0.05], a);
}

/* Песок: сверху с воронкой, внизу горкой, между ними струя */
function sand(to, k) {
  const m = k.g ? enamel(k, 0.45, { metalness: 0.05, roughness: 0.55, clearcoat: 0, emissiveIntensity: 0.1 + k.glow * 0.06 }) : enamel(k, 1, { color: k.q ? '#d8c28a' : '#a5875a', metalness: 0, roughness: 0.9, emissiveIntensity: 0, clearcoat: 0 }),
    grain = (r, a) => 0.006 * Math.sin(r * 60 + a * 9) * Math.sin(a * 17 + r * 20),
    fill = (low, high, top) =>
      addMesh(sheet((u, v) => {
        const a = v * TAU,
          wall = u < 0.65,
          y = low + (high - low) * Math.min(1, u / 0.65),
          s = wall ? 1 : 1 - (u - 0.65) / 0.35,
          r = Math.max(0.004, glassAt(Math.abs(y)) * 0.93 * s);
        return [Math.sin(a) * r, y + (wall ? 0 : top(s) + grain(s, a)), Math.cos(a) * r, wall ? mix(0.62, 1, u / 0.65) : mix(1.25, 1, s)];
      }, 17, 28, true), m, to);
  fill(0.005, 0.47, s => -0.16 * ease(1, 0, s));
  fill(-0.7, -0.46, s => 0.24 * (1 - s) ** 1.2);
  addMesh(new T.CylinderGeometry(0.016, 0.022, 0.36, 8), k.g ? glowing(k.c, 0.9 + k.glow * 0.25) : m, to, [0, -0.13, 0]);
}

/* Навершие высшей ступени: крупный кристалл в лепестках */
function crown(to, k) {
  addMesh(shardGeometry(0.13, 0.46, 7), k.gem, to, [0, 0.95, 0]);
  for (let i = 0; i < 6; i++) {
    const a = (i / 6) * TAU,
      c = new T.CatmullRomCurve3([[0.12, 0.95], [0.27, 1.06], [0.3, 1.26]].map(([r, y]) => vec3(Math.sin(a) * r, y, Math.cos(a) * r)));
    addMesh(sweep(t => c.getPoint(t), t => [0.07 * (1 - t) + 0.003, 0.025 * (1 - t) + 0.002], () => vec3(Math.cos(a), 0, -Math.sin(a)), 8, 6), k.trim, to);
  }
}
