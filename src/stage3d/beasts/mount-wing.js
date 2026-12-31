/**
 * Крылья пегаса и грифона: рука, маховые перья веером и ряды кроющих перьев внахлест.
 */
import { T } from '../kit/three.js';
import { paint, strand } from './mount-bag.js';
import { mix, ramp } from './mount-forms.js';
import { dice } from './mount-mane.js';

/* Полуоткрытое поднятое крыло. arm - линия руки от плеча к кисти, fan - [место на руке, куда смотрит перо] */
export const RAISED = {
  arm: [[0.27, 1.98, 0.36], [0.64, 2.34, 0.06], [0.98, 2.7, 0.2], [1.24, 2.96, 0.04], [1.38, 3.06, -0.18]],
  fan: [[0, [0.1, -0.5, -1]], [0.3, [0.2, -0.36, -1]], [0.55, [0.36, -0.06, -1]], [0.78, [0.6, 0.28, -0.95]], [1, [0.86, 0.62, -0.6]]],
};

/* Ряды от дальних к ближним: n - перьев, t - участок руки, l - длина у плеча и на конце, w - ширина, up - слой наружу, k - цвет */
const ROWS = [
  { n: 9, t: [0.6, 1], l: [0.95, 1.0], w: 0.095, up: 0, k: 'far', seg: 4 },
  { n: 8, t: [0.06, 0.58], l: [0.62, 0.95], w: 0.1, up: 0.004, k: 'far', seg: 4 },
  { n: 10, t: [0.05, 0.98], l: [0.42, 0.56], w: 0.085, up: 0.03, k: 'mid', seg: 3 },
  { n: 9, t: [0.04, 0.97], l: [0.36, 0.4], w: 0.09, up: 0.056, k: 'near', seg: 3 },
  { n: 8, t: [0.05, 0.95], l: [0.24, 0.22], w: 0.085, up: 0.074, k: 'near', seg: 3, from: -0.2 },
  /* перья вдоль самой руки закрывают передний край */
  { n: 9, t: [0, 0.88], l: [0.38, 0.32], w: 0.085, up: 0.066, k: 'near', seg: 3, along: 1, ahead: 0.045 },
  { n: 8, t: [0, 0.88], l: [0.38, 0.32], w: 0.085, up: -0.066, k: 'near', seg: 3, along: 1, ahead: 0.045 },
];

const penShape = t => Math.min(1, 0.35 + t * 2.2) * Math.sqrt(Math.max(0.0004, 1 - ramp(0.62, 1.02, t) ** 1.6));

/* Направление пера на месте t руки */
function aim(fan, t) {
  let i = 1;
  while (i < fan.length - 1 && fan[i][0] < t) i++;
  const [a, b] = [fan[i - 1], fan[i]],
    s = (t - a[0]) / (b[0] - a[0]);
  return new T.Vector3(...a[1].map((v, j) => mix(v, b[1][j], s))).normalize();
}

/* s - сторона 1 или -1; c - цвета рядов { far, mid, near }: [корень, конец]; lit - светящиеся концы дальних перьев */
export function wing(bag, s, { arm, fan } = RAISED, c, { lit, rough = 0.6, size = 1, rows = ROWS } = {}) {
  const line = new T.CatmullRomCurve3(arm.map(p => new T.Vector3(...p))),
    rnd = dice(17),
    q = paint('#fff', rough),
    flip = p => [p.x * s, p.y, p.z],
    shade = new T.Color();
  for (const row of rows)
    for (let i = 0; i < row.n; i++) {
      const u = i / (row.n - 1),
        t = mix(...row.t, u),
        p = line.getPoint(t),
        d = aim(fan, t),
        lead = line.getTangent(t),
        out = new T.Vector3().crossVectors(d, lead).normalize();
      if (out.x < 0) out.negate();
      /* вперед от руки: туда смотрит передний край крыла */
      p.addScaledVector(d, -(row.ahead ?? 0));
      if (row.along) d.multiplyScalar(0.3).add(lead).normalize();
      const wide = new T.Vector3().crossVectors(out, d),
        L = mix(...row.l, u ** 0.8) * size * mix(0.95, 1.05, rnd()),
        on = (k, sag) => p.clone().addScaledVector(d, L * k).addScaledVector(out, row.up - sag * L * (row.up < 0 ? -1 : 1)).addScaledVector(wide, (0.05 - k * k * 0.1) * L),
        [a, b] = c[row.k],
        tint = mix(0.86, 1.08, rnd()),
        glow = row.k === 'far' && lit;
      /* слой чуть повернут: соседнее перо ложится под край */
      out.addScaledVector(wide, row.up > 0.05 ? 0.08 : 0.22).normalize();
      strand(
        bag,
        [on(row.from ?? -0.02, 0), on(0.33, -0.03), on(0.7, 0), on(1, 0.09)].map(flip),
        q,
        k => ({ r: row.w * penShape(k), w: 0.008, c: shade.clone().lerpColors(a, b, ramp(0.05, 0.95, k)).multiplyScalar(tint * mix(0.62, 1.05, ramp(0, 0.5, k))), k: -(0.1 + t * 1.1 + k * 0.25) }),
        { n: row.seg, sides: 4, up: flip(out), grain: 3 },
      );
      if (glow && i % 2 === 0)
        strand(bag, [on(0.62, -0.022), on(0.8, -0.005), on(0.95, 0.05)].map(flip), lit, k => ({ r: 0.013 * (1 - k * 0.8), w: 0.008, k: -(0.1 + t * 1.1 + 0.22) }), { n: 2, sides: 3, up: flip(out), grain: 0 });
    }
  /* рука под мелким пером */
  strand(bag, arm.map(p => flip(new T.Vector3(...p))), q, k => ({ r: mix(0.075, 0.03, k) * size, w: mix(0.06, 0.024, k) * size, c: shade.clone().lerpColors(...c.near, 0.4).multiplyScalar(0.8), k: -(0.1 + k * 1.1) }), { n: 9, sides: 5, up: [0, 0.2, 1] });
}
