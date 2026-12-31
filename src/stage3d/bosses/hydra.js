/**
 * Гидра: пять голов на длинных шеях, стоит в темной воде среди мшистых камней.
 */
import { T } from '../kit/three.js';
import { mix, rgb, step } from '../beasts/pet-mesh.js';
import { cast, ground, move } from './clay.js';
import { sparks } from './fx.js';
import { hydraBody, NECKS, nearNeck } from './hydra-body.js';
import { hydraHead } from './hydra-head.js';
import { boulder, rubble } from './rock.js';
import { sheet } from './webs.js';

const STONE = rgb('#39413d'),
  MOSS = rgb('#33501f'),
  WATER = rgb('#04181b'),
  FOAM = rgb('#2f6f66');

/* Каждая шея качается в своем ритме, вес растет к голове */
const wave = (n, w) => [w * (0.1 + 0.02 * n), w * (n % 2 ? 0.07 : 0.05), w * 0.06, n * 1.9];
function motion(p, n) {
  const k = p[1] > 1.2 && nearNeck(p);
  if (k) return wave(k[0], k[1] ** 2 * (3 - 2 * k[1]));
  const b = Math.exp(-(((p[2] - 0.2) / 0.7) ** 2)) * step(0.5, 1.1, p[1]) * step(1.9, 1.2, Math.abs(p[0])) * 0.02;
  return [n[0] * b, n[1] * b * 0.6, n[2] * b, 0.4];
}

/* Мох лежит на верхних гранях камней */
const mossy = (q, n) => mix(mix(STONE, STONE.map(v => v * 0.35), 0.5 - n[1] * 0.5), MOSS, step(0.35, 0.8, n[1]) * 0.85);

function pool() {
  const at = (u, v) => {
    const a = v * Math.PI * 2,
      r = u * (2.75 + 0.18 * Math.sin(a * 3 + 1) + 0.1 * Math.sin(a * 7)),
      ring = 0.022 * Math.sin(u * 34 + Math.sin(a * 2) * 1.3) * step(0.3, 0.6, u) * step(1, 0.85, u);
    return [Math.cos(a) * r, 0.05 + ring, Math.sin(a) * r];
  };
  const water = sheet(at, 26, 48, (u, v) => mix(WATER, FOAM, step(0.5, 1, Math.sin(u * 34 + Math.sin(v * 12.57) * 1.3)) * 0.12 + step(0.86, 1, u) * 0.3), false, [0.1, 0.1, 0, 2]);
  water.sway = p => [0, 0.018, 0, Math.hypot(p[0], p[2]) * -5];
  const stones = [
    boulder([1.9, 0.12, -1.5], [0.6, 0.45, 0.5], 21, mossy),
    boulder([2.55, 0.1, 0.1], [0.5, 0.3, 0.55], 22, mossy),
    boulder([-1.6, 0.05, 1.95], [0.5, 0.26, 0.4], 23, mossy),
    rubble(30, 2.6, 3.0, 24, mossy),
    rubble(16, 2.75, 3.3, 60, mossy),
  ].flat(Infinity);
  return [water, stones];
}

export async function hydra(rest) {
  const head = await hydraHead(rest),
    body = await hydraBody(rest),
    heads = [];
  for (const [n, { p, turn, size }] of NECKS.entries()) {
    await rest();
    heads.push(move(head, [p[4][0] + Math.sin(turn[1]) * 0.1, p[4][1] + 0.04, p[4][2] + 0.12], turn, size).map(q => ({ ...q, sway: () => wave(n, 1) })));
  }
  await rest();
  const g = new T.Group();
  const look = { repeat: 1.6, depth: 0.016, rim: '#0d4a40', ember: '#7dff3a', heat: 2 };
  g.add(
    await cast([body, heads], look, motion, rest),
    ground(await cast(pool(), look, null, rest)),
    sparks(60, () => [(Math.random() - 0.5) * 5, 0.1, (Math.random() - 0.5) * 5], { c: '#9dff5a', rise: [0, 1.5, 0], size: 0.045, speed: 0.16 }),
  );
  return g;
}
