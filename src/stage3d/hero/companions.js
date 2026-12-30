/**
 * Питомец, скакун, дух.
 */
import { SQUARE_PLANE } from './planes.js';
import { reliefMaterial } from './relief.js';
import { addGlow } from '../kit/glow.js';
import { glowing } from '../kit/materials.js';
import { color, random, vec3 } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Питомец или скакун призраком рядом с героем */
export function buildCompanion(stage, t, kind) {
  const g = new T.Group(),
    pet = kind === 'pet',
    h = pet ? 1.15 : 2.7,
    c = color(stage.look.color).lerp(color('#fff'), 0.12);
  const m = reliefMaterial(stage.uniforms, t, {
    c,
    ghost: pet ? 0.9 : 0.26,
    h: pet ? 0.32 : 0.16,
    rim: pet ? 1.1 : 0.8,
    metal: 0.1,
    rough: 0.4,
  });
  const x = addMesh(SQUARE_PLANE, m, g);
  x.scale.set(h, h, 1);
  g.position.set(...(pet ? [1.55, h / 2 + 0.02, 1.05] : [-1.95, h / 2 + 0.12, -1.25]));
  g.rotation.y = pet ? -0.2 : 0.28;
  addGlow(c, pet ? [1.5, 0.5] : [3.2, 1], pet ? 0.55 : 0.3, [0, -h / 2 + 0.05, 0.05], g);
  addGlow(c, pet ? 1.8 : 4, pet ? 0.16 : 0.1, [0, 0, -0.1], g);
  addMotes(stage.uniforms, g, {
    n: pet ? 26 : 44,
    c: stage.look.color,
    size: 0.05,
    at: () => [random(h * 0.45, -h * 0.45), random(h * 0.3, -h * 0.5), random(0.2, -0.1)],
    rise: [0, 0.7, 0],
    speed: 0.25,
    op: 0.8,
  });
  const y = g.position.y,
    s = random(9);
  g.userData.tick = [
    t => {
      g.position.y = y + Math.sin(t * 1.2 + s) * 0.03;
    },
  ];
  return g;
}

/* Дух-огонек кружит у плеча */
export function buildSpirit(stage, c) {
  const g = new T.Group(),
    p = vec3(1.18, 4.0, 0.25);
  g.position.copy(p);
  addMesh(new T.IcosahedronGeometry(0.085, 3), glowing(c, 1.7), g);
  addGlow(c, 1.0, 0.5, [0, 0, 0], g);
  addGlow('#fff', 0.3, 0.5, [0, 0, 0.05], g);
  addMotes(stage.uniforms, g, { n: 46, c, size: 0.06, at: () => [0, 0, 0], orb: 0.42, op: 0.9 });
  addMotes(stage.uniforms, g, {
    n: 34,
    c,
    size: 0.075,
    at: () => [random(0.05, -0.05), -0.05, 0],
    rise: [0.25, -1.0, -0.1],
    speed: 0.5,
    op: 0.8,
  });
  g.userData.tick = [
    t => {
      g.position.set(
        p.x + Math.sin(t * 0.7) * 0.16,
        p.y + Math.sin(t * 1.3) * 0.1,
        p.z + Math.cos(t * 0.7) * 0.2,
      );
    },
  ];
  return g;
}
