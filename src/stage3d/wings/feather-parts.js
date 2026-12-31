/**
 * Ряд перьев и их материалы.
 */
import { lerp } from '../../core/math.js';
import { gradientTexture } from '../kit/canvas-texture.js';
import { featherGeometry } from '../kit/feather.js';
import { color, random } from '../kit/math.js';
import { barb } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { DEGREE } from './arm.js';

/* Ряд перьев: t0..t1 вдоль руки, угол a0..a1 от вертикали вниз и наружу, длина l0..l1, z - слой, w - ширина */
export const featherRow = (g, arm, n, t0, t1, a0, a1, l0, l1, z, w, mat, col) => {
  const m = new T.InstancedMesh(featherGeometry(w), mat, n),
    o = new T.Object3D(),
    c = new T.Color();
  o.rotation.order = 'ZYX';
  for (let i = 0; i < n; i++) {
    const u = n > 1 ? i / (n - 1) : 0,
      v = arm.getPointAt(lerp(t0, t1, u)),
      a = lerp(a0, a1, u ** 0.9) + random(1.6, -1.6);
    o.position.set(v.x, v.y, z + i * 0.004);
    o.rotation.set(-0.06, random(0.1, -0.1), (a - 90) * DEGREE);
    o.scale.set(random(1.08, 0.94), lerp(l0, l1, Math.sin(u * Math.PI * 0.5)) * random(1.04, 0.96), 1);
    o.updateMatrix();
    /* Ближние перья первыми: закрытые ими точки видеокарта не считает */
    m.setMatrixAt(n - 1 - i, o.matrix);
    m.setColorAt(n - 1 - i, col(u, c));
  }
  m.renderOrder = 10 - z * 20;
  m.frustumCulled = false;
  g.add(m);
  return m;
};

/* Три вида перьев. c - цвета у руки и на конце, r и m - шероховатость и металл */
export const FEATHERS = {
  0: { c: ['#1c2234', '#0d101a'], r: 0.3, m: 0.45 },
  2: { c: ['#d9c9a4', '#c79a4a'], r: 0.5, m: 0.1 },
  4: { c: ['#e0560f', '#b81e04'], r: 0.5, m: 0.05 },
};

/* Свечение вдоль пера */
export const featherGlow = k =>
  k === 2
    ? gradientTexture([
        [0, '#7a5a20'],
        [0.5, '#5a4014'],
        [1, '#ffdf90'],
      ])
    : k === 4
      ? gradientTexture([
          [0, '#2a0300'],
          [0.4, '#8a1500'],
          [0.75, '#ff4a04'],
          [1, '#ffb030'],
        ])
      : gradientTexture([
          [0, '#000'],
          [0.75, '#02030a'],
          [1, '#26368a'],
        ]);

/* Материал перьев. s - доля яркости в этом ряду */
export const featherMaterial = (k, E) => {
  const S = FEATHERS[k],
    em = featherGlow(k);
  return (s = 1) =>
    new T.MeshPhysicalMaterial({
      map: barb,
      color: '#fff',
      metalness: S.m,
      roughness: S.r,
      side: T.DoubleSide,
      emissive: '#fff',
      emissiveMap: em,
      emissiveIntensity: (k === 4 ? 0.62 : k === 2 ? 0.3 : 0.8) * (0.55 + E * 0.6) * s,
      iridescence: k === 0 ? 0.3 : 0,
      iridescenceIOR: 1.6,
      envMapIntensity: k ? 1 : 1.7,
      bumpMap: barb,
      bumpScale: 0.004,
    });
};

export const featherColor =
  S =>
  (s = 1) =>
  (u, c) =>
    c
      .set(S.c[0])
      .lerp(color(S.c[1]), u)
      .multiplyScalar(s * random(1.08, 0.9));
