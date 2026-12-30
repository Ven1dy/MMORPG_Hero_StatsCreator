/**
 * Короткие помощники: вектор, цвет, случайное число.
 */
import { T } from './three.js';

export const TAU = Math.PI * 2;

export const vec3 = (x, y, z = 0) => new T.Vector3(x, y, z);

export const color = h => new T.Color(h);

/* Случайное число от b до a */
export const random = (a = 1, b = 0) => b + Math.random() * (a - b);
