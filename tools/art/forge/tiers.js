/**
 * Из чего сделана вещь каждого качества: сталь, отделка, дерево, камень.
 */
import { canvasTexture } from '../../../src/stage3d/kit/canvas-texture.js';
import { glowing, metal } from '../../../src/stage3d/kit/materials.js';
import { TAU, color, random } from '../../../src/stage3d/kit/math.js';
import { grit } from '../../../src/stage3d/kit/textures.js';
import { T } from '../../../src/stage3d/kit/three.js';

/* [сталь, отделка, рукоять, камень, шероховатость стали, свечение, ступень украшений] */
export const TIERS = [
  ['#7a5a44', '#4d3626', '#3b2a1d', '#5b4a3c', 0.72, 0, 0],
  ['#a7a9ab', '#857a6c', '#5a3a22', '#c9c4b4', 0.42, 0, 0],
  ['#b4c2b6', '#a88b4e', '#36502f', '#4fe04a', 0.32, 0.7, 1],
  ['#b6c8e0', '#c9d3dd', '#24406b', '#3f94ff', 0.26, 1.0, 1],
  ['#d6cfba', '#e2a63c', '#5c2a18', '#ffd21f', 0.24, 1.1, 2],
  ['#8f80c8', '#d9a94c', '#3a1f5c', '#b04dff', 0.22, 1.5, 2],
  ['#8a6a58', '#f0b348', '#5a1f0c', '#ff7a12', 0.24, 1.9, 3],
  ['#54363c', '#d98a4a', '#5e0d14', '#ff2436', 0.22, 2.1, 3],
  ['#4f8286', '#a9e6d8', '#0d3b3c', '#1ff0d0', 0.2, 2.1, 3],
  ['#fff4dc', '#ffc14a', '#c9a562', '#ffe48a', 0.2, 2.0, 4],
  ['#f3d2ee', '#ffe3f6', '#7a3c78', '#ff7ae0', 0.14, 2.3, 4],
];

/* Патина: пятна и царапины, чтобы металл выглядел рисованным, а не литым из пластика */
const worn = canvasTexture(
  512,
  512,
  g => {
    g.fillStyle = '#fff';
    g.fillRect(0, 0, 512, 512);
    for (let i = 0; i < 130; i++) {
      const r = random(120, 30),
        x = random(512),
        y = random(512),
        f = g.createRadialGradient(x, y, 0, x, y, r);
      f.addColorStop(0, `rgba(${i % 3 ? '26,20,16' : '60,44,30'},${random(0.2, 0.05)})`);
      f.addColorStop(1, 'rgba(20,16,14,0)');
      g.fillStyle = f;
      g.fillRect(x - r, y - r, r * 2, r * 2);
    }
    for (let i = 0; i < 260; i++) {
      const x = random(512),
        y = random(512),
        a = random(TAU),
        l = random(50, 6);
      g.strokeStyle = i % 2 ? `rgba(0,0,0,${random(0.45, 0.1)})` : `rgba(255,255,255,${random(0.9, 0.2)})`;
      g.lineWidth = random(1.6, 0.5);
      g.beginPath();
      g.moveTo(x, y);
      g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
      g.stroke();
    }
  },
  true,
);
worn.wrapS = worn.wrapT = T.RepeatWrapping;

export function tier(q) {
  const [s, t, w, c, rough, glow, g] = TIERS[q];
  const steel = (k = 1) => metal(color(s).multiplyScalar(k), q ? 0.86 : 0.55, rough, { map: worn, bumpMap: worn, bumpScale: q ? 0.008 : 0.03, envMapIntensity: 1.1 });
  return {
    q,
    g,
    c,
    glow,
    steel: steel(),
    dark: steel(0.45),
    edge: metal(color(s).lerp(color('#ffffff'), q ? 0.45 : 0.1), 1, rough * 0.7, { envMapIntensity: 1.4 }),
    trim: metal(t, q ? 0.92 : 0.5, q ? 0.3 : 0.7, { map: worn, bumpMap: worn, bumpScale: 0.006, envMapIntensity: 1.1 }),
    wood: metal(q === 9 ? '#e8d8b4' : q === 10 ? '#8d5c8c' : q === 8 ? '#2f4a48' : q === 7 ? '#2c1a18' : '#6b4427', 0.05, 0.62, { bumpMap: grit, bumpScale: 0.02 }),
    wrap: metal(w, 0.1, 0.6, { bumpMap: grit, bumpScale: 0.015 }),
    cloth: metal(color(c).multiplyScalar(q < 2 ? 0.3 : 0.075), 0.35, 0.42, { bumpMap: grit, bumpScale: 0.012 }),
    gem: new T.MeshPhysicalMaterial({
      color: color(c).multiplyScalar(0.62),
      metalness: 0.62,
      roughness: 0.14,
      clearcoat: 0.7,
      clearcoatRoughness: 0.1,
      emissive: c,
      emissiveIntensity: q < 2 ? 0 : 0.08 + glow * 0.05,
      flatShading: true,
      envMapIntensity: 1.5,
      side: T.DoubleSide,
    }),
    lit: q < 2 ? metal(t, 0.8, 0.5) : glowing(c, 0.75 + glow * 0.22),
  };
}
