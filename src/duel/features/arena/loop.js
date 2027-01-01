/**
 * Цикл показа: бой по кадрам, а в 3D еще покой до боя и секунды после него.
 */
import { arena } from './arena-state.js';
import { drawFrame } from './draw-frame.js';
import { drawStill } from './draw-still.js';
import { live } from './live/state.js';
import { isCovered } from '../../../core/cover.js';
import { reducedMotion } from '../../../core/motion.js';
import { duel } from '../../state.js';

/* Что сейчас меняется на арене само: идет бой, либо живые герои стоят до боя или после него.
   На паузе, под окном и вне экрана кадры не рисуются */
const isMoving = () => {
  if (document.hidden || isCovered() || !document.body.classList.contains('duelon')) return false;
  return arena.playing || (live.on && live.seen && !reducedMotion && (!arena.fighters || arena.over));
};

let onEnd = () => {};

/* f вызывается, когда показ дошел до конца боя */
export const bindEnd = f => (onEnd = f);

function step(now) {
  arena.frameId = 0;
  if (!isMoving()) return;
  const dt = Math.min(0.05, (now - arena.lastFrameAt) / 1000 || 0.016);
  arena.lastFrameAt = now;
  if (arena.playing) {
    arena.time += dt * duel.sp;
    if (arena.time >= arena.fight.t) onEnd();
    else drawFrame(dt);
  } else {
    arena.idle += dt;
    if (arena.fighters) drawFrame(dt);
    else drawStill(dt);
  }
  /* lastFrameAt не трогается: время рисования входит в следующий dt, иначе бой идет медленнее часов */
  if (!arena.frameId && isMoving()) arena.frameId = requestAnimationFrame(step);
}

/* Продолжить, если есть что показывать. Лишний вызов безвреден */
export function resumeLoop() {
  if (arena.frameId || !isMoving()) return;
  arena.lastFrameAt = performance.now();
  arena.frameId = requestAnimationFrame(step);
}
