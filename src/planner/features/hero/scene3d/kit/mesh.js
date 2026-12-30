/**
 * Детали предмета и свечение.
 */
import { soft } from './textures.js';
import { T } from '../../../../../stage3d/kit/three.js';

/* Светящийся материал цвета качества */
export const glowMaterial = (view, map, op, o = {}) =>
  new T.MeshBasicMaterial({
    map,
    color: view.color,
    transparent: true,
    opacity: op,
    blending: T.AdditiveBlending,
    depthWrite: false,
    side: T.DoubleSide,
    toneMapped: false,
    ...o,
  });

/* Добавить деталь к предмету */
export const addMesh = (view, g, m, p, to = view.item) => {
  const x = new T.Mesh(g, m);
  if (p) x.position.set(...p);
  to.add(x);
  return x;
};

/* Мягкое свечение: размер, яркость, место */
export const addGlow = (view, s, op, p, to = view.item) => {
  const x = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: view.color,
      transparent: true,
      opacity: op,
      blending: T.AdditiveBlending,
      depthWrite: false,
      toneMapped: false,
    }),
  );
  x.scale.set(...s, 1);
  x.position.set(...p);
  to.add(x);
  return x;
};
