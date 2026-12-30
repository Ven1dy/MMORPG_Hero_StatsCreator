/**
 * Посох «Сердце зимы». g - куда строить, c - цвет.
 */
import { addGlow } from '../../kit/glow.js';
import { crystal, glowing, metal, steelMetal } from '../../kit/materials.js';
import { TAU, random } from '../../kit/math.js';
import { addMesh } from '../../kit/shapes.js';
import { shardGeometry } from '../../kit/shard.js';
import { T } from '../../kit/three.js';
import { addShaft, onTick } from './shaft.js';

export const heartOfWinter = (g, c) => {
  const G = steelMetal('#b9d3e0'),
    m = crystal(c, 0.45);
  addShaft(g, metal('#36505f', 0.6, 0.4), G);
  for (let i = 0; i < 11; i++) {
    const a = i * 2.4,
      k = i ? random(0.75, 0.25) : 0,
      s = addMesh(shardGeometry(i ? 0.055 : 0.1, i ? random(0.75, 0.4) : 1.05), m, g, [
        Math.cos(a) * 0.05,
        1.38,
        Math.sin(a) * 0.05,
      ]);
    s.rotation.set(Math.sin(a) * k, 0, -Math.cos(a) * k);
  }
  addMesh(shardGeometry(0.04, 0.8), glowing(c, 2), g, [0, 1.45, 0]);
  const r = [];
  for (let i = 0; i < 5; i++) {
    const s = addMesh(new T.OctahedronGeometry(0.055), m, g);
    s.scale.y = 1.8;
    r.push(s);
  }
  onTick(g, t =>
    r.forEach((s, i) => {
      const a = t * 0.8 + (i * TAU) / 5;
      s.position.set(Math.cos(a) * 0.42, 1.75 + Math.sin(t * 1.4 + i) * 0.12, Math.sin(a) * 0.42);
      s.rotation.y = t + i;
    }),
  );
  addGlow(c, 1.2, 0.5, [0, 1.8, 0], g);
};
