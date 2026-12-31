/**
 * Волк: серый, стоит, чуть опустив голову. Ошейник с камнем, с высоких ступеней наплечники и шипы на холке.
 */
import { addMesh } from '../kit/shapes.js';
import { coatMaterial } from './pet-coat.js';
import { shear } from './pet-fur.js';
import { harness } from './pet-harness.js';
import { assemble } from './pet-mesh.js';
import { HEAD, wolfCoat } from './pet-wolf-coat.js';

const TAIL = [0, 0.79, -0.5];

/* Где лежит сбруя */
const SPEC = {
  neck: { c: [0, 0.83, 0.47], ax: [0, 0.42, 0.9], w: 0.055 },
  girth: { c: [0, 0.72, 0.1], ax: [0, 0, 1], w: 0.05 },
  chest: { from: [0, 0.575, 1.1], dir: [0, 0, -1], far: 0.72, w: 0.086, up: 0.05, down: 0.11 },
  side: { y: 0.74, z: 0.27, w: 0.115, up: 0.11, down: 0.19 },
  ridge: { n: 6, w: 0.048, at: i => [[0, 1.4, 0.2 - i * 0.105], [0, -1, 0]] },
};

export function* wolf(g, k) {
  const { body, hair, head, tail, eyes, fBody } = yield* wolfCoat(),
    m = coatMaterial(8);
  yield;
  const gear = harness(k, fBody, SPEC);
  yield;
  const trunk = addMesh(assemble([body, shear(hair, gear.bare), gear.parts]), m, g),
    skull = addMesh(assemble([head, eyes(k)]), m, g, HEAD),
    brush = addMesh(assemble([tail]), m, g, TAIL);
  g.userData.tick = [
    t => {
      trunk.scale.x = 1 + Math.sin(t * 1.9) * 0.008;
      skull.rotation.set(Math.sin(t * 0.9) * 0.03, Math.sin(t * 0.43) * 0.1, 0);
      brush.rotation.set(Math.sin(t * 1.1) * 0.03, 0, Math.sin(t * 1.6) * 0.1);
    },
  ];
}
