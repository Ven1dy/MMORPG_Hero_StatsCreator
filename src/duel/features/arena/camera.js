/**
 * Камера арены.
 */
import { clamp, lerp } from '../../../core/math.js';
import { arena } from './arena-state.js';
import { heroHeight } from './canvas.js';

/* Камера держит обоих в кадре: чем дальше они, тем мельче */
export function moveCamera(s, dt) {
  const a = s[0][0],
    b = s[1][0],
    want = clamp(
      (arena.width * (arena.width < 520 ? 0.5 : 0.56)) / Math.max(5.5, Math.abs(a - b)),
      arena.width * 0.02,
      arena.width * 0.095,
    ),
    k = dt ? Math.min(1, dt * 4) : 1;
  arena.cameraX = lerp(arena.cameraX, (a + b) / 2, k);
  arena.pixelsPerMeter = lerp(arena.pixelsPerMeter, want, k);
}

/* минимальный зазор: вблизи герои стоят лицом к лицу, а не друг в друге */
export function keepApart(s) {
  const m = (heroHeight() * 0.62) / arena.pixelsPerMeter,
    d = s[1][0] - s[0][0],
    o = s.map(x => x.slice());
  if (Math.abs(d) < m) {
    const c = (s[0][0] + s[1][0]) / 2,
      k = ((d < 0 ? -1 : 1) * m) / 2;
    o[0][0] = c - k;
    o[1][0] = c + k;
  }
  return o;
}
