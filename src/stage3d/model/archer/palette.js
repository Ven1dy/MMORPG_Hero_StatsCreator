/**
 * Материалы лучника: набор качества плюс второй тон кожи, нитки и перья. Один набор на вещи одного качества.
 */
import { featherMaterial, tone } from './details.js';
import { suit, wearable } from '../materials.js';
import { T } from '../../kit/three.js';

const made = new WeakMap();

/* hide - темная кожа, coat - крашеная кожа цвета вещи, metal - пластины (у рванья это тоже кожа),
   gloom - тень под капюшоном. Кожа и ткань берут тень складок из цвета вершин */
export function palette({ q, accent }, u) {
  const s = suit(q, u, accent);
  if (made.has(s)) return made.get(s);
  const poor = q === 0,
    soft = (k, mul, mix, a) => tone(k, mul, mix, a, { vertexColors: true }),
    fine = (k, mul) => wearable(new T.MeshStandardMaterial({ color: k.color.clone().multiplyScalar(mul), roughness: k.roughness, side: T.DoubleSide, vertexColors: true }), u, 'cloth', { repeat: 5.5, slope: 0.3 }),
    p = {
      ...s,
      q,
      rich: s.tier.rich,
      cloth: fine(s.cloth, poor ? 1 : 0.62),
      lining: fine(s.lining, 1),
      hide: soft(s.leather, 0.9),
      coat: soft(s.leather, 0.85, s.cloth.color.clone().multiplyScalar(0.7), poor ? 0.35 : 0.6),
      gloom: wearable(
        new T.MeshStandardMaterial({ color: '#040506', roughness: 1, envMapIntensity: 0.1, side: T.DoubleSide }),
        { ...u, uR: { value: 0 } },
      ),
      metal: poor ? tone(s.leather, 1.7) : s.plate,
      thread: tone(s.leather, 2.4, s.trim.color, 0.35),
      feather: featherMaterial(s, s.tier.rich > 2 ? s.tier.glow * 0.35 : 0),
    };
  p.eyes = tone(s.gem, 0, null, 0, { emissive: s.gem.emissive.clone().lerp(new T.Color('#ffffff'), 0.25), emissiveIntensity: 0.9 + s.tier.glow * 2.6 });
  if (poor) p.trim = tone(s.leather, 0.8);
  p.face = p.metal;
  made.set(s, p);
  return p;
}
