/**
 * Лис: сидит, обернув лапы хвостом. Ошейник с камнем, с высоких ступеней наплечники и гребень.
 */
import { addMesh } from '../kit/shapes.js';
import { coatMaterial } from './pet-coat.js';
import { HEAD, TAIL, foxCoat } from './pet-fox-coat.js';
import { shear } from './pet-fur.js';
import { harness } from './pet-harness.js';
import { assemble } from './pet-mesh.js';

/* Где лежит сбруя: лис сидит, поэтому гребень идет по спине сверху вниз */
const SPEC = {
  neck: { c: [0, 0.555, 0.09], ax: [0, 0.92, 0.38], w: 0.042, reach: 0.4 },
  chest: { from: [0, 0.43, 0.8], dir: [0, 0, -1], far: 0.75, w: 0.062, up: 0.05, down: 0.11 },
  side: { y: 0.42, z: 0.05, w: 0.075, up: 0.08, down: 0.13 },
  ridge: { n: 4, w: 0.036, at: i => [[0, 0.62 - i * 0.09, -0.5], [0, -0.35, 0.94]] },
  size: 0.72,
};

export function* fox(g, k) {
  const { body, hair, head, tail, eyes, fBody } = yield* foxCoat(),
    m = coatMaterial(11);
  yield;
  const gear = harness(k, fBody, SPEC);
  yield;
  const trunk = addMesh(assemble([body, shear(hair, gear.bare), gear.parts]), m, g),
    skull = addMesh(assemble([head, eyes(k)]), m, g, HEAD),
    brush = addMesh(assemble([tail]), m, g, TAIL);
  g.userData.tick = [
    t => {
      trunk.scale.x = 1 + Math.sin(t * 2.2) * 0.008;
      skull.rotation.set(Math.sin(t * 0.8) * 0.04, Math.sin(t * 0.5) * 0.13, Math.sin(t * 0.31) * 0.06);
      brush.rotation.y = Math.max(0, Math.sin(t * 1.3)) * 0.05;
    },
  ];
}
