/**
 * Холст арены: перо, размер, перевод метров в пиксели.
 */
import { $ } from '../../../core/dom.js';
import { arena } from './arena-state.js';
import { drawFrame } from './draw-frame.js';
import { drawStill } from './draw-still.js';

/* Перо холста арены */
export let pen = null;

export let canvas = null;

export function resizeArena() {
  const r = $('dview').getBoundingClientRect();
  if (!r.width) return;
  const d = Math.min(2, devicePixelRatio || 1);
  arena.width = r.width;
  arena.height = r.height;
  canvas.width = arena.width * d;
  canvas.height = arena.height * d;
  pen.setTransform(d, 0, 0, d, 0, 0);
  /* Новый размер стирает холст: на паузе и после боя кадр рисуется снова */
  if (arena.fighters) drawFrame(0);
  else drawStill();
}

export function bindCanvas() {
  canvas = $('dcv');
  pen = canvas.getContext('2d');
  new ResizeObserver(resizeArena).observe($('dview'));
}

/* Линия пола и рост героя в пикселях, перевод метров боя в экран */
export const floorY = () => arena.height * 0.86;

export const heroHeight = () => Math.min(arena.height * 0.62, arena.width * 0.5);

export const toScreenX = x => arena.width / 2 + (x - arena.cameraX) * arena.pixelsPerMeter;
