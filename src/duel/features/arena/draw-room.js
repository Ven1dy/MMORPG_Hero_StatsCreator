/**
 * Зал арены.
 */
import { clamp } from '../../../core/math.js';
import { arena } from './arena-state.js';
import { pen } from './canvas.js';
import { photo } from './photo-stage.js';

/* Зал позади бойцов и затемнение у пола */
export function drawRoom() {
  pen.fillStyle = '#05090b';
  pen.fillRect(0, 0, arena.width, arena.height);
  if (photo.background) {
    const k = Math.max(arena.width / 1600, arena.height / 900) * 1.12,
      w = 1600 * k,
      h = 900 * k,
      px = clamp(
        (10 - arena.cameraX) * arena.pixelsPerMeter * 0.05,
        -(w - arena.width) / 2,
        (w - arena.width) / 2,
      );
    pen.drawImage(photo.background, (arena.width - w) / 2 + px, (arena.height - h) * 0.62, w, h);
  } else {
    const r = pen.createRadialGradient(
      arena.width / 2,
      arena.height * 0.4,
      0,
      arena.width / 2,
      arena.height * 0.4,
      arena.width * 0.6,
    );
    r.addColorStop(0, '#5a3c17');
    r.addColorStop(1, '#05090b');
    pen.fillStyle = r;
    pen.fillRect(0, 0, arena.width, arena.height);
  }
  const q = pen.createLinearGradient(0, arena.height * 0.7, 0, arena.height);
  q.addColorStop(0, '#0000');
  q.addColorStop(1, '#04080ad0');
  pen.fillStyle = q;
  pen.fillRect(0, 0, arena.width, arena.height);
}
