/**
 * Постройка арены по описанию: стена, детали одинаковой формы одним вызовом рисования, украшения, частицы.
 */
import { backdrop } from './backdrops.js';
import { addDecor } from './decor.js';
import { scenery } from './scenery.js';
import { shapeOf } from './shapes.js';
import { floorMap } from '../floor.js';
import { joinStill } from '../join.js';
import { leafGeometry } from '../../kit/feather.js';
import { color } from '../../kit/math.js';
import { addMotes } from '../../kit/motes.js';
import { circle, runes } from '../../kit/rune-textures.js';
import { barb, brush, grit, marble, soft } from '../../kit/textures.js';
import { T } from '../../kit/three.js';

/* Общие картинки сайта остаются в памяти, картинки арены удаляются вместе с ней */
const SHARED = new Set([barb, brush, circle, grit, marble, runes, soft]);

const O = new T.Object3D(),
  C = new T.Color();

/* Одна форма на всех местах из places.js */
export function instances(geometry, material, places) {
  const m = new T.InstancedMesh(geometry, material, places.length);
  places.forEach(([x, y, z, size = 1, turn = 0, tilt = 0, shade = 1], i) => {
    O.position.set(x, y, z);
    O.rotation.set(0, turn, tilt);
    if (Array.isArray(size)) O.scale.set(...size.map(Math.abs));
    else O.scale.setScalar(size);
    /* Сосулька: отрицательная высота переворачивает форму, а не выворачивает грани */
    if (size[1] < 0) O.rotation.x = Math.PI;
    O.updateMatrix();
    m.setMatrixAt(i, O.matrix);
    m.setColorAt(i, C.setScalar(shade));
  });
  m.frustumCulled = false;
  return m;
}

/* Объект комнаты похож на stage: у него своя группа зала, свои ticks и tints, поэтому сюда годятся функции из hall */
export const makeRoom = stage =>
  Object.create(stage, { hall: { value: new T.Group() }, ticks: { value: new Set() }, tints: { value: [] } });

/* Построить арену theme. rest - пауза между шагами, gone - true, если арена уже не нужна.
   Возвращает { hall, ticks, map }: группу, функции кадра и картинку пола */
export async function buildRoom(stage, theme, rest, gone) {
  const room = makeRoom(stage),
    { hall } = room,
    skins = {};
  const steps = [
    () => theme.backdrop && hall.add(backdrop(theme.backdrop)),
    ...(theme.props ?? []).map(([shape, skin, places]) => () => {
      skins[skin] ??= scenery(stage, theme.skins[skin]);
      hall.add(instances(shapeOf(shape), skins[skin], places));
    }),
    ...theme.decor.map(([name, options]) => () => addDecor[name](room, options ?? {})),
    ...theme.air.map(a => () => addAir(room, a)),
    () => {
      /* Число источников света постоянно: огонь жаровен светит на пол через поле fire описания */
      const lamps = [];
      hall.traverse(o => o.isPointLight && lamps.push(o));
      lamps.forEach(o => (o.removeFromParent(), o.dispose()));
      joinStill(hall);
      room.tints.forEach(f => f(color(theme.color)));
    },
  ];
  for (const f of steps) {
    f();
    await rest();
    if (gone()) return clearRoom({ hall }), null;
  }
  const map = floorMap(theme);
  await rest();
  return { hall, ticks: room.ticks, map };
}

const addAir = ({ uniforms, hall }, { n, c, size, wide, tall, rise, speed, op }) =>
  addMotes(uniforms, hall, {
    n,
    c,
    size,
    at: () => [(Math.random() - 0.5) * 2 * wide, Math.random() * tall, (Math.random() - 0.6) * 7],
    rise,
    speed,
    op,
  }).userData.air = n;

/* Меньше частиц на слабой графике */
export const thinAir = (hall, k) =>
  hall.traverse(o => o.userData.air && o.geometry.setDrawRange(0, Math.round(o.userData.air * k)));

/* Удалить арену: формы, материалы и свои картинки */
export function clearRoom({ hall }) {
  hall.removeFromParent();
  hall.traverse(o => {
    const list = o.material ? [o.material].flat() : [];
    for (const m of list) {
      for (const t of [...Object.values(m), ...Object.values(m.uniforms ?? {}).map(u => u?.value)])
        if (t?.isTexture && !SHARED.has(t)) t.dispose();
      m.dispose();
    }
    /* У спрайтов three.js одна форма на всех */
    if (o.geometry && !o.isSprite && o.geometry !== leafGeometry) o.geometry.dispose();
    if (o.isInstancedMesh) o.dispose();
  });
}
