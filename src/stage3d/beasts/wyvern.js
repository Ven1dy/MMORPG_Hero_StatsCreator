/**
 * Дракончик: сидит на задних лапах, крылья полураскрыты, хвост обернут вокруг. Ошейник, нагрудник, латы на крыльях.
 */
import { addMesh } from '../kit/shapes.js';
import { coatMaterial } from './pet-coat.js';
import { shear } from './pet-fur.js';
import { harness } from './pet-harness.js';
import { assemble } from './pet-mesh.js';
import { HEAD, wyvernCoat } from './pet-wyvern-coat.js';
import { wyvernWing } from './pet-wyvern-wing.js';

const SHOULDER = [0.12, 0.68, -0.08];

/* Где лежит снаряжение */
const SPEC = {
  neck: { c: [0, 0.84, 0.035], ax: [0, 0.99, 0.12], w: 0.042, reach: 0.3 },
  chest: { from: [0, 0.6, 0.8], dir: [0, 0, -1], far: 0.72, w: 0.082, up: 0.06, down: 0.14 },
  size: 0.7,
};

export function* wyvern(g, k) {
  const { body, hair, head, eyes, fBody } = yield* wyvernCoat(),
    m = coatMaterial(3.2);
  yield;
  const gear = harness(k, fBody, SPEC);
  yield;
  const trunk = addMesh(assemble([body, shear(hair, gear.bare), gear.parts]), m, g),
    skull = addMesh(assemble([head, eyes(k)]), m, g, HEAD);
  yield;
  const wings = [1, -1].map(s => {
    const at = [s * SHOULDER[0], SHOULDER[1], SHOULDER[2]],
      w = addMesh(assemble([wyvernWing(s, k)]), m, g, at);
    w.geometry.translate(...at.map(v => -v));
    return w;
  });
  g.userData.tick = [
    t => {
      trunk.scale.x = 1 + Math.sin(t * 1.8) * 0.009;
      skull.rotation.set(Math.sin(t * 0.9) * 0.05, Math.sin(t * 0.5) * 0.16, Math.sin(t * 0.33) * 0.05);
      wings.forEach((w, i) => w.rotation.set(0, (i ? 1 : -1) * Math.sin(t * 1.2) * 0.06, (i ? -1 : 1) * Math.sin(t * 1.2 + 0.6) * 0.04));
    },
  ];
}
