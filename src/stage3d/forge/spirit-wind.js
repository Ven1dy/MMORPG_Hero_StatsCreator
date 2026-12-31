/**
 * Дух ветра: вихрь из лент вокруг ядра с глазами.
 */
import { T, TAU, addMesh, vec3 } from './parts.js';
import { paint, sweep, turned } from './relic-parts.js';
import { essence, moving, ramp, spirit, spiritEyes, spiritMaterial } from './spirit-parts.js';

const air = ramp(['#1f7f66', '#4fcf9c', '#8df0c0', '#efffF8']);

/* Лента: path(t), наибольшая ширина, толщина, куда смотрит ширина */
function ribbon(to, m, path, w, side, n, shift = 0) {
  const g = sweep(path, t => [w * Math.sin(Math.PI * Math.min(1, t * 1.02 + 0.01)) ** 0.7 + 0.004, 0.022], side, n, 5);
  return addMesh(paint(g, (x, y, z, i) => air(shift + (Math.floor(i / 6) / n) * 0.75 + 0.18 * Math.cos(((i % 6) / 5) * TAU))), m, to);
}

export function spiritWind(g, k) {
  const e = essence(k, '#8df0c0'),
    m = spiritMaterial(e, { glow: 0.4, rim: 0.7, rough: 0.35, sway: 0.03, up: -1 }),
    turn = [];
  spirit(g, k, e, to => {
    // ядро: капля, по которой идут закрученные борозды
    const swirl = (a, y) => Math.sin(a * 4 + y * 11);
    addMesh(paint(turned([[0, -0.16], [0.2, -0.1], [0.36, 0.08], [0.4, 0.28], [0.35, 0.48], [0.2, 0.66], [0.06, 0.78], [0, 0.8]], (a, y) => 0.032 * swirl(a, y), 32, 18), (x, y, z) => air(0.2 + 0.42 * y + 0.26 * swirl(Math.atan2(x, z), y) )), m, to);
    // воронка под ядром: ленты с просветами, книзу сходятся
    const funnel = moving(o => {
    for (let i = 0; i < 3; i++) {
      const a0 = (i / 3) * TAU,
        path = t => {
          const a = a0 + t * TAU * 1.05,
            r = 0.02 + 0.7 * t ** 1.15;
          return vec3(Math.sin(a) * r, -1.1 + 1.05 * t + 0.1 * Math.sin(a), Math.cos(a) * r);
        };
      ribbon(o, m, path, 0.095, t => vec3(Math.sin(a0 + t * 6.6) * 0.3, 1, Math.cos(a0 + t * 6.6) * 0.3), 30, 0.05 + i * 0.1);
    }
    });
    turn.push(t => (funnel.rotation.y = t * 1.6));
    to.add(funnel);
    // завитки по бокам и на макушке, широкой стороной к зрителю
    for (const s of [1, -1]) {
      const at = t => -2.2 + t * TAU * 1.2,
        path = t => {
          const d = 0.33 * (1 - 0.74 * t);
          return vec3(s * (0.68 - Math.cos(at(t)) * d + t * 0.05), 0.24 + Math.sin(at(t)) * d, 0.02 + 0.1 * t);
        };
      ribbon(to, m, path, 0.075, t => vec3(-s * Math.cos(at(t)), Math.sin(at(t)), 0.25), 22, 0.2);
    }
    const crest = new T.CatmullRomCurve3([[-0.18, 0.52, 0], [0, 0.86, 0], [0.3, 0.96, 0], [0.42, 0.78, 0.02], [0.28, 0.68, 0.04], [0.2, 0.8, 0.05]].map(p => vec3(...p)));
    ribbon(to, m, t => crest.getPoint(t), 0.085, t => {
      const d = crest.getTangent(t);
      return vec3(-d.y, d.x, 0.2);
    }, 20, 0.25);
    spiritEyes(to, m, e, { x: 0.155, y: 0.25, z: 0.365, w: 0.14, h: 0.08, slant: 0.5, turn: 0.42, white: 0.25, k: 1.4, night: '#04352a' });
  }, { y: -0.42, moves: turn });
}
