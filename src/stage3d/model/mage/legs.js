/**
 * Низ: нижняя мантия, поножи и башмаки с загнутым носком.
 */
import { RIG, SIDES } from '../rig.js';
import { folds, ragged, round, skirt, slit } from './form.js';
import { jewel } from './gems.js';
import { addPlate, cord } from './metal.js';
import { mix, step } from './numbers.js';
import { laceBand } from './ornament.js';
import { sheet } from './weave.js';

export function addLegs(F) {
  const { q } = F.mats;
  underskirt(F, q);
  for (const [side, s] of SIDES) greave(F, side, s, q);
}

/* Нижняя мантия под главным полотном, спереди открыта ниже колен */
function underskirt(F, q) {
  const n = 15,
    seed = 4.2,
    gap = v => mix(0.2, 0.95, v),
    low = a => mix(0.62, 0.22, step(0.4, 1.3, Math.min(a, Math.PI * 2 - a))) + (q ? 0 : 0.2 * ragged(a, 1));
  const f = (u, v) => {
    const a = slit(u, gap(v)),
      y = mix(2.08, low(a), v);
    return round(a, y, skirt(y), -0.075 + 0.055 * step(2, 1, y) * (folds(a, y, { n, seed }) - 0.4));
  };
  const shade = (u, v, p) => mix(0.35, 1.05, folds(slit(u, gap(v)), p.y, { n, seed })) * mix(0.75, 1, v);
  F.add('cloth', sheet(f, { nu: 84, nv: 10, shade }));
  if (!q) return;
  F.add(
    'trim',
    cord(
      Array.from({ length: 97 }, (_, i) => f(i / 96, 1)),
      0.01,
      { n: 90, seg: 4 },
    ),
  );
  if (q > 3) laceBand(F, (u, v) => f(u, mix(0.86, 0.985, v)), 96, { raise: 0.008, shade });
}

/* Понож: щиток на голени и чашка колена */
function greave(F, side, s, q) {
  const k = RIG.knee[side],
    a = RIG.ankle[side],
    on = (t, z) => [mix(k[0], a[0], t) + s * 0.004, mix(k[1], a[1], t), mix(k[2], a[2], t) + z];
  addPlate(F, {
    key: q > 1 ? 'plate' : 'leather',
    rimKey: q ? 'trim' : 'leather',
    spine: [on(0.04, 0.105), on(0.3, 0.1), on(0.55, 0.085), on(0.76, 0.08)],
    side: [1, 0, 0],
    width: v => 0.108 - 0.034 * v,
    bulge: 0.055,
    ridge: q > 3 ? 0.014 : 0.004,
    rim: 0.01,
    dark: 0.8,
    nv: 14,
  });
  if (q < 2) return;
  addPlate(F, {
    spine: [on(0.13, 0.13), on(0.0, 0.155), on(-0.12, 0.14), on(-0.23, 0.115)],
    side: [1, 0, 0],
    width: v => 0.098 * Math.pow(1 - v, 0.6) * (0.9 + 0.3 * Math.sin(v * 3)),
    bulge: 0.045,
    ridge: 0.012,
    rim: 0.009,
    dark: 0.9,
    nv: 10,
  });
  if (q > 3) jewel(F, on(0.01, 0.205), [0, 0.1, 1], 0.026, { tall: 1.35 });
}

export function addBoots(F) {
  for (const [side] of SIDES) boot(F, side);
}

function boot(F, side) {
  const { q } = F.mats,
    a = RIG.ankle[side],
    t = RIG.toe[side],
    dx = t[0] - a[0],
    dz = t[2] - a[2],
    l = Math.hypot(dx, dz),
    ex = dz / l,
    ez = -dx / l,
    end = q > 3 ? 1.34 : q ? 1.22 : 1.12;
  /* k - вдоль стопы от пятки к носку, u - поперек через подъем */
  const f = (u, v, up = 0) => {
    const k = mix(-0.34, end, v),
      w = (u - 0.5) * 3.5,
      tip = step(1.0, end, k),
      half =
        0.13 *
          Math.sqrt(Math.min(1, (k + 0.36) * 6)) *
          (1 - 0.1 * step(0.1, 0.4, k) * step(0.7, 0.4, k)) *
          Math.pow(1 - step(0.75, end + 0.03, k), 0.75) +
        0.004 +
        up,
      high = mix(0.3, 0.165, step(0.1, 0.8, k)) * (1 - 0.7 * step(0.85, end, k)) * Math.sqrt(Math.min(1, (k + 0.38) * 7)) + up,
      s = Math.sin(w) * half;
    return [
      a[0] + dx * k + ex * s,
      0.004 + Math.max(0, Math.cos(w)) * high + (q > 1 ? 0.12 : 0.03) * tip * tip,
      a[2] + dz * k + ez * s,
    ];
  };
  F.add('leather', sheet(f, { nu: 16, nv: 24, shade: (u, v) => mix(1.1, 0.6, Math.abs(u * 2 - 1)) }));
  /* рант и голенище */
  const welt = [];
  for (let i = 0; i <= 20; i++) welt.push(f(0.04, i / 20, 0.004));
  for (let i = 19; i >= 0; i--) welt.push(f(0.96, i / 20, 0.004));
  F.add(q ? 'trim' : 'leather', cord(welt, 0.012, { n: 50, seg: 5 }));
  const kn = RIG.knee[side],
    shaft = (u, v) => {
      const w = u * Math.PI * 2,
        h = mix(0.14, 0.5, v),
        c = (h - a[1]) / (kn[1] - a[1]),
        r = mix(0.128, 0.165, v) + 0.012 * Math.sin(v * 14) * (1 - v) + (q > 3 ? 0.03 * Math.max(0, Math.cos(w)) ** 4 * v : 0);
      return [
        mix(a[0], kn[0], c) + Math.sin(w) * r,
        h + (q > 3 ? 0.07 * Math.max(0, Math.cos(w)) ** 4 * v : 0),
        mix(a[2], kn[2], c) + Math.cos(w) * r,
      ];
    };
  F.add('leather', sheet(shaft, { nu: 24, nv: 6, closed: true, thick: 0.014, shade: (u, v) => mix(0.7, 1.05, v) }));
  if (!q) return;
  F.add(
    'trim',
    cord(
      Array.from({ length: 28 }, (_, i) => shaft(i / 28, 1)),
      0.011,
      { closed: true, n: 44, seg: 5 },
    ),
  );
  if (q > 1)
    addPlate(F, {
      spine: [f(0.5, 0.36, 0.012), f(0.5, 0.55, 0.012), f(0.5, 0.75, 0.012), f(0.5, 0.9, 0.012), f(0.5, 1, 0.012)],
      side: [ex, 0, ez],
      out: [dx, 1, dz],
      width: v => 0.07 * Math.pow(1 - v, 0.6) * (0.9 + 0.4 * Math.sin(v * 3)) + 0.001,
      bulge: 0.02,
      curl: 0.35,
      ridge: 0.01,
      rim: 0.007,
      dark: 0.9,
      nv: 12,
    });
  if (q > 5) jewel(F, f(0.5, 0.6, 0.045), [dx * 0.5, 1, dz * 0.5], 0.02, { tall: 1.3, up: [dx, 0, dz] });
}
