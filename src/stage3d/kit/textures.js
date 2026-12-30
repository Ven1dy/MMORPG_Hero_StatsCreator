/**
 * Общие текстуры: рисуются один раз при загрузке.
 */
import { canvasTexture, grainTexture } from './canvas-texture.js';
import { TAU, random } from './math.js';
import { T } from './three.js';

/* Мягкое пятно света */
export const soft = canvasTexture(128, 128, g => {
  const r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, '#fff');
  r.addColorStop(0.22, 'rgba(255,255,255,.5)');
  r.addColorStop(0.55, 'rgba(255,255,255,.12)');
  r.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = r;
  g.fillRect(0, 0, 128, 128);
});

export const grit = grainTexture(256, 256, '#999', 2200, 0.25);

grit.wrapS = grit.wrapT = T.RepeatWrapping;

/* Шлифованный металл */
export const brush = canvasTexture(256, 256, g => {
  g.fillStyle = '#888';
  g.fillRect(0, 0, 256, 256);
  for (let i = 0; i < 900; i++) {
    const v = Math.random() > 0.5 ? 255 : 0;
    g.fillStyle = `rgba(${v},${v},${v},.05)`;
    g.fillRect(random(256), 0, random(2, 0.5), 256);
  }
});

brush.wrapS = brush.wrapT = T.RepeatWrapping;

/* Мрамор помоста с прожилками и швами */
export const marble = canvasTexture(
  1024,
  1024,
  g => {
    g.fillStyle = '#10191d';
    g.fillRect(0, 0, 1024, 1024);
    for (let i = 0; i < 70; i++) {
      g.strokeStyle = `rgba(${i % 3 ? '150,185,190' : '225,185,115'},${random(0.11, 0.02)})`;
      g.lineWidth = random(2.4, 0.4);
      g.beginPath();
      let x = random(1024),
        y = random(1024),
        a = random(TAU);
      g.moveTo(x, y);
      for (let k = 0; k < 26; k++) {
        a += random(0.7, -0.7);
        x += Math.cos(a) * 24;
        y += Math.sin(a) * 24;
        g.lineTo(x, y);
      }
      g.stroke();
    }
    g.translate(512, 512);
    g.strokeStyle = 'rgba(4,8,10,.9)';
    g.lineWidth = 4;
    for (let i = 0; i < 16; i++) {
      g.rotate(TAU / 16);
      g.beginPath();
      g.moveTo(262, 0);
      g.lineTo(512, 0);
      g.stroke();
    }
  },
  true,
);

/* Бородки пера */
export const barb = canvasTexture(
  128,
  512,
  (g, w, h) => {
    g.fillStyle = '#d8d8d8';
    g.fillRect(0, 0, w, h);
    for (let y = -60; y < h + 60; y += 3) {
      const v = random(255, 120) | 0;
      g.strokeStyle = `rgba(${v},${v},${v},.55)`;
      g.lineWidth = 1.6;
      g.beginPath();
      g.moveTo(64, y);
      g.lineTo(0, y - 46);
      g.moveTo(64, y);
      g.lineTo(128, y - 46);
      g.stroke();
    }
    g.fillStyle = 'rgba(20,20,20,.55)';
    g.fillRect(61, 0, 7, h);
    g.fillStyle = '#fff';
    g.fillRect(63, 0, 2, h);
  },
  true,
);
