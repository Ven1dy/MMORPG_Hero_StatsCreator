/**
 * Каменное основание: глыбы и осколки под боссом.
 */
import { T } from '../kit/three.js';
import { dice, facet, mix, paint, put, spots } from '../beasts/pet-mesh.js';

/* Глыба: граненый камень с неровными вершинами. size - полуоси, seed - форма */
export function boulder(at, size, seed, color, { lit = 0, turn = 0, detail = 2, skin = [0.85, -lit, 1.1, 1] } = {}) {
  const roll = dice(seed),
    planes = Array.from({ length: 13 }, () => {
      const a = roll() * 6.28,
        y = roll() * 1.9 - 0.95,
        r = Math.sqrt(1 - y * y);
      return [Math.cos(a) * r, y, Math.sin(a) * r, 0.68 + roll() * 0.22];
    }),
    g = new T.IcosahedronGeometry(1, detail),
    p = g.attributes.position;
  /* Плоские сколы: точки шара за плоскостью опускаются на нее */
  for (let i = 0; i < p.count; i++) {
    let [x, y, z] = [p.getX(i), p.getY(i), p.getZ(i)];
    let k = 1;
    for (const [a, b, c, d] of planes) {
      const h = x * a + y * b + z * c;
      if (h > d) k = Math.min(k, d / h);
    }
    k *= 1 + 0.035 * spots(x * 0.9 + seed, y * 0.9, z * 0.9);
    p.setXYZ(i, x * k, y * k, z * k);
  }
  return paint(put(facet(g), at, [0, turn, 0], size), typeof color === 'function' ? color : (q, n) => mix(color, color.map(v => v * 0.45), 0.55 - n[1] * 0.45), skin);
}

/* Кольцо осколков вокруг места: n штук, радиусы от r0 до r1 */
export function rubble(n, r0, r1, seed, color, { down = 0, ...o } = {}) {
  const roll = dice(seed);
  return Array.from({ length: n }, (_, i) => {
    const a = (i / n) * 6.28 + roll() * 0.5,
      r = r0 + (r1 - r0) * roll(),
      s = 0.07 + roll() ** 2 * 0.24;
    return boulder([Math.cos(a) * r, s * 0.3 - down, Math.sin(a) * r], [s * (0.8 + roll() * 0.7), s * (0.5 + roll() * 0.5), s], seed + i, color, { detail: 1, turn: roll() * 6, ...o });
  });
}

/* Камушек внутри плиты под ногами. Плита в габариты модели не входит, по камушку сцена просмотра находит ее низ */
export const sole = down => ({ ...boulder([0, 0.05 - down, 0], [0.05, 0.05, 0.05], 1, [0, 0, 0], { detail: 0 }), sway: () => [0, 0, 0, 0] });
