/**
 * Какая 3D-модель стоит за вещью: герой, планировщик, именное оружие, вещи с боссов, спутники.
 * Описание: { kind - вид из kinds.js, q - качество, name - имя вещи, plain - имя без качества и сета,
 *   fine - отличия, которые действуют с Legendary: { i, c - номер и цвет именного оружия, accent - цвет сета или босса, img } }
 */
import { SUIT_PREFIX, hasModel, suitOf } from './kinds.js';
import { COMPANIONS } from '../character/data/companions.js';
import { ENDGAME_QUALITY } from '../character/data/game.js';
import { SETS } from '../character/data/sets.js';
import { SLOT_BY_ID } from '../character/data/slots.js';
import { WEAPONS } from '../character/data/weapons.js';
import { BOSS_COLOR } from '../character/ui/hero-look.js';
import { capitalize } from '../core/text.js';
import { uniqueOf } from '../planner/rules/unique.js';

/* Описание, если у вида есть модель, иначе null: такой вещи кнопка не нужна */
const known = x => (hasModel(x.kind) ? x : null);

/* Доспех, оружие, щит и бижутерия слота у класса */
function kindOf(cls, slot) {
  if (slot === 'weapon') return cls + '-weapon';
  const art = SLOT_BY_ID[slot]?.[4],
    suit = SUIT_PREFIX[cls] + art;
  return suitOf(suit) ? suit : art;
}

/* Именное оружие i класса cls */
export function weaponModel(cls, i, q = 7) {
  const [name, c] = WEAPONS[cls][i];
  return known({ kind: cls + '-weapon', q, name, plain: 'Обычное оружие', fine: { i, c, img: `img/hero/weapon-${cls}${i}.webp` } });
}

/* Питомец, скакун, дух или крылья вида i */
export function companionModel(slot, i, q = 7, name = COMPANIONS[slot][i][0] + (slot === 'wings' ? ' крылья' : '')) {
  const kind = slot === 'wings' ? 'wings' + i : slot === 'spirit' ? 'spirit-' + i : COMPANIONS[slot][i][1];
  return known({ kind, q, name, plain: name });
}

/* Вещь с босса: свой цвет камней и ткани */
export const bossModel = (cls, slot, name, q = 7) =>
  known({ kind: kindOf(cls, slot), q, name, plain: SLOT_BY_ID[slot][1], fine: { accent: BOSS_COLOR } });

/* Надетая вещь героя: it из totals.items, by - выбор вещей этого класса hero.by[класс] */
export function heroModel(it, by) {
  if (COMPANIONS[it.s]) return companionModel(it.s, by.co[it.s], it.q, it.n);
  if (it.s === 'weapon' && it.eg && by.wp >= 0) return weaponModel(it.c, by.wp, it.q);
  if (it.set === undefined && it.imm) return bossModel(it.c, it.s, it.n, it.q);
  return known({
    kind: kindOf(it.c, it.s),
    q: it.q,
    name: it.n,
    plain: it.sn,
    ...(it.set !== undefined && { fine: { accent: SETS[it.c][it.set][3] } }),
  });
}

/* Вещь планировщика: kind - ее вид из ITEMS */
export function plannerModel(item, kind) {
  const x = uniqueOf(item);
  if (x) return x.slot === 'weapon' ? weaponModel(x.cls, x.i, item.q) : bossModel(x.cls, x.slot, x.name, item.q);
  return known({ kind: kind.art, q: item.q, name: item.n, plain: capitalize(kind.n) });
}

/* Та же вещь в качестве q: что строить, какой снимок показать до модели и как ее назвать */
export function modelAt({ kind, q: own, name, plain, fine }, q) {
  const { img = `img/gear/icon/${kind}-${q}.webp`, ...look } = (q >= ENDGAME_QUALITY && fine) || {};
  return { build: { kind, q, ...look }, img, title: (fine ? q >= ENDGAME_QUALITY : q === own) ? name : plain };
}
