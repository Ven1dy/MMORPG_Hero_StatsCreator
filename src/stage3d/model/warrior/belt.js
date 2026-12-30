/**
 * Пояс воина: ремень с большой пряжкой, подсумки, набедренные щитки.
 */
import { clamp } from '../../../core/math.js';
import { T } from '../../kit/three.js';
import { disc, lionAt, star } from './emblems.js';
import { clothSkirt } from './skirt-cloth.js';
import { skirt } from './skirt-form.js';
import { place } from './strip.js';
import { torso } from './surfaces.js';
import { dent } from './wear.js';

export function buildBelt(bag, o) {
  const { q, rich } = o,
    metal = rich ? 'trim' : 'plate',
    worn = q === 0 ? dent(2, 0.014) : () => 0;
  clothSkirt(bag, o);
  tassets(bag, q, rich, worn, metal);
  const belt = torso(-180, 180, () => 2.165, () => 2.05, () => 0.03);
  bag.plate(belt, { mat: 'leather', loop: 1, nu: 40, nv: 3, thick: 0.016 });
  for (const e of ['t', 'b']) bag.rim(belt, { on: e, w: 0.007, h: 0.007, mat: rich > 1 ? 'trim' : 'strap' });
  bag.rivets(belt, Array.from({ length: 16 }, (_, i) => [-0.94 + i * 0.125, 0.5]), 0.012);
  /* Второй ремень наискось */
  const low = torso(-180, 180, s => 2.035 - 0.05 * Math.sin(s * 3.14), s => 1.975 - 0.05 * Math.sin(s * 3.14), () => 0.05);
  bag.plate(low, { mat: 'strap', loop: 1, nu: 40, nv: 3, thick: 0.01 });
  if (rich) for (const d of [-62, -40, 44, 66]) pouch(bag, d);
  buckle(bag, belt, q, rich);
}

/* Подсумок на ремне: коробка с клапаном */
function pouch(bag, deg) {
  const at = torso(deg - 10, deg + 10, () => 2.1, () => 1.965, (s, t) => 0.05 + 0.035 * (1 - s ** 6) * Math.sin(0.5 + t * 2.4));
  bag.plate(at, { mat: 'leather', nu: 6, nv: 5, thick: 0.01 });
  const flap = torso(deg - 10.5, deg + 10.5, () => 2.115, s => 2.03 - 0.02 * (1 - Math.abs(s)), (s, t) => 0.056 + 0.04 * (1 - s ** 6) * Math.sin(0.5 + t * 1.6));
  bag.plate(flap, { mat: 'strap', nu: 6, nv: 4, thick: 0.009 });
  bag.rivets(flap, [[0, 0.8]], 0.011);
}

/* Набедренные щитки: два звена внахлест, передний край скошен к боку */
function tassets(bag, q, rich, worn, metal) {
  for (const x of [-1, 1])
    for (const [mid, half, long, add] of [[128, 21, 0.36, 0], [47, 24, 0.44, 0], [88, 23, 0.5, 0.018]]) {
      const l = q === 0 && x > 0 && mid === 88 ? long * 0.7 : long,
        seg = (y0, y1, lift, on) => {
          const at = skirt(
            t => x * mid - half * (1 - 0.08 * t),
            t => x * mid + half * (1 - 0.08 * t),
            () => y0,
            s => y1 - 0.075 * (1 - Math.abs(s) ** 1.2) - (mid < 60 ? 0.05 * s * x : 0),
            (s, t) => lift + add + 0.02 * t + 0.012 * (1 - s * s),
          );
          bag.plate(at, {
            nu: 10,
            nv: 6,
            creaseS: [0],
            thick: 0.015,
            lift: (s, t) => 0.012 * Math.max(0, 1 - Math.abs(s) * 3) + 0.012 * clamp(t * 6 - 5, 0, 1) + worn(s, t),
            rim: { w: 0.014, h: 0.012, mat: metal, on },
          });
          return at;
        };
      const lo = seg(1.93 - l * 0.42, 1.93 - l, 0.02, 'all'),
        up = seg(1.99, 1.93 - l * 0.5, 0.034, 'all');
      bag.rivets(lo, [[-0.72, 0.55], [0.72, 0.55]], 0.011);
      bag.rivets(up, [[-0.75, 0.2], [0.75, 0.2]], 0.011);
    }
}

/* Пряжка: рамка простого ремня, лев на щитке или звезда темных лат */
function buckle(bag, belt, q, rich) {
  const m = place(belt, 0, 0.55, { lift: 0.05 });
  if (rich < 2) {
    const frame = new T.TorusGeometry(0.066, 0.013, 4, 4, Math.PI * 2).rotateZ(Math.PI / 4).scale(1.25, 1, 1);
    bag.add('trim', frame, m);
    return void bag.add('trim', new T.BoxGeometry(0.1, 0.016, 0.016), m);
  }
  disc(bag, m, 0.112, q === 7 || q === 8 ? 'strap' : 'plate');
  const up = m.clone().multiply(new T.Matrix4().makeTranslation(0, 0, 0.012));
  q === 7 || q === 8 ? star(bag, up, 0.135, 0.27) : lionAt(bag, up, 0.102);
}
