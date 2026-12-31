/**
 * Дух льда: парящий кристалл с лицом, гребнем и осколками вокруг.
 */
import { T, TAU, addMesh } from './parts.js';
import { essence, moving, ramp, spirit, spiritEyes, spiritMaterial } from './spirit-parts.js';

const frost = ramp(['#0f4f94', '#2f9fe0', '#8fe4ff', '#e6fbff']);

/* Неровный кристалл с двумя остриями: r - радиус, up и down - длина, n - граней. Грани окрашены по-разному */
function crystal(r, up, down, n = 6, seed = 0, tint = 0.5) {
  const rows = [[0, up], [r * 0.72, up * 0.42], [r, -down * 0.08], [r * 0.6, -down * 0.55], [0, -down]].map(([w, y], i) =>
      Array.from({ length: n }, (_, j) => {
        const a = ((j + (i % 2) * 0.5) / n) * TAU,
          q = 1 + 0.12 * Math.sin(seed + i * 3.1 + j * 2.3);
        return [Math.sin(a) * w * q, y + (w ? 0.06 * r * Math.sin(seed + j * 1.7 + i) : 0), Math.cos(a) * w * q];
      }),
    ),
    p = [],
    c = [];
  const face = (a, b, d, i) => {
    p.push(...a, ...b, ...d);
    const v = frost(tint + 0.42 * Math.sin(seed + i * 2.7) + 0.2 * (a[1] + b[1] + d[1]) / 3);
    c.push(...v, ...v, ...v);
  };
  for (let i = 0; i < 4; i++)
    for (let j = 0; j < n; j++) {
      const a = rows[i],
        b = rows[i + 1],
        h = (j + 1) % n;
      if (i % 2) {
        if (i < 3) face(a[j], b[h], a[h], i * n + j * 2);
        if (i < 3) face(a[j], b[j], b[h], i * n + j * 2 + 1);
        else face(b[j], a[h], a[j], i * n + j * 2 + 1);
      } else {
        if (i) face(a[j], b[j], a[h], i * n + j * 2);
        face(a[i ? h : j], b[j], b[h], i * n + j * 2 + 1);
      }
    }
  const g = new T.BufferGeometry();
  g.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  g.setAttribute('color', new T.Float32BufferAttribute(c, 3));
  g.computeVertexNormals();
  return g;
}

export function spiritIce(g, k) {
  const e = essence(k, '#8fe4ff'),
    m = spiritMaterial(e, { glow: 0.34, rim: 0.8, flat: true, rough: 0.12 }),
    turn = [];
  spirit(g, k, e, to => {
    const put = (x, p, r) => {
      const o = addMesh(x, m, to, p);
      o.rotation.set(...r);
      return o;
    };
    // тело, гребень за головой, нижние сосульки
    put(crystal(0.42, 0.66, 1.0, 6, 1, 0.36), [0, 0.02, 0], [0, 0.52, 0]);
    for (const [x, y, h, z] of [[0, 0.3, 0.8, 0], [0.24, 0.26, 0.66, -0.42], [-0.24, 0.26, 0.66, 0.42], [0.36, 0.1, 0.52, -0.9], [-0.36, 0.1, 0.52, 0.9]]) put(crystal(0.115, h, 0.2, 5, x * 9, 0.62), [x, y, -0.22], [-0.25, 0, z]);
    for (const s of [1, -1]) {
      // брови сходятся к переносице, под ними глаза
      put(crystal(0.055, 0.26, 0.2, 5, s, 0.95), [s * 0.17, 0.24, 0.37], [0.2, 0, s * -1.1]);
      // плечи и кисти не касаются тела
      put(crystal(0.15, 0.36, 0.5, 5, s * 4, 0.5), [s * 0.68, 0.02, 0.06], [0, 0, s * -0.35]);
      put(crystal(0.085, 0.16, 0.36, 5, s * 7, 0.7), [s * 0.72, -0.56, 0.16], [0, 0, s * 0.35]);
    }
    const orbit = moving(o => {
      for (let i = 0; i < 6; i++) {
        const a = (i / 6) * TAU;
        addMesh(crystal(0.05 + 0.02 * (i % 2), 0.13, 0.17, 5, i, 0.75), m, o, [Math.sin(a) * 0.62, -0.72 + 0.1 * Math.sin(i * 2), Math.cos(a) * 0.62]).rotation.set(i, i * 2, i);
      }
    });
    to.add(orbit);
    turn.push(t => (orbit.rotation.y = t * 0.6));
    spiritEyes(to, m, e, { x: 0.165, y: 0.1, z: 0.36, w: 0.115, h: 0.078, slant: 0.36, turn: 0.45, white: 0.2, k: 1.35, night: '#04203f' });
  }, {
    rings: [[0.9, -1.25, 0.18], [1.04, -1.3, -0.22]],
    y: -0.42,
    moves: turn,
  });
}
