/**
 * Духи: огонь и тьма из мягкого тела, остальные лежат в spirit-ice.js, spirit-wind.js и spirit-light.js.
 */
import { blend, blob, carve, chain } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { T, TAU, addMesh, vec3 } from './parts.js';
import { ease, halves, paint, sweep } from './relic-parts.js';
import { dyed, essence, ramp, spirit, spiritEyes, spiritMaterial } from './spirit-parts.js';

export { spiritIce } from './spirit-ice.js';
export { spiritLight } from './spirit-light.js';
export { spiritWind } from './spirit-wind.js';

const two = f => [f(1), f(-1)].flat();
const Z = vec3(0, 0, 1);
/* Щупальце или язык по точкам: a - полуширина, b - полутолщина, tone(t) - цвет */
function lick(to, m, pts, a, b, tone, n = 9) {
  const c = new T.CatmullRomCurve3(pts.map(p => vec3(...p))),
    g = sweep(t => c.getPoint(t), t => [a * Math.sin(Math.PI * (0.32 + t * 0.68)) + 0.004, b * (1 - t) + 0.004], () => Z, n, 5);
  addMesh(paint(g, (x, y, z, i) => tone(Math.floor(i / 6) / n)), m, to);
}

/* Тело огня: капля, макушка-язык и два вихра по бокам */
const FIRE = blend([
  blob([0, -0.28, 0.02], [0.47, 0.44, 0.4], 0.1),
  chain([[0, -0.05, 0, 0.36], [0.05, 0.28, -0.02, 0.25], [-0.05, 0.6, -0.04, 0.13], [0.07, 0.92, -0.04, 0.03]], 0.12),
  two(s => chain([[s * 0.32, -0.2, -0.02, 0.19], [s * 0.52, 0.12, -0.04, 0.12], [s * 0.45, 0.46, -0.04, 0.03]], 0.08)),
  chain([[0, -0.6, 0, 0.24], [0.05, -0.86, 0, 0.1], [-0.05, -1.05, 0, 0.02]], 0.1),
]);

export function spiritFire(g, k) {
  const e = essence(k, '#ff7a33'),
    hot = ramp(['#ffdc62', '#ff9a26', '#ff5a14', '#d42206', '#8a1002']),
    m = spiritMaterial(e, { glow: 0.55, rim: 0.75, edge: '#ff4a0c', sway: 0.09 });
  spirit(g, k, e, to => {
    // жар в середине лица, к краям и языкам пламя темнее
    for (const x of halves((box, h) => paint(sculpt(FIRE, box, h), (x, y, z) => hot(0.02 + 0.62 * ease(0.1, 0.85, Math.hypot(x * 1.1, (y + 0.3) * 0.85)) + ease(0.25, -0.35, z) * 0.2 + 0.2 * ease(0.3, 1, y))), [-0.72, -1.12, -0.5, 0.72, 1.02, 0.5], -0.04, 0.056, 0.085)) addMesh(x, m, to);
    const tone = t => hot(0.38 + t * 0.55);
    for (const s of [1, -1]) {
      lick(to, m, [[s * 0.2, 0.05, -0.2], [s * 0.36, 0.42, -0.22], [s * 0.2, 0.78, -0.2]], 0.2, 0.1, tone);
      lick(to, m, [[s * 0.36, -0.34, -0.12], [s * 0.74, -0.12, -0.16], [s * 0.76, 0.3, -0.14]], 0.18, 0.09, tone);
      lick(to, m, [[s * 0.2, -0.5, -0.1], [s * 0.46, -0.74, -0.08], [s * 0.4, -1.02, -0.06]], 0.13, 0.08, tone);
    }
    lick(to, m, [[-0.1, 0.2, -0.24], [-0.24, 0.62, -0.26], [-0.04, 1.08, -0.24]], 0.22, 0.1, tone);
    spiritEyes(to, m, e, { x: 0.18, y: -0.14, z: 0.345, w: 0.115, h: 0.095, slant: 0.4, turn: 0.4, white: 0.12, k: 1.9, night: '#1c0200' });
    // ухмылка с двумя клыками
    const grin = new T.QuadraticBezierCurve3(vec3(-0.2, -0.36, 0.35), vec3(0, -0.53, 0.47), vec3(0.2, -0.36, 0.35));
    addMesh(dyed(sweep(t => grin.getPoint(t), t => [0.055 * Math.sin(Math.PI * t) ** 0.7 + 0.004, 0.03], () => vec3(0, 1, 0), 10, 5), '#1c0200'), m, to);
    for (const s of [1, -1]) addMesh(new T.ConeGeometry(0.026, 0.075, 5), m, to, [s * 0.09, -0.4, 0.425]).rotation.x = Math.PI;
  }, { y: -0.5 });
}

/* Тень: острый капюшон с провалом лица, плащ со складками */
const folds = (x, y, z) => Math.sin(Math.atan2(x, z) * 8 + y * 2.5);
const DARK = blend(
  [
    blob([0, 0.34, -0.04], [0.4, 0.44, 0.4], 0.1),
    chain([[0, 0.56, 0.02, 0.27], [0, 0.82, -0.08, 0.13], [0.02, 1.02, -0.26, 0.03]], 0.1),
    two(s => chain([[s * 0.1, -0.06, -0.02, 0.24], [s * 0.42, -0.2, -0.02, 0.16], [s * 0.54, -0.44, 0, 0.08]], 0.1)),
    chain([[0, -0.1, -0.02, 0.36], [0, -0.55, -0.02, 0.4], [0, -0.74, -0.02, 0.34]], 0.1),
    chain([[0, 0.08, 0.42, 0.17], [0, 0.3, 0.44, 0.25], [0, 0.56, 0.44, 0.1]], 0.03).map(carve),
  ],
  (x, y, z) => 0.028 * ease(0.05, -0.35, y) * folds(x, y, z),
);

export function spiritDark(g, k) {
  const e = essence(k, '#b06bff'),
    dark = ramp(['#0b0418', '#241046', '#5a2aa8', '#b06bff', '#dcb8ff']),
    m = spiritMaterial(e, { glow: 0.32, rim: 1.15, sway: 0.06, up: -1, rough: 0.55 });
  spirit(g, k, e, to => {
    const tint = (x, y, z) => {
      const deep = ease(0.32, 0.22, Math.hypot(x, (y - 0.3) * 0.72)) * ease(0.33, 0.27, z) * ease(-0.05, 0.05, z);
      return dark(0.3 + 0.32 * ease(0.1, -0.8, y) + 0.14 * folds(x, y, z) * ease(0.1, -0.3, y)).map(v => v * (1 - 0.97 * deep));
    };
    for (const x of halves((box, h) => paint(sculpt(DARK, box, h), tint), [-0.66, -1.12, -0.5, 0.66, 1.1, 0.46], -0.04, 0.067, 0.11)) addMesh(x, m, to);
    // рваный шлейф: широкие лоскуты, книзу светлее
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + 0.3,
        x = Math.sin(a),
        z = Math.cos(a),
        l = 0.3 + 0.24 * Math.abs(Math.sin(i * 2.1));
      lick(to, m, [[x * 0.3, -0.6, z * 0.28], [x * 0.42, -0.86, z * 0.34], [x * 0.38 + 0.05, -0.86 - l * 0.6, z * 0.3], [x * 0.52 + 0.1, -0.86 - l, z * 0.3]], 0.2, 0.09, t => dark(0.5 + t * 0.4), 7);
    }
    // щупальца с завитками
    const tone = t => dark(0.3 + t * 0.6);
    for (const s of [1, -1]) {
      lick(to, m, [[s * 0.4, -0.3, 0.0], [s * 0.72, -0.44, 0.1], [s * 1.0, -0.14, 0.12], [s * 0.9, 0.2, 0.1], [s * 0.68, 0.14, 0.08], [s * 0.74, -0.02, 0.08]], 0.15, 0.1, tone, 17);
      lick(to, m, [[s * 0.36, -0.62, 0.1], [s * 0.66, -0.9, 0.16], [s * 0.98, -0.8, 0.16], [s * 1.02, -0.56, 0.12], [s * 0.86, -0.56, 0.1]], 0.12, 0.09, tone, 14);
    }
    spiritEyes(to, m, e, { x: 0.11, y: 0.3, z: 0.24, w: 0.1, h: 0.055, slant: 0.42, turn: 0.2, white: 0.12, k: 2, night: '#05020a', small: 0.85 });
  }, { y: -0.45 });
}
