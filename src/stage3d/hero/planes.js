/**
 * Общие пластины: из них выдавливаются герой и спутники.
 */
import { T } from '../kit/three.js';

/* Пластина героя и квадрат для спутников */
export const HERO_PLANE = new T.PlaneGeometry(2.8, 4.2, 150, 225);

export const SQUARE_PLANE = new T.PlaneGeometry(1, 1, 110, 110);
