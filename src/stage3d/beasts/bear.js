/**
 * Медведь: бурый, стоит на четырех лапах. Ошейник с камнем, с высоких ступеней латы на плечах и шипы на горбу.
 */
import { addMesh } from '../kit/shapes.js';
import { HEAD, bearCoat } from './pet-bear-coat.js';
import { coatMaterial } from './pet-coat.js';
import { shear } from './pet-fur.js';
import { harness } from './pet-harness.js';
import { assemble } from './pet-mesh.js';

/* Где лежит сбруя */
const SPEC = {
  neck: { c: [0, 0.98, 0.58], ax: [0, 0.2, 0.98], w: 0.085 },
  girth: { c: [0, 0.78, -0.06], ax: [0, 0, 1], w: 0.085 },
  chest: { from: [0, 0.68, 1.5], dir: [0, 0, -1], far: 1.08, w: 0.14, up: 0.09, down: 0.17 },
  side: { y: 0.92, z: 0.26, w: 0.2, up: 0.2, down: 0.32 },
  ridge: { n: 6, w: 0.08, at: i => [[0, 1.7, 0.3 - i * 0.17], [0, -1, 0]] },
  size: 1.6,
};

export function* bear(g, k) {
  const { body, hair, head, eyes, fBody } = yield* bearCoat(),
    m = coatMaterial(5.5);
  yield;
  const gear = harness(k, fBody, SPEC);
  yield;
  const trunk = addMesh(assemble([body, shear(hair, gear.bare), gear.parts]), m, g),
    skull = addMesh(assemble([head, eyes(k)]), m, g, HEAD);
  g.userData.tick = [
    t => {
      trunk.scale.x = 1 + Math.sin(t * 1.4) * 0.01;
      skull.rotation.set(Math.sin(t * 0.7) * 0.035, Math.sin(t * 0.37) * 0.1, Math.sin(t * 0.53) * 0.02);
    },
  ];
}
