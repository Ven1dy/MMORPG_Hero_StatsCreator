/**
 * Латные перчатки: раструб, тыльная пластина, суставы и отдельные пластины пальцев.
 */
import { lerp } from '../../../core/math.js';
import { vec3 } from '../../kit/math.js';
import { smoothCurve } from '../../kit/shapes.js';
import { tube } from '../../kit/tube.js';
import { grip } from '../body-hands.js';
import { LIMB, RIG, SIDES } from '../rig.js';
import { RAD, arch, limb, surface } from './surfaces.js';
import { dent } from './wear.js';

/* Направление рукояти в кисти: правая держит меч, левая за щитом */
const GRIP = { r: grip('w', 'r').up.toArray(), l: [0.15, 0.98, 0] };

export function buildHands(bag, { q, rich }) {
  for (const [side, x] of SIDES) {
    const worn = q === 0 ? dent(9 + x, 0.008) : null,
      metal = rich ? 'trim' : 'plate';
    const cuff = limb(RIG.elbow[side], RIG.wrist[side], {
      mid: x * 50,
      half: 172,
      range: s => [0.6 - 0.1 * Math.max(0, 1 - Math.abs(s) * 2) - rich * 0.02, 1.02],
      rad: (k, d, s, t) => LIMB.wrist + 0.012 + (0.038 + rich * 0.003) * (1 - t) ** 1.5,
    });
    bag.plate(cuff, { lift: worn, nu: 20, nv: 7, creaseS: [0], rim: { on: 'all', w: 0.01, h: 0.009, mat: metal } });
    hand(bag, side, x, { rich, q, metal, worn });
  }
}

function hand(bag, side, x, { rich, q, metal, worn }) {
  const F = vec3(...RIG.fist[side]),
    W = vec3(...RIG.wrist[side]),
    H = vec3(...GRIP[side]).normalize(),
    D = F.clone().sub(W),
    fwd = D.addScaledVector(H, -D.dot(H)).normalize(),
    out = H.clone().cross(fwd).multiplyScalar(x).normalize(),
    C = F.clone().addScaledVector(fwd, 0.03),
    at3 = (h, o, d) => C.clone().addScaledVector(H, h).addScaledVector(out, o).addScaledVector(fwd, d);
  /* Кожа под пластинами */
  bag.plate(
    surface((s, t) => {
      const a = s * Math.PI;
      return at3(lerp(0.086, -0.086, t), Math.cos(a) * 0.076, Math.sin(a) * 0.082 - 0.005);
    }, C.toArray()),
    { mat: 'strap', loop: 1, nu: 16, nv: 3, thick: 0.004 },
  );
  /* Пальцы: по три пластины вокруг рукояти */
  for (let i = 0; i < 4; i++) {
    const h = 0.062 - i * 0.0415,
      slip = [6, 0, 3, 10][i],
      r = [0.09, 0.094, 0.091, 0.085][i];
    for (const [a, b, up] of [[22, 82, 0.012], [70, 132, 0.006], [122, 186, 0]]) {
      const f = surface((s, t) => {
        const q0 = (lerp(a, b, t) + slip) * RAD,
          k = r + up * (1 - t * 0.6) - 0.012 * s * s;
        return at3(h + s * 0.0205, Math.cos(q0) * k * 0.93, Math.sin(q0) * k);
      }, at3(h, 0, 0).toArray());
      bag.plate(f, { nu: 4, nv: 4, thick: 0.007, bevel: 0.006 });
    }
    if (rich > 1 && q !== 7) bag.add('trim', knuckle(at3, h, r, slip));
    if (q === 7) bag.add('trim', knuckle(at3, h, r, slip, 0.045));
  }
  /* Тыльная сторона ладони */
  const w = d => W.clone().addScaledVector(H, -0.01).addScaledVector(out, d);
  const back = arch(
    [w(0.082).addScaledVector(fwd, -0.02).toArray(), w(0.1).addScaledVector(fwd, 0.05).toArray(), at3(0, 0.106, -0.01).toArray(), at3(0, 0.1, 0.045).toArray()],
    { side: H.toArray(), half: t => 0.07 + 0.02 * t, sag: () => 0.05, turn: 80, flip: fwd.clone().cross(H).dot(out) > 0 },
  );
  bag.plate(back, { lift: worn, nu: 10, nv: 6, creaseS: [0], rim: { w: 0.008, h: 0.007, mat: metal } });
  /* Большой палец двумя пластинами поверх остальных */
  const turn = [[-70, 0.02, 0.088], [-100, 0.055, 0.086], [-128, 0.084, 0.085], [-160, 0.097, 0.081], [-190, 0.096, 0.078], [-226, 0.088, 0.075]].map(([a, h, r]) =>
      at3(h, Math.cos(a * RAD) * r, Math.sin(a * RAD) * r - 0.01).toArray(),
    ),
    thumb = (a, b, r) => bag.add('plate', tube(smoothCurve(turn.slice(a, b)), k => r * (1 - k * 0.16) * (k < 0.08 || k > 0.92 ? 0.86 : 1), 9, 8));
  thumb(0, 4, 0.045);
  thumb(3, 6, 0.036);
}

/* Накладка на сустав пальца, у q7 - шип */
function knuckle(at3, h, r, slip, l = 0.014) {
  const a = (62 + slip) * RAD,
    p = k => at3(h, Math.cos(a) * k * 0.93, Math.sin(a) * k).toArray();
  return tube(smoothCurve([p(r), p(r + 0.02 + l * 0.4), p(r + 0.022 + l)]), k => 0.014 * (1 - k) ** 0.6 + 0.001, 5, 6);
}
