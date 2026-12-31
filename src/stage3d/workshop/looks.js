/**
 * Отделка мастерской по званиям: материалы стен, пола, канта и огня.
 */
import { glowing, metal } from '../kit/materials.js';
import { color } from '../kit/math.js';
import { grit } from '../kit/textures.js';
import { T } from '../kit/three.js';
import { ashlar, planks, rubble, slabs } from './textures.js';

/* Порядок строк тот же, что у званий: от ученика до легенды.
   wall, floor - [рисунок, цвет, шероховатость, металл]; trim - кант; wood - мебель; fire - пламя; light - общий свет */
const STEPS = [
  { wall: [planks, '#5c4a3a', 0.9, 0], floor: [planks, '#4a3d31', 0.95, 0], trim: ['#3f3a36', 0.6], wood: '#6a5038', fire: '#ff7a1c', light: 0.75 },
  { wall: [rubble, '#75695c', 0.95, 0], floor: [planks, '#6a4c33', 0.85, 0], trim: ['#5d5a57', 0.45], wood: '#6a4325', fire: '#ff7a1c', light: 0.85 },
  { wall: [rubble, '#64707a', 0.85, 0.05], floor: [slabs, '#6d6a66', 0.7, 0.05], trim: ['#8a5a2c', 0.4], wood: '#4f3524', fire: '#ff8424', light: 0.95 },
  { wall: [ashlar, '#50606c', 0.6, 0.15], floor: [slabs, '#56636d', 0.38, 0.25], trim: ['#b98238', 0.3], wood: '#3e2820', fire: '#ff9a3a', light: 1.05 },
  { wall: [ashlar, '#39415e', 0.42, 0.35], floor: [slabs, '#343c58', 0.22, 0.45], trim: ['#d6a045', 0.22], wood: '#2b1a2c', fire: '#5fc8ff', light: 1.15 },
];

/* Камень: цвет c остается насыщенным и при ярком свете. k - сила свечения */
export const stone = (c, k = 0.2) =>
  new T.MeshPhysicalMaterial({
    color: color(c).multiplyScalar(0.34),
    metalness: 0.7,
    roughness: 0.12,
    clearcoat: 0.8,
    clearcoatRoughness: 0.1,
    emissive: c,
    emissiveIntensity: k * 0.7,
    flatShading: true,
    envMapIntensity: 1.6,
    side: T.DoubleSide,
  });

/* step - номер звания, craft - цвет ремесла. Наборы не общие: их освобождает смена комнаты */
export function makeLook(step, craft) {
  const s = STEPS[step],
    surface = ([map, c, rough, m]) =>
      metal(c, m, rough, { map, bumpMap: map, bumpScale: 0.025, envMapIntensity: 0.6 });
  return {
    step,
    craft,
    fire: s.fire,
    light: s.light,
    wall: surface(s.wall),
    floor: surface(s.floor),
    trim: metal(s.trim[0], 0.95, s.trim[1], { bumpMap: grit, bumpScale: 0.004 }),
    iron: metal('#474c50', 0.9, 0.46, { bumpMap: grit, bumpScale: 0.012 }),
    steel: metal('#b9c3c9', 1, 0.28),
    wood: metal(s.wood, 0.03, 0.72, { map: planks, bumpMap: planks, bumpScale: 0.01 }),
    brick: metal(step === 4 ? '#3c3f58' : step === 3 ? '#5f6468' : '#6f4a3e', 0.05, 0.9, { map: rubble, bumpMap: rubble, bumpScale: 0.03 }),
    leather: metal('#7a4a2a', 0.02, 0.75, { bumpMap: grit, bumpScale: 0.02 }),
    cloth: metal(color(craft).multiplyScalar(0.15), 0.05, 0.85, { bumpMap: grit, bumpScale: 0.01, side: 2 }),
    dark: metal('#14110f', 0.1, 0.95),
    lit: glowing(craft, 1.5),
    hot: glowing(s.fire, 2.4),
  };
}
