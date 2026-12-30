/**
 * Походная скатка на пояснице и подсумок на боку: слот рюкзака.
 */
import { vec3 } from '../../kit/math.js';
import { T } from '../../kit/three.js';
import { arch, surface } from './surfaces.js';

/* Скатка поперек поясницы и подсумок на ремне */
export function buildPack(bag, { rich }) {
  const roll = surface((s, t) => {
    const a = t * Math.PI * 2,
      r = 0.062 * (1 - 0.12 * Math.abs(Math.sin(s * 6.3)));
    return vec3(s * 0.19, 1.99 + Math.cos(a) * r, -0.36 + 0.03 * s * s + Math.sin(a) * r);
  }, [0, 1.99, -0.36]);
  bag.plate(roll, { mat: 'cloth', nu: 16, nv: 12, thick: 0.004 });
  for (const x of [-1, 1]) {
    bag.line(roll, Array.from({ length: 15 }, (_, i) => [x * 0.5, i / 14]), { mat: 'leather', w: 0.014, h: 0.007 });
    bag.line(roll, Array.from({ length: 15 }, (_, i) => [x * 0.97, i / 14]), { mat: 'cloth', w: 0.012, h: 0.012 });
    bag.rivets(roll, [[x * 0.5, 0.75]], 0.012, 'trim');
    for (let i = 0; i < 2; i++) bag.add('cloth', new T.TorusGeometry(0.044 - i * 0.02, 0.013, 5, 14).rotateY(1.57).translate(x * 0.192, 1.99, -0.332));
  }
  const pouch = arch([[-0.3, 2.07, -0.27], [-0.315, 2.05, -0.33], [-0.32, 1.95, -0.345], [-0.315, 1.86, -0.32], [-0.3, 1.84, -0.27]], {
    side: [0.86, 0, -0.5],
    half: t => 0.055 + 0.012 * Math.sin(t * 3.1),
    sag: () => 0.06,
    box: 0.6,
    turn: 90,
  });
  bag.plate(pouch, { mat: 'leather', nu: 10, nv: 9, thick: 0.01, rim: { on: 'lr', w: 0.006, h: 0.005, mat: 'strap' } });
  bag.line(pouch, [[0, 0.1], [0, 0.3], [0, 0.62]], { mat: 'strap', w: 0.012, h: 0.007 });
  bag.rivets(pouch, [[0, 0.56]], 0.012 + rich * 0.001, 'trim');
}
