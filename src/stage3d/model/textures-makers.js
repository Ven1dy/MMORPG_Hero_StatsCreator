/**
 * Рисунки поверхностей доспеха: металл, чеканка, кожа, ткань, стежка, кольчуга, мех, дерево.
 */
import { cellGrid, cloudGrid, noiseGrid } from './textures-grid.js';
import { SIZE, drawn, field, noise, pack, seeded } from './textures-noise.js';

const TAU = Math.PI * 2;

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
    const { near } = cellGrid(11, 5),
      n = Float32Array.from(cloudGrid(4, 4, 9)),
      soft = noiseGrid(20, 20, 7),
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
      h = field((u, v, i) => {
        const d = Math.min(1, near[i] / 0.55);
        return d * d * (3 - 2 * d) * 0.12 + soft[i] * 0.22;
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
    const n = Float32Array.from(cloudGrid(8, 3, 21)),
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
    const c = cellGrid(26, 8),
      big = cellGrid(5, 4),
      n = cloudGrid(4, 4, 31),
      h = field((u, v, i) => {
        const q = Math.min(1, (c.next[i] - c.near[i]) * 2.4);
        return q * 0.4 + Math.min(1, (big.next[i] - big.near[i]) * 7) * 0.35 + n[i] * 0.5;
      });
    return pack(h, i => 0.85 - h[i] * 0.42, i => 0.12 + h[i] * 0.5, 1.7);
  },
  /* Полотно: нити через одну */
  cloth() {
    const n = cloudGrid(4, 4, 41),
      k = 40;
    const h = field((u, v, i) => {
      const a = Math.abs(Math.sin(u * k * Math.PI)),
        b = Math.abs(Math.sin(v * k * Math.PI)),
        o = (Math.floor(u * k) + Math.floor(v * k)) % 2;
      return (o ? a * (0.6 + b * 0.4) : b * (0.6 + a * 0.4)) * 0.6 + n[i] * 0.8;
    });
    return pack(h, () => 0.5, i => 0.2 + h[i] * 0.36, 1.1);
  },
  /* Ромбы стежки: пухлые подушки и глубокий шов */
  quilt() {
    const n = cloudGrid(8, 3, 51),
      k = 3,
      w = noiseGrid(64, 64, 6);
    const h = field((u, v, i) => {
      const a = Math.abs(Math.sin((u + v) * k * Math.PI)),
        b = Math.abs(Math.sin((u - v) * k * Math.PI));
      return Math.min(a, b) ** 0.45 * 1.5 + n[i] * 0.5 + w[i] * 0.12;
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
      s = noiseGrid(9, 9, 63);
    const h = field((u, v, i) => {
      const q = u + s[i] * 0.05;
      return a(q, v) * 0.45 + b(q, v) * 0.55;
    });
    return pack(h, () => 0.6, i => 0.12 + h[i] * 0.72, 1.6);
  },
  wood() {
    const a = noiseGrid(26, 3, 71),
      b = noiseGrid(100, 8, 72);
    const h = field((u, v, i) => Math.abs(Math.sin(a[i] * 9)) * 0.6 + b[i] * 0.5);
    return pack(h, i => 0.7 - h[i] * 0.2, i => 0.18 + h[i] * 0.55, 1.3);
  },
};
