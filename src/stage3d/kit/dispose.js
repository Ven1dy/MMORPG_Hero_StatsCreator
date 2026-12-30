/**
 * Очистка памяти и слои.
 */
import { HERO_PLANE, SQUARE_PLANE } from '../hero/planes.js';
import { leafGeometry } from './feather.js';

/* Освободить память; общие формы остаются */
export const dispose = o => {
  if (!o) return;
  o.removeFromParent();
  o.traverse(x => {
    if (x.geometry && x.geometry !== HERO_PLANE && x.geometry !== SQUARE_PLANE && x.geometry !== leafGeometry)
      x.geometry.dispose();
    x.dispose?.();
    const m = x.material;
    if (m) for (const k of ['emissiveMap']) if (m[k]?.isCanvasTexture) m[k].dispose();
    m?.dispose?.();
  });
};

/* Перенести со всеми деталями на слой n */
export const setLayer = (o, n) => {
  o.traverse(x => x.layers.set(n));
  return o;
};
