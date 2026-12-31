/**
 * Шлем воина: купол, назатыльник, налобник, забрало с прорезью и глаза.
 */
import { clamp, lerp } from '../../../core/math.js';
import { addGlow } from '../../kit/glow.js';
import { T } from '../../kit/three.js';
import { helmCrest } from './helm-crest.js';
import { helmPoint, helmSurf } from './helm-form.js';
import { dent } from './wear.js';

/* Высота прорези на угле deg: к вискам поднимается */
const slit = deg => 3.352 + 0.052 * Math.min(1, Math.abs(deg) / 58) ** 1.2;

/* Шлем меньше исходной формы: голова в пропорции к росту */
const FIT = new T.Matrix4().makeTranslation(0, 3.3, 0.05).multiply(new T.Matrix4().makeScale(0.9, 0.93, 0.93)).multiply(new T.Matrix4().makeTranslation(0, -3.3, -0.05));

/* Строит по нескольку пластин за шаг */
export const buildHelm = (bag, o) => bag.withinSteps(FIT, () => helm(bag, o));

function* helm(bag, { q, rich }) {
  const worn = q === 0 ? dent(7, 0.012) : null;
  /* Темный слой под прорезью */
  bag.plate(
    helmSurf(-180, 180, () => 3.52, () => 3.09, () => -0.03),
    { mat: 'dark', thick: 0.004, loop: 1, nu: 28, nv: 6 },
  );
  /* Купол */
  bag.plate(
    helmSurf(-180, 180, () => 3.678, s => lerp(3.45, 3.27, clamp(Math.abs(s) * 4 - 1.4, 0, 1)), () => 0),
    { lift: worn, loop: 1, nu: 40, nv: 12, thick: 0.012 },
  );
  yield;
  /* Назатыльник: слои с отгибом наружу */
  const lames = rich > 1 ? 3 : 2;
  for (let i = 0; i < lames; i++) {
    const y = 3.35 - i * (0.23 / lames),
      at = helmSurf(
        82,
        278,
        s => y + 0.02 * s * s,
        s => y - 0.115 - 0.035 * (1 - s * s) * (i === lames - 1 ? 1 : 0.4),
        (s, t) => 0.012 + i * 0.013 + (1 - s * s * 0.7) * (0.02 + i * 0.022) * t * t,
      );
    bag.plate(at, { lift: worn, nu: 18, nv: 5, rim: rich && { on: 'rbl', w: 0.009, h: 0.007 } });
  }
  yield;
  rich > 1 ? cheeks(bag, q, worn) : visor(bag, q, rich, worn);
  yield;
  browPlate(bag, q, rich, worn);
  yield;
  /* Глаза */
  for (const x of [-1, 1]) {
    const at = helmSurf(
      x > 0 ? 9 : -46,
      x > 0 ? 46 : -9,
      s => slit(27.5 + s * 18.5 * x) + 0.004 + 0.012 * (1 - s * s),
      s => slit(27.5 + s * 18.5 * x) - 0.014 - 0.008 * (1 - s * s),
      () => -0.012,
    );
    bag.plate(at, { mat: 'eye', thick: 0.004, nu: 8, nv: 3 });
    if (q > 1) {
      const p = helmPoint(27 * x, slit(27) - 0.004, 0.02).applyMatrix4(FIT);
      bag.later((group, mats, c) => addGlow(c, [0.2, 0.09], 0.16 + q * 0.045, p.toArray(), group));
    }
  }
  /* Ушные накладки */
  bag.mirrored(() => {
    const at = helmSurf(76, 112, s => 3.43 - 0.03 * s * s, s => 3.27 + 0.03 * s * s, () => 0.03);
    bag.plate(at, { nu: 8, nv: 6, thick: 0.02, rim: { w: 0.01, h: 0.008 } });
    bag.rivets(at, [[0, 0.5]], 0.022, 'trim');
  });
  yield;
  helmCrest(bag, { q, rich });
}

/* Забрало: ребро по центру, дыхательные щели, подбородок острием */
function visor(bag, q, rich, worn) {
  const jag = q >= 7 ? 0.03 : 0,
    low = s => 3.02 + 0.115 * Math.abs(s) ** 1.3 + jag * Math.max(0, Math.sin(Math.abs(s) * 9)) * 0.4;
  const at = helmSurf(-84, 84, s => slit(s * 84) - 0.021, low, (s, t) => {
    const a = Math.abs(s);
    return 0.018 + 0.026 * Math.max(0, 1 - Math.abs(a - 0.5) * 2.4) * Math.max(0, 1 - Math.abs(t - 0.2) * 1.3) + 0.012 * t * t;
  });
  bag.plate(at, {
    lift: worn,
    nu: 30,
    nv: 10,
    creaseS: [-0.5, 0, 0.5],
    rim: { w: 0.01, h: 0.009, mat: rich ? 'trim' : 'plate', on: 'all' },
  });
  for (const x of [-1, 1])
    for (let i = 0; i < 4; i++) {
      const s = x * (0.12 + i * 0.085);
      bag.line(at, [[s, 0.42 + i * 0.03], [s + x * 0.018, 0.6], [s + x * 0.02, 0.78 - i * 0.03]], {
        mat: 'dark',
        w: k => 0.007 * Math.sin(0.35 + k * 2.4),
        h: 0.0015,
      });
    }
  if (rich) bag.line(at, [[0, 0.3], [0, 0.6], [0, 0.99]], { w: k => 0.013 - k * 0.006, h: 0.012 });
}

/* Нащечники старших лат: две пластины, между ними темная щель до подбородка */
function cheeks(bag, q, worn) {
  const low = a => 3.0 + 0.13 * a + (q > 6 ? 0.02 * Math.abs(Math.sin(a * 8)) : 0);
  bag.mirrored(() => {
    const at = helmSurf(
      7,
      86,
      s => slit(7 + (s + 1) * 39.5) - 0.024 - 0.05 * Math.max(0, 1 - (s + 1) * 2.2),
      s => low((s + 1) / 2),
      (s, t) => 0.02 + 0.024 * Math.max(0, 1 - Math.abs(s + 0.15) * 1.8) * Math.max(0, 1 - Math.abs(t - 0.2) * 1.3) + 0.014 * t * t,
    );
    bag.plate(at, { lift: worn, nu: 18, nv: 10, creaseS: [-0.15], rim: { w: 0.012, h: 0.012 } });
    for (let i = 0; i < 4; i++) bag.line(at, [[-0.45 + i * 0.17, 0.5 + i * 0.03], [-0.44 + i * 0.17, 0.64], [-0.42 + i * 0.17, 0.8 - i * 0.03]], { mat: 'dark', w: k => 0.008 * Math.sin(0.35 + k * 2.4), h: 0.0015 });
  });
}

/* Налобник: нависает над прорезью, по центру спускается носовой пластиной */
function browPlate(bag, q, rich, worn) {
  const peak = 0.05 + rich * 0.022,
    nose = s => 0.115 * Math.max(0, 1 - Math.abs(s) * 9) ** 0.8;
  const at = helmSurf(
    -88,
    88,
    s => 3.468 + peak * Math.max(0, 1 - Math.abs(s) * 2.6) + 0.02 * Math.abs(s),
    s => slit(s * 88) + 0.021 - nose(s),
    (s, t) => 0.026 + 0.022 * t * t * (1 - s * s * 0.6),
  );
  bag.plate(at, {
    lift: worn,
    nu: 44,
    nv: 7,
    creaseS: [0],
    rim: { w: 0.011, h: 0.01, mat: rich ? 'trim' : 'plate' },
  });
  if (!rich) return bag.rivets(at, [-0.8, -0.55, -0.3, 0.3, 0.55, 0.8].map(s => [s, 0.4]), 0.009, 'trim');
  if (rich > 1) bag.gem(at, 0, 0.3, { w: 0.022, h: 0.034, n: 6 });
}
