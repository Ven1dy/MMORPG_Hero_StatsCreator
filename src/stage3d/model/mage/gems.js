/**
 * Камни в оправе и кристаллы: ограненные формы.
 */
import { TAU, vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { cord } from './metal.js';

/* Матрица: ось z вдоль нормали n, ось y ближе к up */
export function facing(p, n, up = [0, 1, 0]) {
  const z = vec3(...n).normalize(),
    x = vec3()
      .crossVectors(vec3(...up), z)
      .normalize(),
    y = vec3().crossVectors(z, x);
  return new T.Matrix4().makeBasis(x, y, z).setPosition(...p);
}

const faceted = (rows, n) => {
  const g = new T.LatheGeometry(
    rows.map(r => new T.Vector2(...r)),
    n,
  ).toNonIndexed();
  g.computeVertexNormals();
  /* грани разной яркости: камень не выглядит ровным пятном */
  const c = [];
  for (let i = 0; i < g.attributes.position.count; i++) {
    const k = 0.45 + 1.1 * (((((i / 3) | 0) * 37) % 11) / 10);
    c.push(k, k, k);
  }
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  return g;
};

/* Ограненный камень в оправе. p - место, n - куда смотрит, r - радиус, tall - вытянутость */
export function jewel(F, p, n, r, { tall = 1, up, sides = 8, bezel = true } = {}) {
  const m = facing(p, n, up),
    g = faceted(
      [
        [r, 0],
        [r * 0.94, r * 0.22],
        [r * 0.55, r * 0.5],
        [0.0001, r * 0.56],
      ],
      sides,
    );
  g.rotateX(Math.PI / 2);
  g.scale(1, tall, 1);
  F.add('gem', g.applyMatrix4(m));
  if (!bezel) return;
  const ring = k =>
    Array.from({ length: 14 }, (_, i) => {
      const a = (i / 14) * TAU;
      return vec3(Math.cos(a) * r * k, Math.sin(a) * r * k * tall, 0.002).applyMatrix4(m);
    });
  F.add('trim', cord(ring(1.12), r * 0.2, { closed: true, n: 20, seg: 5 }));
  if (r > 0.033) F.add('trim', cord(ring(1.46), r * 0.09, { closed: true, n: 20, seg: 4 }), 0.8);
}

/* Кристалл с двумя остриями: p - основание, d - направление, r - радиус, h - длина */
export function crystalGeometry(r, h, n = 6) {
  const g = faceted(
    [
      [0.0001, -h * 0.22],
      [r, h * 0.06],
      [r * 0.86, h * 0.58],
      [0.0001, h],
    ],
    n,
  );
  g.scale(1, 1, 0.8);
  return g;
}

export function crystalAt(p, d, r, h, n) {
  return crystalGeometry(r, h, n).applyMatrix4(facing(p, d).multiply(new T.Matrix4().makeRotationX(Math.PI / 2)));
}
