/**
 * Нагрудник поверх куртки: центральный лист, грудные лепестки, набор на животе, ремни крест-накрест, спинка.
 */
import { step } from './curves.js';
import { buckle, jewel, rivets, strap } from './details.js';
import { spot, torso } from './maps.js';
import { addPlate, leafWidth } from './plate.js';

/* Перевязь: от плеча через грудь к боку и по спине обратно */
const low = h => a => h - (h - 0.045) * step(0.62, 1.15, Math.abs(a)) + 0.042 * Math.exp(-((a / 0.26) ** 2)),
  band = s => [[s * 2.55, 2.9], [s * 1.25, 2.93], [s * 0.72, 2.8], [s * 0.05, 2.55], [s * -0.75, 2.3], [s * -1.6, 2.2], [s * -2.4, 2.3]];

export function buildCuirass(to, m) {
  const vein = [0, 0, 4, 5][m.rich],
    skin = { face: m.metal, trim: m.trim },
    high = m.q > 6 ? 0.03 : 0.018;
  if (m.q === 0) {
    /* Рванье: кожаная латка на груди и одна перевязь */
    addPlate(to, torso, { y0: 2.36, y1: 2.8, half: t => 0.42 + 0.12 * Math.sin(t * 5), mid: () => 0.16, th: 0.012, h: 0.045 }, { face: m.coat, trim: m.strap }, { rim: 0.006 });
    strap(to, torso, band(-1), 0.034, m, { h: 0.06, n: 38 });
    return;
  }
  /* Лепестки груди: листья от подмышек к центру, нижние под верхними */
  for (const s of [-1, 1]) {
    const petal = (y0, y1, w, x, tilt, h) =>
      addPlate(to, torso, { y0, y1, half: leafWidth(w, 0.55, 0.35, 0.7), mid: t => s * (x + tilt * t), th: 0.014, ridge: high, h, ny: 11 }, skin, { rim: 0.0085, vein });
    if (m.q > 3) petal(2.2, 2.62, 0.3, 0.62, 0.35, 0.046);
    if (m.q > 1) petal(2.3, 2.78, 0.36, 0.42, 0.42, 0.054);
    petal(2.42, 2.93, 0.46, 0.3, 0.5, 0.062);
    if (m.q > 6) petal(2.55, 2.97, 0.3, 0.62, 0.55, 0.08);
  }
  /* Центральный лист: острие к поясу */
  addPlate(to, torso, { y0: 2.74, y1: 2.18, half: leafWidth(0.34, 0.34, 0.45, 0.9), th: 0.018, ridge: high * 1.5, h: 0.078, ny: 11 }, skin, { rim: 0.011, vein: vein + (m.rich > 1 ? 1 : 0) });
  /* Набор на животе */
  if (m.q > 2)
    for (let i = 0; i < 3; i++) {
      const y = 2.13 + i * 0.075;
      addPlate(to, torso, { y0: y + 0.11, y1: y, half: t => 0.5 - 0.12 * t, th: 0.012, ridge: 0.012, h: 0.05 + i * 0.006 }, skin, { rim: 0.006 });
    }
  strap(to, torso, band(1), 0.03, m, { h: low(0.09), n: 38 });
  strap(to, torso, band(-1), 0.036, m, { h: low(0.102), n: 38 });
  buckle(to, spot(torso, -0.5, 2.71, 0.124), 0.045, 0.036, m.trim, 0.75);
  buckle(to, spot(torso, 0.5, 2.39, 0.124), 0.04, 0.034, m.trim, 0.75);
  if (m.rich > 1) jewel(to, spot(torso, 0, 2.58, 0.15), 0.042, 0.062, m);
  else rivets(to, torso, [[0, 2.565]], m.trim, 0.026, 0.15);

  /* Спинка: лист лопаток и позвоночник */
  for (const s of [-1, 1])
    addPlate(to, torso, { y0: 2.36, y1: 2.9, half: leafWidth(0.44, 0.5, 0.35, 0.8), mid: t => Math.PI - s * (0.34 + 0.34 * t), th: 0.014, ridge: high, h: 0.05 }, skin, { rim: 0.0085, vein });
  addPlate(to, torso, { y0: 2.8, y1: 2.12, half: leafWidth(0.24, 0.3, 0.5), mid: () => Math.PI, th: 0.016, ridge: high, h: 0.066, ny: 11 }, skin, { rim: 0.01, vein });
  rivets(to, torso, [-1, 1].flatMap(s => [[s * 0.95, 2.86], [s * 0.86, 2.52], [s * 2.3, 2.84]]), m.trim, 0.014, 0.08);
}
