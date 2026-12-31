/**
 * Оберег: голова волка. Морда и шерсть слеплены одним телом, глаза - камни.
 */
import { glowing } from '../kit/materials.js';
import { blend, blob, bone, carve, chain } from '../model/sculpt-forms.js';
import { T, addMesh, shardGeometry, vec3 } from './parts.js';
import { jewel } from './relic-gems.js';
import { carved, ease, enamel, fuse, hoop, shaded, sweep } from './relic-parts.js';

const two = f => [f(1), f(-1)].flat();
const EYE = [0.215, 0.08, 0.4];

/* Прядь воротника: от щеки наружу и вниз */
const tuft = (s, x, y, X, Y, r) => bone([s * x, y, 0.02], [s * X, Y, -0.06], r, 0.018, 0.045);

const HEAD = blend(
  [
    blob([0, 0.2, 0], [0.48, 0.44, 0.4], 0.1),
    two(s => blob([s * 0.33, -0.12, 0.1], [0.24, 0.3, 0.26], 0.1)),
    two(s => [tuft(s, 0.42, 0.22, 0.74, 0.16, 0.12), tuft(s, 0.42, 0.02, 0.8, -0.14, 0.14), tuft(s, 0.38, -0.2, 0.7, -0.46, 0.14), tuft(s, 0.28, -0.38, 0.5, -0.74, 0.14), tuft(s, 0.12, -0.45, 0.24, -0.93, 0.13)].flat()),
    // второй слой прядей ближе к морде
    two(s => [[0.36, 0.14, 0.62, 0.02], [0.36, -0.06, 0.6, -0.28], [0.29, -0.26, 0.46, -0.52], [0.16, -0.4, 0.3, -0.74]].map(([x, y, X, Y]) => bone([s * x, y, 0.2], [s * X, Y, 0.14], 0.1, 0.02, 0.03))),
    bone([0, -0.45, 0.02], [0, -1.05, 0.0], 0.15, 0.02, 0.05),
    // уши с впадиной
    two(s => chain([[s * 0.28, 0.46, 0.0, 0.17], [s * 0.38, 0.72, 0.0, 0.12], [s * 0.47, 1.02, -0.03, 0.02]], 0.05)),
    two(s => carve(blob([s * 0.345, 0.66, 0.15], [0.075, 0.2, 0.11], 0.03, s * -0.32))),
    // морда: переносица, нос, губы, подбородок
    chain([[0, 0.26, 0.3, 0.17], [0, 0.04, 0.46, 0.14], [0, -0.2, 0.68, 0.115], [0, -0.3, 0.82, 0.1]], 0.1),
    two(s => chain([[s * 0.16, -0.16, 0.42, 0.13], [s * 0.1, -0.34, 0.68, 0.1], [s * 0.065, -0.4, 0.8, 0.075]], 0.06)),
    chain([[0, -0.4, 0.3, 0.17], [0, -0.55, 0.62, 0.085]], 0.05),
    carve(blob([0, -0.475, 0.72], [0.15, 0.022, 0.34], 0.02)),
    blob([0, -0.29, 0.9], [0.095, 0.07, 0.065], 0.02),
    two(s => carve(blob([s * 0.052, -0.3, 0.96], [0.026, 0.022, 0.05], 0.015))),
    // хмурые надбровья и скулы
    two(s => chain([[s * 0.07, 0.1, 0.5, 0.055], [s * 0.2, 0.2, 0.45, 0.075], [s * 0.4, 0.31, 0.28, 0.07]], 0.05)),
    two(s => chain([[s * 0.16, -0.05, 0.44, 0.05], [s * 0.38, 0.02, 0.32, 0.07]], 0.06)),
    two(s => carve(blob([s * EYE[0], EYE[1], EYE[2] + 0.07], [0.14, 0.078, 0.11], 0.03, s * 0.42))),
  ],
  (x, y, z) => {
    // шерсть: борозды расходятся от носа, на морде гладко
    const a = Math.atan2(Math.abs(x), y + 0.12),
      r = Math.hypot(x, y + 0.12);
    return 0.02 * ease(0.26, 0.5, r) * ease(0.5, 0.3, z) * Math.abs(Math.sin(a * 13 + Math.sin(r * 11) * 0.8)) ** 0.7;
  },
);

export function charmWolf(g, k) {
  // матовый металл: на блестящем морда теряется в отражениях
  const skin = Object.assign(shaded(k, k.q ? k.trim : k.steel).clone(), { roughness: k.q ? 0.5 : 0.75, envMapIntensity: 0.95 });
  fuse(g, to => {
    addMesh(carved(HEAD, [-0.86, -1.12, -0.46, 0.86, 1.1, 1.02], 0.038, 0.17, 0.06), skin, to);
    // глаза-камни в глазницах
    const eye = k.g ? enamel(k, 1, { emissiveIntensity: 0.4 + k.glow * 0.3 }) : k.q ? k.gem : k.dark;
    for (const s of [1, -1]) {
      const x = addMesh(new T.SphereGeometry(1, 14, 10), eye, to, [s * EYE[0], EYE[1], EYE[2] + 0.015]);
      x.scale.set(0.115, 0.06, 0.07);
      x.rotation.set(0, s * 0.35, s * 0.42);
      if (k.g) addMesh(new T.SphereGeometry(0.02, 10, 8), glowing('#ffffff', 1.2), to, [s * EYE[0] - 0.02, EYE[1] + 0.012, EYE[2] + 0.07]);
    }
    addMesh(new T.SphereGeometry(1, 12, 8), k.dark, to, [0, -0.272, 0.905]).scale.set(0.088, 0.055, 0.062);
    // петля между ушами
    addMesh(new T.TorusGeometry(0.13, 0.04, 8, 26), k.q ? k.trim : k.steel, to, [0, 0.82, -0.08]);
    hoop(to, k.edge, 0.06, 0.66, 0.025);
    if (k.g) jewel(to, k, 0.07 + k.g * 0.006, [0, 0.43, 0.39], 0, { sy: 1.5, lean: -0.5 });
    if (k.g > 1) for (const s of [1, -1]) earring(to, k, s);
    if (k.g > 2) mane(to, k);
    if (k.g > 3) addMesh(new T.TorusGeometry(0.92, 0.035, 6, 64), k.lit, to, [0, 0, -0.3]);
  });
}

/* Кольца в ушах */
function earring(to, k, s) {
  for (const [x, y, r] of [[0.52, 0.76, 0.06], [0.49, 0.62, 0.05]]) addMesh(new T.TorusGeometry(r, 0.018, 5, 16), k.edge, to, [s * x, y, 0.02]).rotation.y = 0.5;
}

/* Грива высоких ступеней: металлические клинки и осколки позади головы */
function mane(to, k) {
  const n = 5;
  for (const s of [1, -1])
    for (let i = 0; i < n; i++) {
      const a = 1.05 + i * 0.4,
        c = new T.QuadraticBezierCurve3(vec3(s * Math.sin(a) * 0.4, Math.cos(a) * 0.4, -0.22), vec3(s * Math.sin(a) * 0.8, Math.cos(a) * 0.8 + 0.06, -0.24), vec3(s * Math.sin(a + 0.12) * 1.04, Math.cos(a + 0.12) * 1.04, -0.12));
      if (i % 2) {
        const x = addMesh(shardGeometry(0.065, 0.55, 6), k.gem, to, [s * Math.sin(a) * 0.5, Math.cos(a) * 0.5, -0.2]);
        x.rotation.z = -s * a;
      } else addMesh(sweep(t => c.getPoint(t), t => [0.13 * (1 - t) + 0.003, 0.035 * (1 - t) + 0.002], () => vec3(s * Math.cos(a), -Math.sin(a), 0), 8, 6), k.dark, to);
    }
}
