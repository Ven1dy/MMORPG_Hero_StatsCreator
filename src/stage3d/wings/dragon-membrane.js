/**
 * Перепонка драконьего крыла и ее жилы.
 */
import { canvasTexture } from '../kit/canvas-texture.js';
import { random } from '../kit/math.js';
import { smoothCurve } from '../kit/shapes.js';
import { T } from '../kit/three.js';

/* Палец: дуга от a к b, s - выгиб */
export const finger = (a, b, s) => {
  const m = a.clone().lerp(b, 0.45);
  m.x += (b.y - a.y) * -s;
  m.y += (b.x - a.x) * s;
  m.z += 0.12;
  return smoothCurve([
    [a.x, a.y, a.z],
    [m.x, m.y, m.z],
    [b.x, b.y, b.z],
  ]);
};

/* Светящиеся жилы перепонки */
export const veinTexture = () =>
  canvasTexture(
    512,
    512,
    (x, w, h) => {
      x.fillStyle = '#000';
      x.fillRect(0, 0, w, h);
      const br = (px, py, a, l, wd) => {
        if (wd < 0.5 || l < 14) return;
        const nx = px + Math.cos(a) * l,
          ny = py + Math.sin(a) * l;
        x.strokeStyle = `rgba(255,${(90 + wd * 12) | 0},40,${0.25 + wd * 0.09})`;
        x.lineWidth = wd;
        x.beginPath();
        x.moveTo(px, py);
        x.quadraticCurveTo(px + Math.cos(a + 0.3) * l * 0.5, py + Math.sin(a + 0.3) * l * 0.5, nx, ny);
        x.stroke();
        br(nx, ny, a + random(0.5, 0.1), l * 0.8, wd * 0.7);
        br(nx, ny, a - random(0.5, 0.1), l * 0.78, wd * 0.65);
      };
      for (let i = 0; i < 6; i++) br(40 + i * 86, h, -Math.PI / 2 + random(0.25, -0.25), 110, 6);
      const r = x.createLinearGradient(0, h, 0, 0);
      r.addColorStop(0, 'rgba(90,12,4,.5)');
      r.addColorStop(1, 'rgba(20,0,0,0)');
      x.globalCompositeOperation = 'lighter';
      x.fillStyle = r;
      x.fillRect(0, 0, w, h);
    },
    true,
  );

/* Перепонка между пальцами i и i+1 */
export function membrane(F, i) {
  const p = [],
    uv = [],
    ix = [],
    n = 20,
    m = 14;
  for (let a = 0; a <= n; a++)
    for (let b = 0; b <= m; b++) {
      const u = a / n,
        v = b / m,
        sc = 1 - 0.22 * Math.sin(Math.PI * v) ** 0.8 * u,
        A = F[i].getPointAt(u * sc),
        B2 = F[i + 1].getPointAt(u * sc),
        o = A.lerp(B2, v);
      o.z -= Math.sin(Math.PI * v) * 0.16 * u;
      p.push(o.x, o.y, o.z);
      uv.push((i + v) / 2, u);
      if (a < n && b < m) {
        const k = a * (m + 1) + b;
        ix.push(k, k + 1, k + m + 1, k + 1, k + m + 2, k + m + 1);
      }
    }
  const ge = new T.BufferGeometry();
  ge.setAttribute('position', new T.Float32BufferAttribute(p, 3));
  ge.setAttribute('uv', new T.Float32BufferAttribute(uv, 2));
  ge.setIndex(ix);
  ge.computeVertexNormals();
  return ge;
}
