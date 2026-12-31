/**
 * Что снимать: вещь по имени рисунка, карточка крупно, портрет героя, мастерская, мировой босс, лист проб.
 */
import { boss } from './bosses.js';
import { face, portrait } from './portraits.js';
import { shoot } from './shoot.js';
import { SUITS, suitPiece } from './suit.js';
import { workshop } from './workshops.js';
import { QUALITY } from '../../../src/character/data/quality.js';
import { WEAPONS } from '../../../src/character/data/weapons.js';
import { wingsKind } from '../../../src/planner/data/hero-models.js';
import { BEASTS } from '../../../src/stage3d/beasts/index.js';
import { forged } from '../../../src/stage3d/forge/forged.js';
import { FRONT, HELD } from '../../../src/stage3d/forge/index.js';
import { T } from '../../../src/stage3d/kit/three.js';
import { buildWeapon } from '../../../src/stage3d/weapons/index.js';
import { buildWings } from '../../../src/stage3d/wings/index.js';

const MODELS = { ...HELD, ...FRONT, ...BEASTS };
const uniforms = { t: { value: 3 }, px: { value: 900 } };
/* Наклон оружия класса на рисунке */
const LEAN = { w: -0.62, a: -0.32, m: -0.5 };

const weapon = (cls, i, c, q) => {
  const g = buildWeapon(uniforms, cls, i, c, q);
  g.rotation.set(0, 0.3, LEAN[cls]);
  return g;
};

/* [вещь, поворот y, наклон x] */
async function build(kind, q) {
  if (SUITS.includes(kind)) return suitPiece(kind, q);
  const own = kind.match(/^([wam])-weapon$/),
    wings = kind.match(/^wings(\d?)$/);
  if (own) return [weapon(own[1], 0, QUALITY[q][1], q), 0, 0];
  if (wings) return [buildWings(uniforms, wings[1] ? +wings[1] : wingsKind(q), q), 0, 0];
  const g = forged(MODELS, kind, q);
  if (BEASTS[kind]) return [g, 0.62, 0.12];
  if (FRONT[kind] || kind === 'discs') return [g, -0.28, 0.1];
  g.rotation.set(0.12, 0.35, g.rotation.z - Math.PI / 4);
  return [g, 0, 0];
}

/* Рисунок вещи. yaw - довернуть, чтобы осмотреть со всех сторон */
window.forge = async (kind, q, size = 192, yaw = 0) => {
  const [g, y, x] = await build(kind, q),
    r = new T.Group();
  r.rotation.set(x, y + yaw, 0);
  return shoot(r, g, { q, w: size, h: size });
};

/* Карточки оружия класса и крыльев */
window.card = async (kind, i) => {
  const wings = kind === 'wings',
    g = wings ? buildWings(uniforms, i, 8) : weapon(kind, i, WEAPONS[kind][i][1], 7);
  return shoot(new T.Group(), g, wings ? { q: 8, w: 480, h: 360 } : { q: 7, w: 360, h: 480, staff: kind === 'm' });
};

window.portrait = portrait;
window.face = face;
window.workshop = workshop;
window.boss = boss;
window.KINDS = [...Object.keys(MODELS), ...SUITS, 'wings', ...[0, 1, 2, 3, 4].map(i => 'wings' + i), 'w-weapon', 'a-weapon', 'm-weapon'];

/* Лист проб: виды по строкам, по столбцам качества или повороты yaws в градусах */
window.sheet = async (kinds, qs, c = 130, yaws = null) => {
  const o = document.createElement('canvas'),
    x = o.getContext('2d'),
    cells = yaws ? yaws.map(y => [qs[0], y]) : qs.map(q => [q, 0]);
  o.width = cells.length * c;
  o.height = kinds.length * c;
  x.fillStyle = '#162a2e';
  x.fillRect(0, 0, o.width, o.height);
  for (const [j, k] of kinds.entries())
    for (const [i, [q, y]] of cells.entries()) {
      const im = new Image();
      im.src = await window.forge(k, q, c - 6, (y * Math.PI) / 180);
      await im.decode();
      x.drawImage(im, i * c + 3, j * c + 3);
    }
  return o.toDataURL('image/png');
};
window.forgeReady = true;
