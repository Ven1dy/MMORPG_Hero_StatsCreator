/**
 * Приоткрытое крыло ястреба: плечо, веер маховых перьев и ряды кроющих. s = 1 - левое крыло, -1 - правое.
 */
import { smoothCurve } from '../kit/shapes.js';
import { tube } from '../kit/tube.js';
import { bone, blend } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { strands } from './pet-fur.js';
import { BACK, CREAM, DARK, RUST } from './pet-hawk-coat.js';
import { gearPaints, jewel, part, spike } from './pet-gear.js';
import { glow, mix, paint } from './pet-mesh.js';
import { barred, fan } from './pet-quill.js';

/* Плечо, локоть, запястье, конец кисти */
const S = [0.09, 0.83, 0.0],
  E = [0.2, 0.74, -0.1],
  W = [0.31, 0.95, -0.05],
  H = [0.37, 1.05, -0.06];

let arms;
const arm = () =>
  (arms ??= [1, -1].map(s => {
    const [a, b, c, d] = [S, E, W, H].map(([x, y, z]) => [x * s, y, z]),
      f = blend([bone(a, b, 0.05, 0.042), bone(b, c, 0.042, 0.032), bone(c, d, 0.032, 0.014)]),
      box = s > 0 ? [0, 0.66, -0.17, 0.47, 1.13, 0.08] : [-0.47, 0.66, -0.17, 0, 1.13, 0.08],
      skin = paint(sculpt(f, box, 0.032), BACK, [0.8, 0, 0.7, 1]);
    return [skin, strands(skin, { len: () => 0.066, flow: ([, y]) => [s * 0.45, -1, 0], gap: 0.46, lift: 0.12, wide: 0.36, blunt: 1, wild: 0.2, seed: 3 })];
  }));

export function hawkWing(s, k) {
  const m = p => [p[0] * s, p[1], p[2]],
    face = [0, 0.05, 1],
    /* На высоких ступенях концы маховых перьев светятся */
    lit = k.g > 2 ? glow(k.c, 1.5) : null,
    plain = barred(mix(BACK, CREAM, 0.45), DARK, DARK, 3.5),
    flight = (t, q) => (lit && t > 0.86 ? lit : plain(t, q)),
    wing = (n, a, b, color, o) => fan(n, { ...a, at: m(a.at), dir: m(a.dir) }, { ...b, at: m(b.at), dir: m(b.dir) }, face, color, o),
    back = p => [p[0], p[1], p[2] - 0.012],
    fore = p => [p[0], p[1], p[2] + 0.022];
  /* Латный щиток по переднему краю крыла */
  const P = gearPaints(k),
    guard = k.g > 1 ? [
      part(tube(smoothCurve([m(E), m([W[0] - 0.012, W[1], W[2] + 0.02]), m(H)]), t => 0.026 + Math.sin(t * 3.14) * 0.022, 10, 7), k.g > 3 ? P.trim : P.steel),
      jewel(P, m([W[0] - 0.01, W[1], W[2] + 0.064]), [0, 0, 1], 0.02),
      k.g > 2 && [0.25, 0.6, 1].map(t => spike(P.trim, m([E[0] + (H[0] - E[0]) * t - 0.02, E[1] + (H[1] - E[1]) * t + 0.03, -0.06]), [s * -0.35, 1, 0.1], 0.1, 0.014)),
    ] : [];
  return [
    guard,
    arm()[s > 0 ? 0 : 1],
    /* Первостепенные от кисти, второстепенные от предплечья */
    wing(8, { at: H, dir: [0.62, 0.42, -0.12], L: 0.35, w: 0.034 }, { at: W, dir: [0.42, -1, -0.1], L: 0.42, w: 0.041 }, flight, { bend: 0.1, rows: 9, notch: 0.22, cut: lit ? 0.86 : 0, shape: t => 1 + Math.sin(t * 3.1) * 0.12 }),
    wing(8, { at: W, dir: [0.34, -1, -0.12], L: 0.41, w: 0.043 }, { at: S, dir: [0.05, -1, -0.32], L: 0.32, w: 0.043 }, plain, { bend: 0.08, rows: 7 }),
    /* Два ряда кроющих с лица и с изнанки */
    ...[fore, back].flatMap((put, i) => [
      wing(8, { at: put(H), dir: [0.6, 0.1, 0], L: 0.2, w: 0.034 }, { at: put(E), dir: [0.12, -1, 0], L: 0.25, w: 0.04 }, barred(i ? BACK : mix(RUST, CREAM, 0.35), DARK, CREAM, 1.5), { bend: 0.05, rows: 4 }),
      wing(8, { at: put(put(H)), dir: [0.5, -0.1, 0], L: 0.11, w: 0.03 }, { at: put(put(E)), dir: [0.1, -1, 0], L: 0.15, w: 0.036 }, barred(i ? DARK : RUST, BACK, CREAM, 1), { bend: 0.05, rows: 4 }),
    ]),
  ];
}
