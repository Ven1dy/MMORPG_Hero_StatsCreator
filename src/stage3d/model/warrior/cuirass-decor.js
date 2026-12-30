/**
 * Украшения кирасы: золотой орел или звезда на груди, орел на спине, перевязь темных лат.
 */
import { T } from '../../kit/three.js';
import { eagle, star } from './emblems.js';
import { flat, place } from './strip.js';

/* Полоса от точки к точке в осях пластины с заострением на концах */
const spear = (bag, at, on, a, b, w, h, o = {}) =>
  bag.line(at, [0, 0.25, 0.5, 0.75, 1].map(k => on(a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k)), { w: k => w * Math.min(1, 3 * (1 - k)) * Math.min(1, 0.4 + k * 3) + 0.001, h, lift: 0.02, ...o });

export function chestOrnament(bag, at, { q, rich }) {
  if (!rich) return;
  /* Высота центра орла в долях пластины */
  const mid = 0.4;
  if (q === 7 || q === 8) {
    /* Длинный крест-звезда вдоль ребра с камнем в центре */
    const on = flat(at, 0, 0.36);
    for (const [a, b, w] of [[[0, 0], [0, 0.2], 0.032], [[0, 0], [0, -0.36], 0.038], [[0, 0], [0.19, 0.03], 0.027], [[0, 0], [-0.19, 0.03], 0.027]]) spear(bag, at, on, a, b, w, 0.02, { lift: 0.046 });
    star(bag, place(at, 0, 0.36, { lift: 0.05 }), 0.14, 0.2);
    bag.gemAt(place(at, 0, 0.4, { lift: 0.072 }), { w: 0.03, h: 0.1, n: 6 });
    return sash(bag, at);
  }
  if (rich === 1) return eagle(bag, at, 0, mid, 0.72, { small: true, up: 0.016 });
  eagle(bag, at, 0, mid + 0.02, q > 8 ? 1.2 : 1.1, { up: 0.018 });
}

/* Кожаная перевязь через грудь с заклепками */
function sash(bag, at) {
  const run = Array.from({ length: 19 }, (_, i) => [-0.9 + i * 0.079, 0.6 - 0.024 * i - 0.05 * Math.sin((i / 18) * 3.14)]);
  bag.line(at, run, { mat: 'strap', w: 0.03, h: 0.013, lift: 0.04 });
  for (let i = 1; i < 18; i += 3) if (Math.abs(i - 11) > 1) bag.add('trim', new T.SphereGeometry(0.01, 6, 4), place(at, ...run[i], { lift: 0.053 }));
}

/* Спина: ребро и орел у лопаток */
export function backOrnament(bag, at, { q, rich }) {
  const on = flat(at, 0, 0.5);
  spear(bag, at, on, [0, 0.2], [0, -0.24], 0.022, 0.018, { lift: 0.004 });
  if (rich > 1) q === 7 || q === 8 ? star(bag, place(at, 0, 0.38, { lift: 0.012 }), 0.13) : eagle(bag, at, 0, 0.4, 0.95, { small: true });
}
