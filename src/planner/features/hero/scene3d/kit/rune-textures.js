/**
 * Руны: столбик и круг.
 */
import { RUNES } from '../../../../../core/runes.js';
import { canvasTexture } from './textures.js';
import { TAU } from '../../../../../stage3d/kit/math.js';

/* Одна руна: номер, место, размер, толщина */
export const drawRune = (g, i, x, y, s, w) => {
  g.save();
  g.translate(x, y);
  g.scale(s, s);
  g.translate(-2.5, -5);
  g.lineWidth = w / s;
  g.stroke(new Path2D(RUNES[i % RUNES.length]));
  g.restore();
};

/* Столбик рун для клинка */
export const runes = canvasTexture(64, 1024, g => {
  g.strokeStyle = '#fff';
  g.lineCap = g.lineJoin = 'round';
  g.shadowColor = '#fff';
  g.shadowBlur = 5;
  for (let i = 0; i < 13; i++) drawRune(g, i * 3 + 1, 32, 50 + i * 77, 5.4, 4.5);
});

/* Рунный круг под предметом */
export const circle = canvasTexture(1024, 1024, g => {
  g.translate(512, 512);
  g.strokeStyle = '#fff';
  g.lineCap = 'round';
  g.shadowColor = '#fff';
  g.shadowBlur = 12;
  [
    [500, 5],
    [478, 2],
    [398, 3],
    [250, 4],
    [232, 2],
  ].forEach(([r, w]) => {
    g.lineWidth = w;
    g.beginPath();
    g.arc(0, 0, r, 0, TAU);
    g.stroke();
  });
  for (let i = 0; i < 24; i++) {
    g.save();
    g.rotate((i * TAU) / 24);
    drawRune(g, i * 7, 0, -438, 5.5, 5);
    g.restore();
  }
  g.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    g.beginPath();
    for (let i = 0; i < 4; i++) {
      const a = ((k * 30 + i * 90) * Math.PI) / 180;
      g[i ? 'lineTo' : 'moveTo'](Math.cos(a) * 398, Math.sin(a) * 398);
    }
    g.closePath();
    g.stroke();
  }
  for (let i = 0; i < 12; i++) {
    g.beginPath();
    g.arc(Math.cos((i * TAU) / 12) * 324, Math.sin((i * TAU) / 12) * 324, 15, 0, TAU);
    g.stroke();
  }
});
