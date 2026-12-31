/**
 * Рисунки стен и пола мастерской: доски, каменная кладка, полированные плиты.
 */
import { canvasTexture } from '../kit/canvas-texture.js';
import { TAU, random } from '../kit/math.js';
import { T } from '../kit/three.js';

const SIZE = 1024;

const repeating = f => {
  const t = canvasTexture(SIZE, SIZE, f, true);
  t.wrapS = t.wrapT = T.RepeatWrapping;
  return t;
};

const gray = (v, a = 1) => `rgba(${v | 0},${v | 0},${v | 0},${a})`;

/* Потертости: темные и светлые пятна */
const stains = (g, n, a) => {
  for (let i = 0; i < n; i++) {
    const r = random(110, 20),
      x = random(SIZE),
      y = random(SIZE),
      f = g.createRadialGradient(x, y, 0, x, y, r);
    f.addColorStop(0, gray(i % 3 ? 0 : 255, random(a, a / 4)));
    f.addColorStop(1, gray(i % 3 ? 0 : 255, 0));
    g.fillStyle = f;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
};

/* Доски вдоль стороны V */
const drawPlanks = g => {
  const n = 7,
    w = SIZE / n;
  for (let i = 0; i < n; i++) {
    g.fillStyle = gray(random(205, 150));
    g.fillRect(i * w, 0, w, SIZE);
    for (let k = 0; k < 46; k++) {
      const x = i * w + random(w - 6, 6);
      g.strokeStyle = gray(random(110, 60), random(0.4, 0.08));
      g.lineWidth = random(2.5, 0.5);
      g.beginPath();
      g.moveTo(x, 0);
      g.bezierCurveTo(x + random(9, -9), SIZE / 3, x + random(9, -9), SIZE / 1.5, x, SIZE);
      g.stroke();
    }
    g.fillStyle = gray(12, 0.95);
    g.fillRect(i * w - 3, 0, 6, SIZE);
    const seam = random(SIZE);
    g.fillRect(i * w, seam, w, 5);
    for (const y of [seam - 18, seam + 23])
      for (const x of [0.25, 0.75]) {
        g.beginPath();
        g.arc((i + x) * w, y, 5, 0, TAU);
        g.fill();
      }
  }
  stains(g, 40, 0.25);
};

/* Кладка: rows рядов по cols камней, gap - шов, tone - разброс тона */
const drawBlocks = (rows, cols, gap, tone) => g => {
  g.fillStyle = gray(38);
  g.fillRect(0, 0, SIZE, SIZE);
  const h = SIZE / rows,
    w = SIZE / cols;
  for (let r = 0; r < rows; r++)
    for (let c = -1; c <= cols; c++) {
      const x = (c + (r % 2) / 2) * w + gap,
        y = r * h + gap,
        v = 190 + ((((c + cols) % cols) * 37 + r * 53) % 11) * tone - tone * 5;
      g.fillStyle = gray(v);
      g.beginPath();
      g.roundRect(x, y, w - gap * 2, h - gap * 2, gap * 1.6);
      g.fill();
      g.strokeStyle = gray(255, 0.22);
      g.lineWidth = 3;
      g.beginPath();
      g.moveTo(x + gap, y + 2);
      g.lineTo(x + w - gap * 3, y + 2);
      g.stroke();
    }
  stains(g, 90, 0.2);
};

export const planks = repeating(drawPlanks);
export const rubble = repeating(drawBlocks(8, 5, 7, 11));
export const ashlar = repeating(drawBlocks(5, 3, 4, 5));
export const slabs = repeating(drawBlocks(4, 4, 2, 3));
