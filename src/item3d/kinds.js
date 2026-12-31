/**
 * Виды вещей, у которых есть 3D-модель, и как их ставить на помост. Имя вида - имя рисунка из img/gear/icon.
 */

/* Доспех: имя рисунка -> [слот модели героя, на сколько сдвинуть левую и правую половины навстречу] */
export const SUIT_PIECES = {
  helmet: ['head'],
  shoulders: ['shoulders', 0.12],
  body: ['chest'],
  bracers: ['bracers', 0.52],
  gloves: ['hands', 0.46],
  belt: ['belt'],
  legs: ['legs'],
  boots: ['feet', 0.24],
  cloak: ['cloak'],
  backpack: ['back'],
};

/* Рукава мага шире, вещи рук разведены дальше обычного */
const WIDE = { 'm-gloves': 0.53, 'm-shoulders': 0.2 };

/* Рисунки доспеха воина без приставки */
export const SUIT_PREFIX = { w: '', a: 'a-', m: 'm-' };

/* Вид доспеха -> { cls, slot, pull }, для остальных видов null */
export function suitOf(kind) {
  const [, cls = 'w', name] = /^(?:([am])-)?(\w+)$/.exec(kind) ?? [],
    piece = SUIT_PIECES[name];
  return piece ? { cls, slot: piece[0], pull: WIDE[kind] ?? piece[1] ?? 0 } : null;
}

const WEAPONS = 'w-weapon a-weapon m-weapon';
/* Держат в руке: стоят острием вверх */
const HELD = `${WEAPONS} sword dagger saber rapier axe greataxe hammer mace scythe spear glaive javelin bow crossbow sling
  discs staff wand pistol musket bombard`;
const SHIELDS = 'shield buckler tower reflector ward';
/* Лицевая сторона одна, поэтому вещь качается, а не делает полный оборот */
const FACING = `${SHIELDS} necklace earring talisman talisman-diamond talisman-tree artifact artifact-vortex relic-scroll
  charm-clover charm-feather charm-wolf`;
const ROUND = 'ring eye eye-beast relic-chalice relic-crown relic-hourglass relic-skull';
const SPIRITS = 'spirit-0 spirit-1 spirit-2 spirit-3 spirit-4';
export const BEASTS = 'wolf-howl hawk-emblem fox polar-bear wyvern horse-head griffin-symbol unicorn stag-head pegasus'.split(' ');
const WINGS = 'wings wings0 wings1 wings2 wings3 wings4';

const list = s => s.split(/\s+/);

/* Виды кузницы: их строит src/stage3d/forge */
export const FORGED = [HELD.replace(WEAPONS, '').trim(), FACING, ROUND, SPIRITS].flatMap(list);

/* Вид -> поворот и просвет над помостом для сцены просмотра */
const VIEWS = {
  ...Object.fromEntries(list(HELD).map(k => [k, { yaw: -0.35, pitch: 0.12, lift: 0.04 }])),
  ...Object.fromEntries(list(FACING).map(k => [k, { yaw: -0.2, pitch: 0.12, lift: 0.05, sway: 0.75 }])),
  ...Object.fromEntries(list(ROUND).map(k => [k, { yaw: -0.4, pitch: 0.14, lift: 0.05 }])),
  ...Object.fromEntries(list(SPIRITS).map(k => [k, { yaw: -0.2, pitch: 0.12, lift: 0.14 }])),
  ...Object.fromEntries(BEASTS.map(k => [k, { yaw: -0.65, pitch: 0.16 }])),
  ...Object.fromEntries(list(WINGS).map(k => [k, { yaw: -0.25, pitch: 0.1, lift: 0.06 }])),
  ...Object.fromEntries(
    Object.values(SUIT_PREFIX).flatMap(c =>
      Object.keys(SUIT_PIECES).map(k => [
        c + k,
        /* плащ и рюкзак носят на спине: показать их снаружи */
        { yaw: k === 'cloak' || k === 'backpack' ? Math.PI - 0.45 : -0.4, pitch: 0.14, lift: k === 'boots' ? 0 : 0.05 },
      ]),
    ),
  ),
};

export const KINDS = Object.keys(VIEWS);
export const hasModel = kind => Object.hasOwn(VIEWS, kind ?? '');
export const viewOf = kind => VIEWS[kind];
