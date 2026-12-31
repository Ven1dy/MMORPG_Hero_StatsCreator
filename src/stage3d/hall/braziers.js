/**
 * Жаровни.
 */
import { trimMaterial } from './materials.js';
import { flameMaterial } from '../kit/flame.js';
import { addGlow } from '../kit/glow.js';
import { metal } from '../kit/materials.js';
import { TAU, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh, lathe } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Неровное дрожание огня от -1 до 1: быстрые колебания то сильнее, то слабее */
const flicker = (t, s) =>
  (Math.sin(t * 11 + s) * 0.5 + Math.sin(t * 17.3 + s * 2) * 0.35) * (0.6 + 0.4 * Math.sin(t * 1.9 + s)) +
  Math.sin(t * 3.1 + s * 5) * 0.25;

/* Жаровни с огнем, искрами и дрожащим светом */
export function addBraziers(stage) {
  for (const s of [1, -1]) {
    const g = new T.Group();
    g.position.set(s * 3.75, -0.5, -1.9);
    stage.hall.add(g);
    addMesh(
      lathe([
        [0, 0],
        [0.42, 0],
        [0.4, 0.08],
        [0.16, 0.18],
        [0.09, 0.4],
        [0.12, 0.62],
        [0.08, 0.8],
        [0.09, 1.15],
        [0.16, 1.22],
        [0.46, 1.42],
        [0.55, 1.6],
        [0.5, 1.62],
        [0.4, 1.46],
        [0, 1.36],
      ]),
      metal('#8a6230', 1, 0.38),
      g,
    );
    for (let i = 0; i < 6; i++) {
      const a = (i * TAU) / 6;
      const k = addMesh(new T.ConeGeometry(0.035, 0.22, 5), trimMaterial, g, [
        Math.cos(a) * 0.54,
        1.68,
        Math.sin(a) * 0.54,
      ]);
    }
    const f = addMesh(new T.PlaneGeometry(1, 1), flameMaterial(stage.uniforms, '#ff7a1c'), g, [0, 2.1, 0]);
    f.scale.set(1.35, 1.5, 1);
    addGlow('#ff8a30', 3.2, 0.18, [0, 2, 0], g);
    const l = new T.PointLight('#ff8a3c', 1.4, 9, 1.6);
    l.position.set(0, 2.2, 0.4);
    /* свет, его средняя яркость и место в зале: по ним освещается пол */
    (stage.fires ??= []).push({ light: l, base: 0.95, at: g.position.clone().add(l.position) });
    l.layers.enableAll();
    g.add(l);
    addMotes(stage.uniforms, g, {
      n: 26,
      c: '#ffa040',
      size: 0.045,
      at: () => [random(0.3, -0.3), 1.6, random(0.3, -0.3)],
      rise: [s * -0.2, 2.2, 0.2],
      speed: 0.28,
    });
    stage.ticks.add(t => (l.intensity = 0.95 + 0.38 * flicker(t, s)));
  }
}
