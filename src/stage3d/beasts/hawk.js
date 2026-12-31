/**
 * Ястреб: сидит на камне, приоткрыв крылья. Ошейник с камнем, с высоких ступеней нагрудник, венец и щитки крыльев.
 */
import { addMesh } from '../kit/shapes.js';
import { coatMaterial } from './pet-coat.js';
import { shear } from './pet-fur.js';
import { harness } from './pet-harness.js';
import { HEAD, hawkCoat } from './pet-hawk-coat.js';
import { hawkWing } from './pet-hawk-wing.js';
import { around, band, gearPaints, jewel, part, spike } from './pet-gear.js';
import { assemble } from './pet-mesh.js';

/* Где лежит снаряжение */
const SPEC = {
  neck: { c: [0, 0.855, 0.06], ax: [0, 0.97, 0.22], w: 0.032, reach: 0.3 },
  chest: { from: [0, 0.75, 0.7], dir: [0, 0, -1], far: 0.62, w: 0.062, up: 0.05, down: 0.12 },
  size: 0.62,
};

/* Венец на голове: обруч с камнем, выше - шипы назад */
function circlet(k, f) {
  if (k.g < 2) return [];
  const P = gearPaints(k),
    ring = around(f, [0, 0.04, 0.0], [0, 0.94, -0.34], 0.3),
    stone = ring(Math.PI / 2, 0, 0.022);
  return [
    part(band(ring, 0.022, 0.012, 0.006, 18), P.trim),
    jewel(P, stone.p, stone.out, 0.018, 6, 1.4),
    k.g > 2 && [-2, -1, 0, 1, 2].map(i => {
      const q = ring(-Math.PI / 2 + i * 0.5, 0, 0.012);
      return spike(k.g > 3 ? P.gem : P.trim, q.p, [q.out[0], 0.75, q.out[2] * 0.7], 0.085 - Math.abs(i) * 0.014, 0.011);
    }),
  ];
}

export function* hawk(g, k) {
  const { body, hair, head, eyes, fBody, fHead } = yield* hawkCoat(),
    m = coatMaterial(11);
  yield;
  const gear = harness(k, fBody, SPEC);
  yield;
  const trunk = addMesh(assemble([body, shear(hair, gear.bare), gear.parts]), m, g),
    skull = addMesh(assemble([head, eyes(k), circlet(k, fHead)]), m, g, HEAD);
  yield;
  /* Крыло качается вокруг плеча */
  const wings = [1, -1].map(s => {
    const w = addMesh(assemble([hawkWing(s, k)]), m, g, [s * 0.09, 0.83, 0]);
    w.geometry.translate(-s * 0.09, -0.83, 0);
    return w;
  });
  g.userData.tick = [
    t => {
      skull.rotation.set(Math.sin(t * 0.8) * 0.05, Math.sin(t * 0.6) * 0.28, 0);
      wings.forEach((w, i) => (w.rotation.z = (i ? -1 : 1) * Math.sin(t * 1.5) * 0.035));
      trunk.scale.x = 1 + Math.sin(t * 2.4) * 0.006;
    },
  ];
}
