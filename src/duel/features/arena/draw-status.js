/**
 * Знаки на герое: тень, лед, оглушение, щит, чтение умения.
 */
import { pen } from './canvas.js';
import { duel } from '../../state.js';
import { weaponColor } from '../../ui/look.js';

export function drawShadow(x, y, w) {
  pen.save();
  pen.translate(x, y);
  pen.scale(1, 0.2);
  const r = pen.createRadialGradient(0, 0, 0, 0, 0, w * 0.3);
  r.addColorStop(0, '#000c');
  r.addColorStop(1, '#0000');
  pen.fillStyle = r;
  pen.beginPath();
  pen.arc(0, 0, w * 0.3, 0, 7);
  pen.fill();
  pen.restore();
}

/* Осколки льда вокруг замороженного */
export function drawIceShards(w, h) {
  pen.globalAlpha = 0.55;
  pen.fillStyle = '#9fe6ff';
  for (let k = 0; k < 9; k++) {
    const a = (k * 2.4) % 6.28,
      px = Math.cos(a) * w * 0.2,
      ph = h * (0.16 + (k % 3) * 0.09);
    pen.beginPath();
    pen.moveTo(px - ph * 0.16, 2);
    pen.lineTo(px + ph * 0.1 * (k % 2 ? 1 : -1), -ph);
    pen.lineTo(px + ph * 0.16, 2);
    pen.fill();
  }
}

/* Звезды над оглушенным */
export function drawStunStars(t, w, h) {
  pen.fillStyle = '#ffe38a';
  for (let k = 0; k < 4; k++) {
    const a = t * 5 + k * 1.57;
    drawStar(Math.cos(a) * w * 0.1, -h * 0.83 + Math.sin(a) * h * 0.02, h * 0.018);
  }
}

/* Купол щита. guard - глухая защита, она оранжевая */
export function drawShield(guard, h) {
  pen.globalCompositeOperation = 'lighter';
  const q = pen.createRadialGradient(0, -h * 0.42, h * 0.2, 0, -h * 0.42, h * 0.5);
  q.addColorStop(0, '#0000');
  q.addColorStop(0.85, (guard ? '#ffb347' : '#8fd8ff') + '66');
  q.addColorStop(1, '#0000');
  pen.fillStyle = q;
  pen.beginPath();
  pen.ellipse(0, -h * 0.42, h * 0.36, h * 0.52, 0, 0, 7);
  pen.fill();
}

/* Огонек у оружия, пока боец читает умение */
export function drawCastGlow(i, t, w, h) {
  const f = duel.f[i];
  pen.globalCompositeOperation = 'lighter';
  drawGlow(
    f.c === 'm' ? -w * 0.13 * (i ? -1 : 1) : w * 0.12 * (i ? -1 : 1),
    -h * (f.c === 'm' ? 0.8 : 0.5),
    h * 0.11 * (1 + Math.sin(t * 20) * 0.12),
    weaponColor(f),
  );
}

export const drawStar = (x, y, r) => {
  pen.beginPath();
  for (let k = 0; k < 10; k++) {
    const a = (k * Math.PI) / 5 - 1.57,
      q = k % 2 ? r * 0.45 : r;
    pen[k ? 'lineTo' : 'moveTo'](x + Math.cos(a) * q, y + Math.sin(a) * q);
  }
  pen.fill();
};

/* Светящийся шар */
export const drawGlow = (x, y, r, c, a = 'ff') => {
  const q = pen.createRadialGradient(x, y, 0, x, y, r);
  q.addColorStop(0, '#ffffff' + a);
  q.addColorStop(0.25, c + (a === 'ff' ? 'dd' : '66'));
  q.addColorStop(1, c + '00');
  pen.fillStyle = q;
  pen.beginPath();
  pen.arc(x, y, r, 0, 7);
  pen.fill();
};
