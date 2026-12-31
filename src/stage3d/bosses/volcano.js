/**
 * Сердце Вулкана: каменный великан с бьющимся сердцем в груди, двумя солнцами над рогами и огнем в кратерах плеч.
 */
import { T } from '../kit/three.js';
import { facet, glow, mix, paint, put, rgb, step } from '../beasts/pet-mesh.js';
import { cast, ground, tint } from './clay.js';
import { horn } from './details.js';
import { flames, sparks } from './fx.js';
import { plate } from './plating.js';
import { boulder, rubble, sole } from './rock.js';
import { CRATERS, HAND, HEART, LAVA, ROCK, volcanoBody } from './volcano-body.js';

/* Высота каменной плиты под ногами */
const LIFT = 0.3;
const HORN = { rings: 7, from: ROCK.dark, to: rgb('#7a4a34'), skin: [0.6, -0.5, 0.8, 1] };
/* Концы рогов, над ними висят солнца */
const TIPS = [1, -1].map(s => [s * 0.52, 4.52, 0.42]);
const SUN = [HAND[0], HAND[1] + 0.72, HAND[2] + 0.28];

/* Раскаленный шар с темной коркой: r - радиус, k - яркость */
async function ember(at, r, k, seed, rest) {
  const g = put(new T.IcosahedronGeometry(r, 5), at),
    flat = new T.BufferGeometry();
  /* у шара из граней вершины повторяются: плитам нужны нормали от центра */
  flat.setAttribute('position', g.attributes.position);
  flat.setAttribute('normal', new T.Float32BufferAttribute(Array.from(g.attributes.position.array, (v, i) => (v - at[i % 3]) / r), 3));
  flat.setIndex([...Array(g.attributes.position.count).keys()]);
  const { gap } = await plate(flat, { size: () => r * 0.62, h: r * 0.2, depth: r * 0.08, flat: 0.5, seed }, rest);
  return tint(flat, (_, n, i) => (gap[i] ? glow('#ff6a14', k) : mix(rgb('#5a1a08'), ROCK.dark, 0.3)), [0.7, -0.9, 1, 1], null, rest);
}

const pulse = (at, w) => p => [(p[0] - at[0]) * w, (p[1] - at[1]) * w, (p[2] - at[2]) * w, 0];
const hover = (h, f) => () => [0, h, 0, f];

/* Дыхание груди и медленное движение рук */
function motion([x, y, z], n) {
  const a = Math.abs(x),
    chest = step(1.6, 2.5, y) * step(1.9, 0.9, a) * 0.018,
    hand = x < -1.2 ? step(1.3, 2.4, -x) * step(0.1, 1.4, z) * 0.05 : 0;
  return [n[0] * chest, n[1] * chest * 0.5 + hand, n[2] * chest, x < -1.2 ? 1.1 : 0.3];
}

export async function volcano(rest) {
  const body = await volcanoBody(rest),
    heart = await ember([HEART[0], HEART[1], HEART[2] + 0.02], 0.27, 5, 3, rest),
    suns = [];
  for (const [i, t] of TIPS.entries()) suns.push({ ...(await ember([t[0], t[1] + 0.26, t[2] + 0.02], 0.15, 5, 7 + i, rest)), sway: hover(0.035, i * 2) });
  const ball = { ...(await ember(SUN, 0.3, 5, 11, rest)), sway: hover(0.05, 1.1) };
  heart.sway = pulse(HEART, 0.1);
  const crown = [1, -1].flatMap(s => [
    horn([[s * 0.24, 3.62, 0.5], [s * 0.52, 3.86, 0.4], [s * 0.66, 4.18, 0.34], [s * 0.52, 4.52, 0.42]], 0.13, HORN),
    horn([[s * 0.3, 3.46, 0.42], [s * 0.6, 3.5, 0.34], [s * 0.78, 3.66, 0.36]], 0.09, HORN),
    /* каменные ребра держат сердце */
    ...[0.24, 0.0, -0.24].map(d => horn([[s * 0.46, HEART[1] + d * 1.25, 0.6], [s * 0.36, HEART[1] + d * 1.1, 0.86], [s * 0.13, HEART[1] + d * 0.8, 0.96]], 0.075, HORN)),
  ]);
  await rest();
  /* зубцы по краю кратеров и шипы на спине */
  const teeth = CRATERS.flatMap(({ b }) =>
      Array.from({ length: 9 }, (_, i) => {
        const a = (i / 9) * 6.28,
          [c, d] = [Math.cos(a), Math.sin(a)];
        return boulder([b[0] + c * 0.44, b[1] + 0.2, b[2] + d * 0.44], [0.13, 0.15 + 0.06 * ((i * 7) % 3), 0.13], 40 + i, ROCK.base, { detail: 1, turn: a });
      }),
    ),
    spikes = [[0, 3.55, -0.62, 0.62], [0.42, 3.45, -0.66, 0.5], [-0.42, 3.45, -0.66, 0.5], [0, 2.95, -0.92, 0.5], [0.5, 2.8, -0.82, 0.4], [-0.5, 2.8, -0.82, 0.4]].map(([x, y, z, l], i) =>
      paint(put(facet(new T.ConeGeometry(0.17, l, 5, 1)), [x, y + l * 0.2, z - l * 0.25], [-0.75, i, 0]), (p, n) => mix(ROCK.base, ROCK.dark, 0.5 - n[1] * 0.4), [0.85, -0.6, 1, 1]),
    ),
    stones = [
      boulder([0.7, -0.3, 0.35], [1.8, 0.36, 1.6], 9, ROCK.base, { lit: 0.9, detail: 3 }),
      boulder([-0.9, -0.3, 0.1], [1.6, 0.35, 1.5], 13, ROCK.base, { lit: 0.9, detail: 3 }),
      rubble(26, 2.1, 2.9, 31, ROCK.base, { lit: 0.5, down: LIFT }),
    ].flat(Infinity);
  /* камни, поднятые жаром */
  const drift = [[-2.55, 3.2, -0.3, 0.13], [2.5, 3.5, 0.2, 0.16], [2.75, 2.7, -0.5, 0.1], [-2.7, 1.5, -0.4, 0.12], [-1.0, 4.5, -0.6, 0.11], [1.15, 4.75, -0.5, 0.09]].map(([x, y, z, r], i) => ({ ...boulder([x, y, z], [r, r * 1.2, r], 70 + i, ROCK.base, { lit: 1, detail: 1 }), sway: hover(0.09, i * 1.3) }));
  await rest();
  const g = new T.Group(),
    fire = CRATERS.flatMap(({ b }, q) => [[0, 0, 0.8, 1.3], [0.2, 0.05, 0.6, 0.95], [-0.2, -0.06, 0.6, 1.05], [0.02, 0.2, 0.5, 0.8]].map(([x, z, w, h], i) => [b[0] + x, b[1] - 0.05, b[2] + z, w, h * (1 + 0.08 * ((i + q) % 3))]));
  const look = { repeat: 0.9, depth: 0.035, pulse: 0.75, rim: '#4a1606', ember: LAVA, heat: 5 };
  g.add(
    await cast([body, heart, suns, ball, crown, teeth, spikes, sole(LIFT)], look, motion, rest),
    ground(await cast([stones, drift], look, null, rest)),
    flames([...fire, [SUN[0], SUN[1] - 0.3, SUN[2], 0.95, 1.15], ...TIPS.map(t => [t[0], t[1] + 0.13, t[2], 0.36, 0.52])], '#ff4a0a'),
    sparks(110, i => (i % 2 ? [(i % 4 > 1 ? 1.5 : -1.5) + (Math.random() - 0.5) * 0.4, 3.95, -0.15] : [(Math.random() - 0.5) * 4, 0.1, (Math.random() - 0.5) * 3]), { rise: [0, 1.7, 0] }),
  );
  g.children.forEach(x => (x.position.y = LIFT));
  return g;
}
