/**
 * Мягкое свечение.
 */
import { soft } from './textures.js';
import { T } from './three.js';

/* Мягкое свечение: цвет, размер, яркость, место, куда добавить */
export const addGlow = (c, s, op, p, to) => {
  const x = new T.Sprite(
    new T.SpriteMaterial({
      map: soft,
      color: c,
      transparent: true,
      opacity: op,
      blending: T.AdditiveBlending,
      depthWrite: false,
      fog: false,
    }),
  );
  Array.isArray(s) ? x.scale.set(s[0], s[1], 1) : x.scale.setScalar(s);
  x.position.set(...p);
  x.userData.fx = 1;
  to.add(x);
  return x;
};
