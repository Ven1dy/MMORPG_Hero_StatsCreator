/**
 * Линия руки крыла.
 */
import { smoothCurve } from '../kit/shapes.js';

/* Вдоль этой линии стоят перья */
export const wingArm = () =>
  smoothCurve([
    [0, 0],
    [0.35, 0.5],
    [0.85, 0.92],
    [1.4, 1.02],
    [1.95, 0.72],
  ]);

export const DEGREE = Math.PI / 180;
