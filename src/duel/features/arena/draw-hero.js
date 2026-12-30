/**
 * Герой на арене: тело, взмах крыльев, наклон при ударе.
 */
import { reducedMotion } from '../../../core/motion.js';
import { floorY, heroHeight, pen, toScreenX } from './canvas.js';
import { drawCastGlow, drawIceShards, drawShadow, drawShield, drawStunStars } from './draw-status.js';
import { sprites } from './photo-stage.js';
import { duel } from '../../state.js';

/* герой: тело, крылья со взмахом, наклон при ударе, лед и щит */
export function drawHero(i, s, t, o = {}) {
  const im = sprites[i];
  if (!im) return;
  const x = toScreenX(s[0]) + (o.dx || 0),
    y = floorY(),
    h = heroHeight() * 1.18,
    w = h * 1.25;
  pen.save();
  pen.globalAlpha = (s[8] ? 0.35 : 1) * (o.a ?? 1);
  drawShadow(x, y, w);
  pen.translate(x, y);
  if (o.fall) {
    pen.rotate((i ? 1 : -1) * o.fall * 1.35);
    pen.globalAlpha *= 1 - o.fall * 0.5;
  } else pen.rotate(o.rot || 0);
  const bob = reducedMotion ? 0 : Math.sin(t * (s[5] ? 11 : 2) + i * 2) * (s[5] ? h * 0.012 : h * 0.004);
  pen.translate(0, bob);
  const sy = 1 + (reducedMotion ? 0 : Math.sin(t * 2 + i) * 0.004),
    dy = -h * 0.94;
  if (im.wings) {
    pen.save();
    pen.scale(1 + (reducedMotion ? 0 : Math.sin(t * (s[5] ? 7 : 2.2) + i) * 0.07), 1);
    pen.drawImage(im.wings, -w / 2, dy, w, h);
    pen.restore();
  }
  pen.scale(1, sy);
  if (s[4] === 2) pen.filter = 'saturate(.3) brightness(1.25)';
  else if (o.hit) pen.filter = `brightness(${1 + o.hit * 1.6})`;
  pen.drawImage(im.body, -w / 2, dy, w, h);
  pen.filter = 'none';
  if (s[4] === 2) drawIceShards(w, h);
  if (s[4] === 1) drawStunStars(t, w, h);
  if (s[3] > 1 || s[6]) drawShield(s[6], h);
  if (s[7] && duel.f[i].c !== 'w') drawCastGlow(i, t, w, h);
  pen.restore();
}
