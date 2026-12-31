/**
 * Граненый камень в оправе для реликвий, оберегов и колец духов.
 */
import { T, TAU, addMesh } from './parts.js';
import { shaded } from './relic-parts.js';

/* Граненый камень: площадка, два пояса треугольных граней. Грани разной яркости, как у настоящей огранки */
function brilliant(n) {
  const row = (r, z, d) => Array.from({ length: n }, (_, i) => [Math.cos(((i + d) / n) * TAU) * r, Math.sin(((i + d) / n) * TAU) * r, z]),
    a = row(0.5, 0.46, 0.5),
    b = row(0.8, 0.3, 0),
    c = row(1, 0, 0.5),
    p = [],
    tint = [],
    face = (x, y, z, v) => (p.push(...x, ...y, ...z), tint.push(...new Array(9).fill(v)));
  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n,
      v = Math.sin(i * 2.4 + 1) * 0.28;
    face([0, 0, 0.48], a[i], a[j], 1.05 + v * 0.2);
    face(a[i], b[j], a[j], 0.95 + v);
    face(b[i], b[j], a[i], 1.2 - v);
    face(b[i], c[i], b[j], 0.7 + v);
    face(c[i], c[j], b[j], 0.55 - v * 0.7);
  }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(tint, 3));
  g.computeVertexNormals();
  return g;
}

/* Камень в оправе-чаше. p - место, turn - поворот вокруг оси y, lean - наклон */
export function jewel(to, k, r, p, turn = 0, { sides = 8, sy = 1, m = k.gem, lean = 0, round = r > 0.08 ? 20 : 12 } = {}) {
  const o = new T.Group();
  o.position.set(...p);
  o.rotation.set(lean, turn, 0, 'YXZ');
  addMesh(new T.LatheGeometry([[0.9, 0.2], [1.1, 0.34], [1.36, 0.14], [1.44, -0.4]].map(a => new T.Vector2(a[0] * r, a[1] * r)).reverse(), round).rotateX(Math.PI / 2), k.trim, o).scale.y = sy;
  addMesh(brilliant(sides), m === k.gem ? shaded(k, m) : m, o, [0, 0, r * 0.1]).scale.set(r, r * sy, r);
  to.add(o);
  return o;
}
