/**
 * Рисунки мага: золотое шитье и руны. Обе картинки - маски прозрачности.
 * Шитье: слева полоса каймы (u 0..0.25), дальше полоса ленты (0.25..0.5), справа звезда архимага (0.5..1).
 */
import { canvasTexture } from '../../kit/canvas-texture.js';
import { TAU } from '../../kit/math.js';
import { drawRune } from '../../kit/rune-textures.js';
import { T } from '../../kit/three.js';

/* Завиток: спираль из точки x, y. s - размер, d - сторона, a - поворот */
function curl(g, x, y, s, d, a) {
  g.beginPath();
  for (let i = 0; i <= 40; i++) {
    const k = i / 40,
      r = s * (1 - k * 0.86),
      w = a + d * k * TAU * 1.35;
    g[i ? 'lineTo' : 'moveTo'](x + Math.cos(w) * r - Math.cos(a) * s, y + Math.sin(w) * r - Math.sin(a) * s);
  }
  g.stroke();
}

function leaf(g, x, y, l, a) {
  g.save();
  g.translate(x, y);
  g.rotate(a);
  g.beginPath();
  g.moveTo(0, 0);
  g.quadraticCurveTo(l * 0.5, -l * 0.34, l, 0);
  g.quadraticCurveTo(l * 0.5, l * 0.34, 0, 0);
  g.fill();
  g.restore();
}

/* Повторяемая вдоль v полоса шириной w: побег с завитками между двумя линиями */
function vine(g, x0, w, h, n) {
  const c = x0 + w / 2,
    s = h / n;
  g.lineWidth = 7;
  for (const x of [x0 + 10, x0 + w - 10]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  g.lineWidth = 6;
  g.beginPath();
  for (let y = 0; y <= h; y += 4) g[y ? 'lineTo' : 'moveTo'](c + Math.sin((y / h) * n * Math.PI) * w * 0.2, y);
  g.stroke();
  for (let i = 0; i < n; i++) {
    const d = i % 2 ? -1 : 1,
      y = (i + 0.5) * s;
    curl(g, c + d * w * 0.2, y, w * 0.17, -d, d > 0 ? Math.PI : 0);
    leaf(g, c + d * w * 0.16, y - s * 0.12, w * 0.24, d > 0 ? -0.5 : Math.PI + 0.5);
    leaf(g, c - d * w * 0.02, y + s * 0.38, w * 0.3, d > 0 ? Math.PI - 0.7 : 0.7);
  }
}

/* Звезда архимага: лучи, кольца и завитки */
function star(g, x, y, r) {
  g.save();
  g.translate(x, y);
  g.lineWidth = 6;
  for (const k of [0.42, 0.5]) {
    g.beginPath();
    g.arc(0, 0, r * k, 0, TAU);
    g.stroke();
  }
  for (let i = 0; i < 16; i++) {
    g.save();
    g.rotate((i * TAU) / 16);
    leaf(g, r * 0.5, 0, r * (i % 2 ? 0.28 : i % 4 ? 0.4 : 0.5), 0);
    if (i % 2) curl(g, r * 0.62, r * 0.1, r * 0.07, 1, 0);
    else leaf(g, r * 0.08, 0, r * 0.3, 0);
    g.restore();
  }
  g.beginPath();
  g.arc(0, 0, r * 0.12, 0, TAU);
  g.stroke();
  g.restore();
}

export const laceTexture = canvasTexture(1024, 512, (g, w, h) => {
  g.fillStyle = '#000';
  g.fillRect(0, 0, w, h);
  g.strokeStyle = g.fillStyle = '#fff';
  g.lineCap = 'round';
  vine(g, 0, 256, h, 4);
  g.lineWidth = 7;
  for (const x of [270, 498]) {
    g.beginPath();
    g.moveTo(x, 0);
    g.lineTo(x, h);
    g.stroke();
  }
  for (let i = 0; i < 4; i++)
    for (const d of [-1, 1]) {
      leaf(g, 384 + d * 106, i * 128 + 64, 34, d > 0 ? Math.PI : 0);
      curl(g, 384 + d * 88, i * 128, 15, d, d > 0 ? 0 : Math.PI);
    }
  star(g, 768, 256, 250);
});
laceTexture.wrapT = T.RepeatWrapping;

/* Десять рун в ряд, каждая в клетке 0.1 */
export const inkTexture = canvasTexture(1280, 192, g => {
  g.fillStyle = '#000';
  g.fillRect(0, 0, 1280, 192);
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  g.shadowColor = '#fff';
  g.shadowBlur = 12;
  for (let i = 0; i < 10; i++) drawRune(g, i, 64 + i * 128, 96, 13, 11);
});
