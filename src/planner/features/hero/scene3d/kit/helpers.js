/**
 * Мелочи three.js: вектор, цвет, очистка памяти.
 */
import { T } from '../../../../../stage3d/kit/three.js';

export const vec3 = (x, y, z) => new T.Vector3(x, y, z);

/* Цвет для шейдера: без перевода в линейное пространство */
export const shaderColor = h => {
  const c = new T.Color(h);
  c.convertLinearToSRGB();
  return c;
};

/* Освободить память деталей */
export const disposeTree = g =>
  g.traverse(x => {
    x.geometry?.dispose?.();
    x.material?.dispose?.();
  });
