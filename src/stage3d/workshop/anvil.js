/**
 * Наковальня с последним шедевром, молот на рычаге и искры удара.
 */
import { addGlow } from '../kit/glow.js';
import { TAU, random } from '../kit/math.js';
import { addMotes } from '../kit/motes.js';
import { addMesh, extrude } from '../kit/shapes.js';
import { T } from '../kit/three.js';
import { box, cylinder, group, hoop } from './parts.js';

/* Верх наковальни: на нем лежит вещь */
export const ANVIL_TOP = 1.3;

const SIDE = [
  [-1.15, 0.62], [-0.6, 0.56], [-0.42, 0.4], [-0.26, 0.3], [-0.26, 0.2], [-0.46, 0.1], [-0.46, 0],
  [0.46, 0], [0.46, 0.1], [0.26, 0.2], [0.26, 0.3], [0.46, 0.44], [0.78, 0.5], [0.78, 0.74], [-0.62, 0.74],
];

export function anvil(room, p) {
  const { look } = room,
    g = group(room.group, p);
  if (look.step < 2) {
    cylinder(g, look.wood, 0.56, 0.56, [0, 0, 0], 0.5);
    hoop(g, look.iron, 0.545, 0.03, [0, 0.14, 0]);
    hoop(g, look.iron, 0.515, 0.03, [0, 0.44, 0]);
  } else {
    box(g, look.wall, [1.5, 0.4, 1.05], [0, 0, 0], 0.05);
    box(g, look.trim, [1.3, 0.16, 0.9], [0, 0.4, 0], 0.03);
  }
  addMesh(extrude(SIDE, 0.42, 0.05, 2), look.step > 3 ? look.trim : look.iron, g, [0, 0.56, 0]);
  return g;
}

/* Вещь на наковальне. item - готовая 3D-модель: клинок вдоль оси Y. Под молотом она лежит плашмя, у легенды парит.
   Возвращает высоту, до которой опускается молот */
export function workpiece(room, item, [x, y, z]) {
  const g = group(room.group, [x, y, z]),
    spin = new T.Group();
  g.add(spin);
  spin.add(item);
  /* середина модели - в середине группы */
  const b = new T.Box3().setFromObject(item),
    c = b.getCenter(new T.Vector3()),
    s = b.getSize(new T.Vector3()),
    k = Math.min(1, 2.5 / Math.max(s.x, s.y)),
    { step } = room.look,
    tilt = step < 2 ? 0.72 : 0.3;
  item.position.sub(c);
  spin.scale.setScalar(k);
  if (step > 3) {
    g.position.y += 1.15;
    spin.rotation.z = -Math.PI / 2 + 0.2;
    addGlow(room.look.craft, 3.4, 0.3, [0, 0, -0.3], g);
    room.ticks.push(t => {
      spin.position.y = Math.sin(t * 1.1) * 0.07;
      spin.rotation.x = Math.sin(t * 0.5) * 0.5;
    });
    return y;
  }
  /* лежит рукоятью вправо, наклонена к зрителю */
  spin.rotation.set(tilt - Math.PI / 2, 0, Math.PI / 2 - 0.08);
  g.position.y += (s.z * k) / 2 + s.x * k * tilt * 0.4 + 0.03;
  addGlow(room.look.fire, [2.2, 0.8], 0.3, [-0.2, 0.05, 0.1], g);
  return g.position.y + (s.z * k) / 4;
}

/* Удар: искры разлетаются дугой, вспышка гаснет */
function sparks(room, p) {
  const n = 70,
    pos = new Float32Array(n * 3),
    v = Array.from({ length: n }, () => [random(2.6, -2.6), random(3.4, 0.8), random(2.2, -0.6)]),
    g = new T.BufferGeometry(),
    m = new T.PointsMaterial({ color: room.look.step > 3 ? '#bfeaff' : '#ffc36b', size: 0.055, transparent: true, blending: T.AdditiveBlending, depthWrite: false }),
    x = new T.Points(g, m),
    flash = addGlow(room.look.fire, 2.6, 0, p, room.group);
  g.setAttribute('position', new T.BufferAttribute(pos, 3));
  x.position.set(...p);
  x.frustumCulled = false;
  x.userData.fx = 1;
  room.group.add(x);
  return age => {
    v.forEach(([a, b, c], i) => {
      pos[i * 3] = a * age;
      pos[i * 3 + 1] = Math.max(-1.2, b * age - 4.6 * age * age);
      pos[i * 3 + 2] = c * age;
    });
    g.attributes.position.needsUpdate = true;
    m.opacity = Math.max(0, 1 - age * 1.25);
    flash.material.opacity = Math.max(0, 0.75 - age * 4);
  };
}

/* Молот на рычаге: кулачки колеса поднимают хвост, груз падает на наковальню */
export function tripHammer(room, [x, y, z]) {
  const { look } = room,
    g = group(room.group, [x, 0, z]),
    arm = group(g, [2.35, y + 0.62, -0.5]),
    metal = look.step > 2 ? look.trim : look.iron;
  for (const s of [1, -1]) box(g, look.wood, [0.24, y + 1, 0.16], [2.35, 0, -0.5 + s * 0.26], 0.03);
  box(arm, look.wood, [3.7, 0.2, 0.2], [-0.62, -0.1, 0], 0.03);
  for (const a of [-1.2, 0, 0.9]) box(arm, metal, [0.1, 0.25, 0.25], [a, -0.125, 0], 0.02);
  box(arm, metal, [0.42, 0.72, 0.42], [-2.35, -0.55, 0.32], 0.05);
  box(arm, look.steel, [0.34, 0.1, 0.34], [-2.35, -0.63, 0.32], 0.02);
  box(arm, metal, [0.22, 0.22, 0.5], [-2.35, -0.11, 0.15], 0.03);
  const wheel = group(g, [4.05, y + 0.62, -0.5]);
  hoop(wheel, look.wood, 0.62, 0.09, [0, 0, 0], false);
  hoop(wheel, metal, 0.72, 0.03, [0, 0, 0], false);
  for (let i = 0; i < 6; i++) {
    const s = box(wheel, look.wood, [0.09, 0.62, 0.09], [0, 0, 0]);
    s.rotation.z = (i / 6) * TAU;
    if (i % 2) box(group(wheel, [0, 0, 0]), metal, [0.12, 0.26, 0.2], [0, 0.68, 0]).parent.rotation.z = (i / 6) * TAU;
  }
  box(g, look.wood, [0.26, y + 0.62, 0.2], [4.05, 0, -0.85], 0.03);
  const strike = sparks(room, [x, y + 0.12, z]);
  /* за 1,5 с: подъем, падение, отдых на вещи */
  room.ticks.push(t => {
    const f = (t / 1.5) % 1,
      up = f < 0.62 ? (1 - Math.cos((f / 0.62) * Math.PI)) / 2 : f < 0.72 ? 1 - ((f - 0.62) / 0.1) ** 2 : 0;
    arm.rotation.z = -up * 0.34;
    wheel.rotation.z = -(t / 1.5) * (TAU / 3);
    strike((f < 0.72 ? f + 0.28 : f - 0.72) * 1.5);
  });
}

/* Без молота на рычаге: ручной молот лежит рядом, над углями редкие искры */
export function handHammer(room, p) {
  const g = group(room.group, p, 0.5);
  const h = cylinder(g, room.look.wood, 0.045, 1, [0, 0, 0], 0.035);
  h.rotation.z = 0.32;
  box(g, room.look.iron, [0.5, 0.22, 0.22], [-0.17, 0.92, 0], 0.03).rotation.z = 0.32;
  addMotes(room.shared, room.group, { n: 10, c: '#ffb45a', size: 0.04, at: () => [random(0.7, -0.7), ANVIL_TOP, 0.6], rise: [0.2, 0.9, 0.2], speed: 0.4 });
}
