/**
 * Дальние стены арен: ледник, кирпичная кладка, лес. Картинка без света, кадр боя видит ее сквозь туман темы.
 */
import { seeded } from './places.js';
import { canvasTexture } from '../../kit/canvas-texture.js';
import { TAU } from '../../kit/math.js';
import { T } from '../../kit/three.js';

const W = 2048,
  H = 768,
  /* Точек картинки в единице сцены */
  UNIT = 36,
  FLOOR = H - 1.4 * UNIT;

/* Точка картинки по координатам сцены: x от середины, y от пола */
const X = x => W / 2 + x * UNIT,
  Y = y => FLOOR - y * UNIT;

function glow(g, x, y, r, rgb, a) {
  const q = g.createRadialGradient(X(x), Y(y), 0, X(x), Y(y), r * UNIT);
  q.addColorStop(0, `rgba(${rgb},${a})`);
  q.addColorStop(0.35, `rgba(${rgb},${a * 0.42})`);
  q.addColorStop(1, `rgba(${rgb},0)`);
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
}

const down = (g, stops) => {
  const q = g.createLinearGradient(0, 0, 0, H);
  stops.forEach(([k, c]) => q.addColorStop(k, c));
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
};

/* Ледяная стена гранями и арка, за которой лунное небо */
function glacier(g, r) {
  down(g, [[0, '#050d16'], [0.5, '#0c2234'], [1, '#12324a']]);
  for (let i = 0; i < 420; i++) {
    const [x, y, s] = [r(W), r(H), r(120, 34)],
      v = r(1, 0.25);
    g.fillStyle = `rgba(${Math.round(70 * v)},${Math.round(140 * v)},${Math.round(180 * v)},${r(0.13, 0.03)})`;
    g.beginPath();
    g.moveTo(x, y - s * r(2.2, 1));
    g.lineTo(x + s * r(0.8, 0.3), y + s * r(0.6, -0.4));
    g.lineTo(x - s * r(0.6, 0.2), y + s * r(1.4, 0.5));
    g.fill();
  }
  g.save();
  g.beginPath();
  const edge = seeded(3);
  for (let i = 0; i <= 26; i++) {
    const a = Math.PI * (1 + i / 26),
      k = edge(1.12, 0.9);
    g.lineTo(X(Math.cos(a) * 5.6 * k), Y(3.4 - Math.sin(a) * 5.4 * k));
  }
  for (let i = 0; i <= 12; i++) g.lineTo(X(5.6 - i * 0.93), Y(1.3 + edge(0.9)));
  g.closePath();
  g.clip();
  down(g, [[0, '#071a30'], [0.45, '#173f60'], [0.8, '#4a8cab'], [1, '#7fb6cc']]);
  for (let i = 0; i < 90; i++) {
    g.fillStyle = `rgba(235,248,255,${r(0.9, 0.2)})`;
    g.fillRect(X(r(6, -6)), Y(r(9.5, 5)), r(3, 1), r(3, 1));
  }
  g.fillStyle = '#cfe4ec';
  g.beginPath();
  g.arc(X(1.7), Y(6.2), 1.05 * UNIT, 0, TAU);
  g.fill();
  glow(g, 1.7, 6.2, 4.6, '190,232,250', 0.5);
  /* Дальние вершины в проеме */
  for (const [c, base, k] of [['#28607e', 3.6, 1.5], ['#143a52', 2.6, 1.2]]) {
    g.fillStyle = c;
    g.beginPath();
    g.moveTo(X(-7), Y(0));
    for (let x = -7; x <= 7; x += 0.7) g.lineTo(X(x), Y(base + r(k, -k * 0.5)));
    g.lineTo(X(7), Y(0));
    g.fill();
  }
  g.restore();
  glow(g, 0, 5, 9.5, '110,170,200', 0.14);
}

/* Кладка, горны в пролетах подсвечивают стену снизу */
function bricks(g, r) {
  g.fillStyle = '#120b08';
  g.fillRect(0, 0, W, H);
  const [w, h] = [44, 18];
  for (let y = 0; y * h < H; y++)
    for (let x = -1; x * w < W; x++) {
      const v = r(1, 0.45);
      g.fillStyle = `rgb(${Math.round(56 * v)},${Math.round(37 * v)},${Math.round(29 * v)})`;
      g.fillRect(x * w + (y % 2) * (w / 2) + 1.5, y * h + 1.5, w - 3, h - 3);
    }
  for (let k = -4; k <= 4; k++) glow(g, k * 7.6, 1.6, 5.2, '255,92,24', 0.5);
  const q = g.createLinearGradient(0, 0, 0, H);
  q.addColorStop(0, 'rgba(6,3,2,.96)');
  q.addColorStop(0.7, 'rgba(6,3,2,.25)');
  q.addColorStop(1, 'rgba(6,3,2,0)');
  g.fillStyle = q;
  g.fillRect(0, 0, W, H);
}

/* Слои леса в дымке: чем дальше ряд стволов, тем он светлее */
function forest(g, r) {
  down(g, [[0, '#0e1c17'], [0.4, '#2c4a38'], [0.75, '#7fa07a'], [1, '#4f6b4c']]);
  glow(g, -1.5, 6.4, 10, '255,232,160', 0.62);
  for (const [n, c, wide, a] of [[60, '86,118,92', 9, 0.55], [38, '52,78,60', 15, 0.7], [20, '26,42,33', 26, 0.88]]) {
    g.fillStyle = `rgba(${c},${a})`;
    for (let i = 0; i < n; i++) {
      const x = r(W),
        t = r(wide, wide * 0.5),
        lean = r(26, -26);
      g.beginPath();
      g.moveTo(x - t * 0.9, FLOOR + 40);
      g.lineTo(x - t * 0.4 + lean, 0);
      g.lineTo(x + t * 0.4 + lean, 0);
      g.lineTo(x + t * 0.9, FLOOR + 40);
      g.fill();
    }
    for (let i = 0; i < n * 9; i++) {
      const s = r(46, 14);
      g.beginPath();
      g.ellipse(r(W), r(250, -20), s * 1.5, s * 0.7, r(1, -1), 0, TAU);
      g.fill();
    }
    for (let i = 0; i < n * 3; i++) {
      const s = r(38, 12);
      g.beginPath();
      g.ellipse(r(W), FLOOR + r(16, -10), s * 1.8, s, 0, 0, TAU);
      g.fill();
    }
  }
  down(g, [[0, 'rgba(6,14,10,.75)'], [0.3, 'rgba(6,14,10,.1)'], [1, 'rgba(6,14,10,0)']]);
}

const PAINT = { glacier, bricks, forest };

/* Стена шириной 100 единиц: картинка в середине один к одному, по бокам отражена */
export function backdrop(name) {
  const map = canvasTexture(W, H, g => PAINT[name](g, seeded(name.length)), true),
    k = (100 * UNIT) / W;
  map.wrapS = T.MirroredRepeatWrapping;
  map.repeat.x = k;
  map.offset.x = 0.5 - k / 2;
  const m = new T.Mesh(new T.PlaneGeometry(100, H / UNIT), new T.MeshBasicMaterial({ map, fog: false }));
  m.position.set(0, H / UNIT / 2 - 1.4, -17.6);
  return m;
}
