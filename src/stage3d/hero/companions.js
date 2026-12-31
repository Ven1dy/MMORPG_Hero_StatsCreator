/**
 * Питомец, скакун и дух рядом с героем: 3D-модели зверей и духов качества вещи.
 */
import { BEASTS, growBeast } from '../beasts/index.js';
import { SPIRITS } from '../forge/index.js';
import { tier } from '../forge/tiers.js';
import { addGlow } from '../kit/glow.js';
import { random, vec3 } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { T } from '../kit/three.js';
import { castShadows, skipShadow } from '../render/shadow.js';

/* Место и поворот: питомец впереди у ног, скакун за плечом */
const PLACES = {
  pet: { at: [1.5, 0, 0.95], turn: -0.5, glow: [1.5, 0.45] },
  mount: { at: [-1.95, 0, -1.35], turn: 0.62, glow: [3.4, 1] },
};

/* x - { k: имя зверя, q: качество }, role - pet или mount */
export function buildCompanion(stage, x, role) {
  const g = new T.Group();
  BEASTS[x.k](g, tier(x.q));
  return settle(stage, g, x, role);
}

/* То же с паузами rest(): открытая сцена продолжает рисовать кадры */
export async function growCompanion(stage, x, role, rest) {
  const g = new T.Group();
  await growBeast(x.k, g, tier(x.q), rest);
  return settle(stage, g, x, role);
}

/* Поставить готового зверя на место и добавить свечение качества */
function settle(stage, g, x, role) {
  const k = tier(x.q),
    { at, turn, glow } = PLACES[role];
  castShadows(g);
  g.position.set(...at);
  g.rotation.y = turn;
  if (x.q > 1) {
    addGlow(k.c, glow, 0.08 + x.q * 0.02, [0, 0.04, 0], g);
    addMotes(stage.uniforms, g, {
      n: 6 + x.q * 3,
      c: k.c,
      size: 0.045,
      at: () => [random(glow[0] * 0.3, -glow[0] * 0.3), random(glow[0] * 0.5, 0), random(0.4, -0.4)],
      rise: [0, 0.6, 0],
      speed: 0.25,
      op: 0.6,
    });
  }
  return g;
}

/* Дух кружит у плеча. x - { k: номер духа, q: качество } */
export function buildSpirit(stage, x) {
  const g = new T.Group(),
    k = tier(x.q),
    p = vec3(1.18, 3.95, 0.35);
  SPIRITS[x.k](g, k);
  skipShadow(g);
  g.scale.setScalar(0.42);
  g.position.copy(p);
  addMotes(stage.uniforms, g, { n: 20 + x.q * 3, c: k.c, size: 0.06, at: () => [0, 0, 0], orb: 1, op: 0.8 });
  (g.userData.tick ??= []).push(t => {
    g.position.set(p.x + Math.sin(t * 0.7) * 0.14, p.y + Math.sin(t * 1.3) * 0.09, p.z + Math.cos(t * 0.7) * 0.16);
  });
  return g;
}
