/**
 * Рисунки поверхностей доспеха: металл, чеканка, кожа, ткань, стежка, кольчуга, мех, дерево.
 */
import { SIZE, cells, cloud, drawn, field, noise, pack, seeded } from './textures-noise.js';
import { TAU } from '../kit/math.js';

/* Завитки чеканки: спираль с листком */
function scroll(g, x, y, r, a, s) {
  g.beginPath();
  for (let t = 0; t <= 1; t += 0.04) {
    const q = a + s * t * 9.5,
      k = r * (1 - t) ** 0.8;
    g.lineTo(x + Math.cos(q) * k, y + Math.sin(q) * k);
  }
  g.stroke();
}

/* Имя поверхности -> упакованный рисунок, см. pack() */
export const MAKERS = {
  /* Кованый металл: мелкие вмятины и царапины, в ямках темнее и грубее */
  plate() {
    const c = cells(11, 5),
      n = field(cloud(4, 4, 9)),
      soft = noise(20, 20, 7),
      r = seeded(3),
      lines = drawn(g => {
        for (let i = 0; i < 90; i++) {
          g.lineWidth = 0.5 + r() * 0.7;
          g.globalAlpha = 0.25 + r() * 0.6;
          const x = r() * SIZE,
            y = r() * SIZE,
            a = r() * TAU,
            l = 8 + r() * 46;
          g.beginPath();
          g.moveTo(x, y);
          g.lineTo(x + Math.cos(a) * l, y + Math.sin(a) * l);
          g.stroke();
        }
      }, 0.4),
      h = field((u, v) => {
        const d = Math.min(1, c(u, v)[0] / 0.55);
        return d * d * (3 - 2 * d) * 0.12 + soft(u, v) * 0.22;
      });
    return pack(
      h.map((x, i) => x + n[i] * 0.3 - lines[i] * 0.09),
      i => 0.3 + n[i] * 0.5 - lines[i] * 0.25,
      i => 0.28 + n[i] * 0.42 + lines[i] * 0.3,
      5,
    );
  },
  /* Чеканный узор для канта и дорогих пластин */
  etch() {
    const n = field(cloud(8, 3, 21)),
      S = SIZE,
      h = drawn(g => {
        g.lineWidth = 5;
        for (const [x, y, s] of [
          [0.25, 0.25, 1],
          [0.75, 0.25, -1],
          [0.25, 0.75, -1],
          [0.75, 0.75, 1],
        ]) {
          scroll(g, x * S, y * S, S * 0.2, s > 0 ? 0 : Math.PI, s);
          g.beginPath();
          g.ellipse(x * S, (y + 0.25) * S, S * 0.05, S * 0.018, s * 0.7, 0, TAU);
          g.fill();
        }
      }, 1.4);
    return pack(h, i => 0.75 - h[i] * 0.45, i => 0.2 + h[i] * 0.42 + n[i] * 0.12, 1.5);
  },
  leather() {
    const c = cells(26, 8),
      big = cells(5, 4),
      n = cloud(4, 4, 31);
    const h = field((u, v) => {
      const [a, b] = c(u, v),
        q = Math.min(1, (b - a) * 2.4),
        [d, e] = big(u, v);
      return q * 0.4 + Math.min(1, (e - d) * 7) * 0.35 + n(u, v) * 0.5;
    });
    return pack(h, i => 0.85 - h[i] * 0.42, i => 0.12 + h[i] * 0.5, 1.7);
  },
  /* Полотно: нити через одну */
  cloth() {
    const n = cloud(4, 4, 41),
      k = 40;
    const h = field((u, v) => {
      const a = Math.abs(Math.sin(u * k * Math.PI)),
        b = Math.abs(Math.sin(v * k * Math.PI)),
        o = (Math.floor(u * k) + Math.floor(v * k)) % 2;
      return (o ? a * (0.6 + b * 0.4) : b * (0.6 + a * 0.4)) * 0.6 + n(u, v) * 0.8;
    });
    return pack(h, () => 0.5, i => 0.2 + h[i] * 0.36, 1.1);
  },
  /* Ромбы стежки: пухлые подушки и глубокий шов */
  quilt() {
    const n = cloud(8, 3, 51),
      k = 3,
      w = noise(64, 64, 6);
    const h = field((u, v) => {
      const a = Math.abs(Math.sin((u + v) * k * Math.PI)),
        b = Math.abs(Math.sin((u - v) * k * Math.PI));
      return Math.min(a, b) ** 0.45 * 1.5 + n(u, v) * 0.5 + w(u, v) * 0.12;
    });
    return pack(h, i => 0.75 - h[i] * 0.15, i => 0.08 + h[i] * 0.27, 1.5);
  },
  /* Кольчуга: ряды колец со сдвигом, каждое перекрывает соседей */
  mail() {
    const k = 12,
      h = field((u, v) => {
        let m = 0;
        for (const s of [0, 0.5]) {
          const x = u * k + s,
            y = v * k + s,
            i = x - Math.floor(x) - 0.5,
            j = y - Math.floor(y) - 0.5,
            d = Math.abs(Math.hypot(i, j * 1.1) - 0.4),
            q = Math.max(0, 1 - (d / 0.14) ** 2);
          m = Math.max(m, Math.sqrt(q) * (0.75 + (s ? i : -i) * 0.5));
        }
        return m;
      });
    return pack(h, i => 0.8 - h[i] * 0.45, i => h[i] * 0.62, 1);
  },
  /* Мех: пряди вдоль высоты */
  fur() {
    const a = noise(60, 7, 61),
      b = noise(110, 12, 62),
      s = noise(9, 9, 63);
    const h = field((u, v) => {
      const q = u + s(u, v) * 0.05;
      return a(q, v) * 0.45 + b(q, v) * 0.55;
    });
    return pack(h, () => 0.6, i => 0.12 + h[i] * 0.72, 1.6);
  },
  wood() {
    const a = noise(26, 3, 71),
      b = noise(100, 8, 72);
    const h = field((u, v) => {
      const q = a(u, v);
      return Math.abs(Math.sin(q * 9)) * 0.6 + b(u, v) * 0.5;
    });
    return pack(h, i => 0.7 - h[i] * 0.2, i => 0.18 + h[i] * 0.55, 1.3);
  },
};
