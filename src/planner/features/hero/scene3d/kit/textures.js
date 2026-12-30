/**
 * Текстуры рисуются на холсте при запуске.
 */
import { TAU } from '../../../../../stage3d/kit/math.js';
import { T } from '../../../../../stage3d/kit/three.js';

export const canvasTexture = (w, h, f) => {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  f(c.getContext('2d'));
  const t = new T.CanvasTexture(c);
  t.anisotropy = 8;
  return t;
};

/* Мягкое пятно света */
export const soft = canvasTexture(128, 128, g => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#fff');
  r.addColorStop(0.25, 'rgba(255,255,255,.55)');
  r.addColorStop(0.6, 'rgba(255,255,255,.12)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
});

/* Волны булатной стали */
export const wave = canvasTexture(512, 512, g => {
  g.fillStyle = '#888';
  g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < 150; i++) {
    g.strokeStyle = `rgba(${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},${i % 2 ? 255 : 0},.13)`;
    g.lineWidth = 1 + (i % 4);
    g.beginPath();
    for (let y = 0; y <= 512; y += 8)
      g.lineTo(
        i * 3.5 + Math.sin((y * TAU) / 256 + i * 0.07) * 14 + Math.sin((y * TAU) / 128 + i * 0.21) * 7,
        y,
      );
    g.stroke();
  }
});

wave.wrapS = wave.wrapT = T.RepeatWrapping;

/* Ржавчина и потертости */
export const grit = canvasTexture(256, 256, g => {
  g.fillStyle = '#999';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 2600; i++) {
    const v = (Math.random() * 255) | 0;
    g.fillStyle = `rgba(${v},${v},${v},.35)`;
    const s = 1 + Math.random() * 7;
    g.beginPath();
    g.arc(Math.random() * 256, Math.random() * 256, s, 0, TAU);
    g.fill();
  }
});

grit.wrapS = grit.wrapT = T.RepeatWrapping;
