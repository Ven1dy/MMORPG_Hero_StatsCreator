/**
 * Дракон: стоит на глыбах с поднятыми крыльями, в глотке жар, на брюхе щитки со светящимися швами.
 */
import { T } from '../kit/three.js';
import { rgb, step } from '../beasts/pet-mesh.js';
import { cast, ground, move, place } from './clay.js';
import { dragonBody } from './dragon-body.js';
import { dragonHead } from './dragon-head.js';
import { dragonWing } from './dragon-wing.js';
import { flames, sparks } from './fx.js';
import { boulder, rubble, sole } from './rock.js';

const HEAD = { at: [-0.06, 4.14, 1.56], turn: [0.22, -0.28, 0.04], size: 1.18 };
/* Высота каменной плиты под лапами */
const LIFT = 0.3;
const BASALT = rgb('#2c2727');

/* Взмах крыла, наклон шеи и дыхание. Вес растет от плеча к краю крыла */
function motion([x, y, z], n) {
  const a = Math.abs(x);
  if (y > 2 && a > 0.5 && z < 0.35) {
    const w = step(0.4, 3.6, a) * 0.3;
    return [-Math.sign(x) * w * 0.35, w, 0, a * -0.35];
  }
  const neck = step(2.1, 4.1, y);
  if (neck > 0) return [0.07 * neck, 0.035 * neck, 0.03 * neck, 1.2];
  if (y < 1) return [0, 0, 0, 0];
  const breath = Math.exp(-(((z - 0.3) / 0.8) ** 2)) * step(1, 1.7, y) * 0.022;
  return [n[0] * breath, n[1] * breath * 0.6, n[2] * breath * 0.5, 0.4];
}

export async function dragon(rest) {
  const head = await dragonHead(rest),
    body = await dragonBody(rest),
    wings = [];
  for (const s of [1, -1]) {
    await rest();
    wings.push(dragonWing(s));
  }
  await rest();
  const g = new T.Group(),
    stones = [
      boulder([-0.74, 0.16, 1.42], [0.64, 0.5, 0.55], 5, BASALT, { lit: 0.5 }),
      boulder([0.0, -0.3, 0.35], [1.75, 0.36, 1.6], 9, BASALT, { lit: 0.8, detail: 3 }),
      boulder([0.9, -0.3, -1.3], [1.95, 0.35, 1.75], 12, BASALT, { lit: 0.6, detail: 3 }),
      rubble(18, 2.3, 3.1, 3, BASALT, { down: LIFT }),
    ].flat(Infinity);
  const look = { repeat: 1.5, depth: 0.018, rim: '#5a1c0a', ember: '#ff4a0c', heat: 3 };
  await rest();
  g.add(await cast([body, move(head, HEAD.at, HEAD.turn, HEAD.size), wings, sole(LIFT)], look, motion, rest), ground(await cast(stones, look, null, rest)));
  await rest();
  /* Жар из пасти и искры над плитой */
  g.add(
    flames([[0.1, -0.22, 0.3, 0.24, 0.26], [-0.1, -0.22, 0.3, 0.24, 0.26], [0.07, -0.29, 0.5, 0.2, 0.22], [-0.07, -0.29, 0.5, 0.2, 0.22]].map(([x, y, z, w, h]) => [...place([x, y, z], HEAD), w, h]), '#c22c04'),
    sparks(70, i => (i % 3 ? [(Math.random() - 0.5) * 4.4, 0, (Math.random() - 0.5) * 3.6] : [-0.27, 3.95, 2.2]), { rise: [0, 1.9, 0.25] }),
  );
  g.children.forEach(x => (x.position.y = LIFT));
  return g;
}
