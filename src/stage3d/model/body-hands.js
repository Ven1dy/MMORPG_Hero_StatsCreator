/**
 * Кисти в перчатках: кулак вокруг древка и свободная рука мага.
 */
import { LIMB, RIG } from './rig.js';
import { blob, chain } from './sculpt-forms.js';
import { vec3 } from '../kit/math.js';

/* Наклон древка в кисти: куда смотрит верх оружия. По нему же стоят пластины латных перчаток и само оружие.
   Меч наклонен вперед: рука опущена, и с отвесным клинком кисть была бы заломлена назад */
const GRIP = {
  w: { r: [-0.14, 0.94, 0.31], l: [0.06, 1, 0.02] },
  a: { r: [-0.1, 1, 0.1], l: [0.05, 1, 0.01] },
  m: { r: [-0.05, 1, 0], l: null },
};

/* Место древка в кулаке: at - точка, up - вдоль древка к большому пальцу, front - вперед, inner - к телу.
   null, если рука свободна */
export function grip(cls, s) {
  if (!GRIP[cls][s]) return null;
  const up = vec3(...GRIP[cls][s]).normalize(),
    inner = vec3(s === 'r' ? 1 : -1, 0, 0).addScaledVector(up, s === 'r' ? -up.x : up.x).normalize(),
    front = vec3(0, 0, 1).addScaledVector(up, -up.z).normalize();
  return { at: vec3(...RIG.fist[s]).add(vec3(0, 0, 0.02)), up, inner, front };
}

const place = (g, a, b, c, r) => {
  const p = g.at.clone().addScaledVector(g.inner, a).addScaledVector(g.up, b).addScaledVector(g.front, c);
  return [p.x, p.y, p.z, r];
};

/* Кулак: пальцы обходят древко радиусом 0,052 */
function fist(g, wrist) {
  const turn = (deg, y, r, w) => {
      const a = (deg * Math.PI) / 180;
      return place(g, -Math.cos(a) * r, y, Math.sin(a) * r, w);
    },
    forms = [];
  [0.066, 0.023, -0.02, -0.06].forEach((y, i) => {
    const w = [0.0225, 0.0235, 0.0225, 0.0195][i],
      e = y * 0.92;
    forms.push(
      ...chain([[...wrist, LIMB.wrist - 0.012], turn(-35, y * 0.75, 0.078, 0.034), turn(22, y, 0.088, w + 0.008)], 0.022),
      ...chain([turn(22, y, 0.088, w + 0.006), turn(88, y, 0.082, w + 0.002), turn(150, e, 0.079, w), turn(208, e, 0.075, w - 0.003)], 0.011),
    );
  });
  forms.push(blob(turn(-62, 0, 0.075, 0).slice(0, 3), [0.046, 0.08, 0.05], 0.03));
  forms.push(
    ...chain([turn(-80, 0.03, 0.085, 0.036), turn(-120, 0.082, 0.086, 0.031), turn(-172, 0.098, 0.08, 0.026), turn(-222, 0.09, 0.077, 0.021)], 0.014),
  );
  return forms;
}

/* Свободная кисть: пальцы чуть согнуты, указательный прямее остальных */
function relaxed(s, wrist) {
  const front = vec3(...RIG.fist[s]).sub(vec3(...RIG.wrist[s])).normalize(),
    inner = vec3(s === 'r' ? 1 : -1, -0.25, 0.1);
  inner.addScaledVector(front, -inner.dot(front)).normalize();
  const up = front.clone().cross(inner).multiplyScalar(s === 'r' ? -1 : 1);
  if (up.z < 0) up.negate();
  const g = { at: vec3(...wrist), up, inner, front },
    forms = [];
  [0.062, 0.022, -0.019, -0.057].forEach((y, i) => {
    const w = [0.0215, 0.0225, 0.0215, 0.0185][i],
      l = [0.95, 1.05, 1, 0.8][i];
    let a = 0,
      c = 0.135,
      q = 0.12 + i * 0.05;
    const pts = [place(g, 0, y, c, w + 0.004)];
    for (const [step, bend] of [
      [0.062, 0.3 + i * 0.09],
      [0.044, 0.38 + i * 0.07],
      [0.034, 0.3],
    ]) {
      q += bend;
      a += Math.sin(q) * step * l;
      c += Math.cos(q) * step * l;
      pts.push(place(g, a, y * (1 + c * 0.6), c, w - pts.length * 0.0015));
    }
    forms.push(...chain([[...wrist, LIMB.wrist - 0.016], place(g, 0, y * 0.95, 0.12, w + 0.012)], 0.024), ...chain(pts, 0.01));
  });
  forms.push(...chain([place(g, 0.01, 0.03, 0.02, 0.036), place(g, 0.045, 0.085, 0.075, 0.029), place(g, 0.075, 0.105, 0.125, 0.023), place(g, 0.088, 0.105, 0.165, 0.019)], 0.02));
  return forms;
}

/* Кисть класса cls, сторона s: r правая, l левая. Ответ - задание forms из jobs.js */
export function handJob(cls, s) {
  const w = RIG.wrist[s],
    e = RIG.elbow[s],
    up = w.map((v, i) => v + (e[i] - v) * 0.2),
    g = grip(cls, s),
    forms = [
      ...(g ? fist(g, w) : relaxed(s, w)),
      ...chain(
        [
          [...up, LIMB.wrist + 0.028],
          [...w, LIMB.wrist - 0.002],
        ],
        0.03,
      ),
    ],
    [x, y, z] = RIG.fist[s];
  return { forms, box: [x - 0.24, y - 0.24, z - 0.36, x + 0.24, y + 0.36, z + 0.26], h: 0.012 };
}
