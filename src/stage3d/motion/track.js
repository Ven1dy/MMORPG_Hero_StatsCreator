/**
 * Дорожка движения: кадры с долями времени и плавный проход между ними без остановок и перелетов.
 */
import { AT, SIZE, mix, writePose } from './pose.js';

/* Слова -> числа. keys - [[доля, позы словами]], base - стойка словами */
export const makeTrack = (keys, base) => keys.map(([k, o]) => ({ k, p: writePose(o, base) }));

/* Наклон кривой в точке b: ноль на вершинах, поэтому движение не проскакивает кадр */
function slope(a, b, c, ta, tb, tc) {
  if (tb - ta < 1e-6 || tc - tb < 1e-6) return 0;
  const l = (b - a) / (tb - ta),
    r = (c - b) / (tc - tb);
  if (l * r <= 0) return 0;
  const m = (c - a) / (tc - ta),
    most = 3 * Math.min(Math.abs(l), Math.abs(r));
  return Math.sign(m) * Math.min(Math.abs(m), most);
}

const FEET = ['footR', 'footL'].map(k => AT[k]);

/* Поза в доле k. home - живая стойка: из нее движение выходит. back - вернуться в нее в конце, иначе остаться в последнем кадре */
export function playTrack(track, k, home, out, back = true) {
  const n = track.length,
    time = i => (i < 0 ? 0 : i >= n ? 1 : track[i].k),
    pose = i => (i < 0 ? home : i >= n ? (back ? home : track[n - 1].p) : track[i].p);
  let i = -1;
  while (i < n - 1 && track[i + 1].k <= k) i++;
  const t0 = time(i),
    t1 = time(i + 1),
    d = t1 - t0;
  if (d < 1e-6) return mix(out, pose(i), pose(i), 0);
  const u = Math.min(1, Math.max(0, (k - t0) / d)),
    a = pose(i - 1),
    b = pose(i),
    c = pose(i + 1),
    e = pose(i + 2),
    ta = i > -1 ? time(i - 1) : -1,
    te = i + 1 < n ? time(i + 2) : 2,
    u2 = u * u,
    u3 = u2 * u,
    hb = 2 * u3 - 3 * u2 + 1,
    hc = 3 * u2 - 2 * u3,
    mb = (u3 - 2 * u2 + u) * d,
    mc = (u3 - u2) * d;
  for (let j = 0; j < SIZE; j++) {
    const s0 = i < 0 ? 0 : slope(a[j], b[j], c[j], ta, t0, t1),
      s1 = i + 1 >= n ? 0 : slope(b[j], c[j], e[j], t0, t1, te);
    out[j] = b[j] * hb + c[j] * hc + s0 * mb + s1 * mc;
  }
  /* Ступня переставляется, а не скользит: чем длиннее шаг, тем выше подъем */
  for (const f of FEET) {
    const step = Math.hypot(c[f] - b[f], c[f + 2] - b[f + 2]);
    if (step > 0.05) out[f + 1] += Math.min(0.22, step * 0.3) * Math.sin(Math.PI * u) ** 2;
  }
  return out;
}
