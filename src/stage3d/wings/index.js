/**
 * Крылья: пара, цвет ауры, взмахи.
 */
import { addGlow } from '../kit/glow.js';
import { T } from '../kit/three.js';
import { crystalWing } from './crystal.js';
import { dragonWing } from './dragon.js';
import { featherWing } from './feather.js';

export const WING_COLORS = ['#6f8cff', '#ff4a2a', '#ffe2a0', '#7fe0ff', '#ff8a2a'];

export const WING_BUILDERS = [featherWing, dragonWing, featherWing, crystalWing, featherWing];

/* Пара крыльев: одно строится вправо, второе зеркалится. k - вид, q - качество */
export function buildWings(shared, k, q) {
  const g = new T.Group(),
    a = [];
  for (const s of [1, -1]) {
    const h = new T.Group(),
      w = WING_BUILDERS[k](shared, k, q);
    h.scale.x = s;
    h.position.x = s * 0.16;
    h.add(w);
    g.add(h);
    a.push(w);
  }
  g.scale.setScalar(0.8);
  addGlow(WING_COLORS[k], [6.4, 4.6], k ? 0.02 + q * 0.006 : 0.02 + q * 0.004, [0, 0.4, -0.35], g);
  g.userData.tick = [
    t => {
      for (const w of a) {
        const s = Math.sin(t * 1.05);
        w.rotation.y = 0.2 + s * 0.16;
        w.rotation.z = 0.05 + Math.sin(t * 1.05 - 0.6) * 0.05;
      }
    },
  ];
  return g;
}
