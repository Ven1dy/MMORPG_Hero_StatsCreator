/**
 * Крыло дракона: рука с когтем, четыре пальца, перепонка с жилами. s = 1 - левое крыло, -1 - правое.
 */
import { smoothCurve } from '../kit/shapes.js';
import { tube } from '../kit/tube.js';
import { mix, paint, rgb, step } from '../beasts/pet-mesh.js';
import { claw } from './details.js';
import { HIDE } from './dragon-head.js';
import { sheet } from './webs.js';

/* Плечо, локоть, запястье */
const S = [0.36, 2.2, 0.2],
  E = [1.2, 2.85, -0.45],
  W = [1.62, 3.95, 0.0];
/* Пальцы от запястья к краю, последняя линия - бок тела */
const FINGERS = [
  [W, [2.5, 4.75, -0.25], [3.55, 4.75, -0.85]],
  [W, [2.75, 4.0, -0.35], [3.75, 3.3, -1.15]],
  [W, [2.4, 3.2, -0.55], [3.05, 1.95, -1.5]],
  [W, [1.75, 2.7, -0.85], [1.95, 1.35, -1.75]],
  [S, [0.44, 1.9, -0.45], [0.42, 1.7, -1.15]],
];
const WEB = rgb('#43110d'),
  WEB_LIT = rgb('#6e290f');

export function dragonWing(s) {
  const m = p => [p[0] * s, p[1], p[2]],
    curves = FINGERS.map(f => smoothCurve(f.map(m))),
    arm = smoothCurve([S, [0.75, 2.42, -0.2], E, [1.46, 3.4, -0.32], W].map(m)),
    limb = (c, r0, r1, seg, n, color) => paint(tube(c, t => (r0 + (r1 - r0) * t) * (1 + 0.12 * Math.max(0, Math.sin(t * 9.4))), n, seg), color, [0.48, 0.05, 0.7, 0]),
    parts = [
      paint(tube(arm, t => 0.17 - t * 0.085 + 0.035 * Math.exp(-(((t - 0.44) / 0.09) ** 2)), 26, 11), p => mix(HIDE.red, HIDE.deep, 0.35 + 0.3 * step(2.6, 3.9, p[1])), [0.48, 0.05, 0.8, 0]),
      claw(m([W[0], W[1] + 0.02, W[2] + 0.02]), [s * -0.25, 1, 0.55], 0.42, 0.062, [s * 0.15, 0, 0.35]),
      claw(m([E[0], E[1], E[2] - 0.06]), [s * 0.35, -0.2, -1], 0.3, 0.05, [0, 0.3, 0]),
    ];
  curves.slice(0, 4).forEach((c, i) => {
    const e = c.getPoint(1),
      d = c.getTangent(1);
    parts.push(limb(c, 0.068 - i * 0.004, 0.014, 7, 22, mix(HIDE.deep, HIDE.red, 0.35)), claw(e.toArray(), d.toArray(), 0.2, 0.016, [0, -0.3, 0]));
  });
  /* Последнее полотно растет от самой руки, а не от одной точки */
  const web = (i, u, v) => {
    const [p, q] = [curves[i].getPoint(u), curves[i + 1].getPoint(u)];
    if (i < 3) return p.lerp(q, v);
    const root = curves[3].getPoint(0),
      side = curves[4].getPoint(0);
    return p.lerp(q, v).add(arm.getPoint(1 - v).sub(root.lerp(side, v)).multiplyScalar(1 - u));
  };
  for (let i = 0; i < 4; i++)
    parts.push(
      sheet(
        (h, v) => {
          const arch = Math.sin(Math.PI * v),
            /* край вогнут и чуть рваный */
            u = h * (1 - 0.2 * arch - (h > 0.99 ? 0.018 * Math.sin(v * 37 + i * 5) ** 2 : 0)),
            p = web(i, u, v);
          return [p.x, p.y, p.z - arch * 0.17 * u + 0.02 * Math.sin(v * 25) * u * arch];
        },
        18,
        14,
        (u, v) => {
          const arch = Math.sin(Math.PI * v),
            /* жилы расходятся от запястья */
            vein = Math.max(0, 1 - Math.abs(Math.sin(v * 9.4 + Math.sin(u * 7 + i) * 0.7)) * 5) * step(0.05, 0.3, u);
          return mix(mix(mix(HIDE.deep, WEB, 0.35 + arch * 0.5), WEB_LIT, arch * step(0.25, 0.75, u) * 0.75), HIDE.deep, vein * 0.55 + step(0.86, 1, u) * 0.6);
        },
        s < 0,
      ),
    );
  /* Перепонка перед локтем */
  const front = smoothCurve([S, [0.95, 3.1, 0.12], W].map(m));
  parts.push(sheet((u, v) => front.getPoint(u).lerp(arm.getPointAt(u), v).toArray(), 14, 4, (u, v) => mix(HIDE.deep, WEB, 0.3 + v * 0.4), s > 0));
  return parts;
}
