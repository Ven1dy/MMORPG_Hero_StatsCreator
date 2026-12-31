/**
 * Один кадр боя: порядок слоев.
 */
import { clamp, lerp } from '../../../core/math.js';
import { STEP } from '../../engine/step.js';
import { arena } from './arena-state.js';
import { keepApart, moveCamera } from './camera.js';
import { floorY, heroHeight, pen, toScreenX } from './canvas.js';
import { drawEffects } from './draw-effects.js';
import { drawHero } from './draw-hero.js';
import { drawNumbers } from './draw-numbers.js';
import { drawRoom } from './draw-room.js';
import { drawShots, drawSlashes } from './draw-shots.js';
import { playEvents } from './fight-events.js';
import { updateHud } from './hud.js';
import { drawLive } from './live/show.js';
import { live } from './live/state.js';
import { duel } from '../../state.js';

/* Состояние обоих бойцов в секунду t, между кадрами плавно */
export const frameAt = t => {
  const n = arena.fight.fr.length - 1,
    k = clamp(t / STEP - 1, 0, n),
    a = arena.fight.fr[Math.floor(k)],
    b = arena.fight.fr[Math.min(n, Math.floor(k) + 1)],
    q = k % 1;
  return [0, 1].map(i =>
    a[i].map((v, j) => (j < 4 && Math.abs(b[i][0] - a[i][0]) < 3 ? lerp(v, b[i][j], q) : v)),
  );
};

/* Позы вокруг удара: выпад и отдача бьющего, белая вспышка у того, кому попало */
export function strikePoses(h) {
  const o = [{}, {}];
  /* выпад вокруг момента удара, вспышка после попадания */
  for (
    let k = Math.max(0, arena.shownEvents - 14);
    k < Math.min(arena.fight.log.length, arena.shownEvents + 6);
    k++
  ) {
    const e = arena.fight.log[k],
      d = e.t - arena.time;
    if (!['dmg', 'miss', 'parry'].includes(e.k) || e.x === 'dot') continue;
    const dir = e.i ? -1 : 1;
    if (duel.f[e.i].c === 'w') {
      const u = d > 0 ? clamp(1 - d / 0.16, 0, 1) : clamp(1 + d / 0.22, 0, 1);
      o[e.i].dx = Math.max(Math.abs(o[e.i].dx || 0), u * h * 0.12) * dir;
      o[e.i].rot = dir * u * 0.11;
      if (d < 0 && d > -0.22) o[e.i].slash = Math.max(o[e.i].slash || 0, 1 + d / 0.22);
    } else if (d <= 0.3 && d > -0.05) o[e.i].rot = -dir * 0.035;
    if (e.k === 'dmg' && d <= 0 && d > -0.16) o[1 - e.i].hit = Math.max(o[1 - e.i].hit || 0, 1 + d / 0.16);
  }
  return o;
}

/* Один кадр боя: живые герои, а без них снимки */
export function drawFrame(dt) {
  const real = frameAt(arena.time);
  if (live.on && drawLive(real, dt)) return;
  moveCamera(real, dt);
  drawRoom();
  const s = keepApart(real),
    h = heroHeight() * 1.18,
    y0 = floorY() - h * 0.5;
  playEvents(s);
  const o = strikePoses(h);
  pen.save();
  if (arena.shake > 0) {
    pen.translate((Math.random() - 0.5) * arena.shake * 12, (Math.random() - 0.5) * arena.shake * 9);
    arena.shake = Math.max(0, arena.shake - dt * 4);
  }
  if (arena.over) {
    o[0] = {};
    o[1] = {};
    if (arena.fight.win >= 0) o[1 - arena.fight.win] = { fall: 1, dx: (arena.fight.win ? 1 : -1) * h * 0.22 };
  }
  const front = real[0][0] <= real[1][0] ? [0, 1] : [1, 0];
  for (const i of front) drawHero(i, s[i], arena.time, o[i]);
  pen.globalCompositeOperation = 'lighter';
  drawSlashes(s, o, h, y0);
  drawShots(s, h, y0);
  drawEffects(s, h, y0);
  pen.restore();
  drawNumbers(i => ({ x: toScreenX(s[i][0]), y: floorY() - h * 0.72, h }));
  updateHud(real, arena.fighters);
}
