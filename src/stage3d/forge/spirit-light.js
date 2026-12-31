/**
 * Дух света: маленькое солнце-страж. Шлем с прорезью, два венца лучей и нимб.
 */
import { blend, blob, chain } from '../model/sculpt-forms.js';
import { sculpt } from '../model/sculpt.js';
import { T, TAU, addMesh, vec3 } from './parts.js';
import { ease, halves, mix, paint, sweep } from './relic-parts.js';
import { dyed, essence, moving, ramp, spirit, spiritEyes, spiritMaterial } from './spirit-parts.js';

const two = f => [f(1), f(-1)].flat();
const sun = ramp(['#a85a10', '#ffb23a', '#ffe08a', '#fffbe6']);

/* Шлем: шар с гребнем и носовой стрелкой, козырек над глазами, нащечники сходятся к подбородку */
const HELM = blend([
  blob([0, 0, 0], [0.47, 0.47, 0.42], 0.06),
  chain([[0, 0.42, -0.22, 0.09], [0, 0.47, 0.08, 0.1], [0, 0.28, 0.35, 0.08], [0, -0.06, 0.44, 0.05]], 0.06),
  two(s => chain([[s * 0.04, 0.12, 0.42, 0.065], [s * 0.24, 0.18, 0.37, 0.07], [s * 0.44, 0.27, 0.16, 0.05]], 0.05)),
  two(s => chain([[s * 0.42, 0.0, 0.17, 0.085], [s * 0.3, -0.25, 0.28, 0.08], [s * 0.05, -0.42, 0.26, 0.085]], 0.06)),
  chain([[0, -0.42, 0.24, 0.1], [0, -0.6, 0.2, 0.03]], 0.05),
]);

export function spiritLight(g, k) {
  const e = essence(k, '#ffe08a'),
    m = spiritMaterial(e, { glow: 0.42, rim: 0.7, edge: '#ffc850', rough: 0.3 }),
    turn = [];
  spirit(g, k, e, to => {
    for (const x of halves((box, h) => paint(sculpt(HELM, box, h), (x, y, z) => sun(0.1 + 0.46 * ease(0.01, 0.1, Math.hypot(x / 0.47, y / 0.47, z / 0.42) - 1) + 0.12 * y)), [-0.56, -0.7, -0.5, 0.56, 0.64, 0.58], 0.04, 0.049, 0.1)) addMesh(x, m, to);
    const rays = moving(o => {
    // лучи от острия к шлему: спереди длинные граненые, за ними короткие со сдвигом
    for (let i = 0; i < 20; i++) {
      const front = i < 10,
        a = ((i + (front ? 0 : 0.5)) / 10) * TAU,
        r1 = front ? (i % 2 ? 0.86 : 1.06) : 0.76,
        w = front ? 0.13 : 0.1,
        z = front ? -0.06 : -0.16,
        ray = sweep(t => vec3(Math.sin(a) * mix(r1, 0.36, t), Math.cos(a) * mix(r1, 0.36, t), z), t => [w * t + 0.003, 0.07 * t + 0.002], () => vec3(Math.cos(a), -Math.sin(a), 0), 3, 4).toNonIndexed();
      ray.computeVertexNormals();
      addMesh(paint(ray, (x, y) => sun((front ? 0.72 : 0.4) - (Math.hypot(x, y) - 0.36) * 0.75)), m, o);
    }
    });
    turn.push(t => (rays.rotation.z = t * 0.25));
    to.add(rays);
    // нимб
    const halo = addMesh(paint(new T.TorusGeometry(0.36, 0.036, 5, 32), () => sun(0.72)), m, to, [0, 0.86, 0]);
    halo.rotation.x = 1.25;
    spiritEyes(to, m, e, { x: 0.185, y: 0.03, z: 0.4, w: 0.135, h: 0.068, slant: 0.26, turn: 0.42, white: 0.1, tone: '#ffb020', k: 2.1, night: '#160600' });
    // дыхательные щели забрала
    for (const x of [0.07, -0.07, 0.15, -0.15]) addMesh(dyed(new T.CapsuleGeometry(0.02, 0.1 - Math.abs(x) * 0.3, 2, 6), '#120500'), m, to, [x, -0.2 + Math.abs(x) * 0.25, 0.425 - Math.abs(x) * 0.34]).rotation.set(0.35, 0, x * 1.6);
  }, { y: -0.3, moves: turn });
}
