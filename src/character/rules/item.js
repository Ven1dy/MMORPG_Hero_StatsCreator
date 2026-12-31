/**
 * Сборка одной вещи: база, очки, доп. характеристики, имя, сет или имморталка.
 */
import { ARMOR_TYPES, armorShares } from '../data/armor-types.js';
import { BOSS_ITEMS } from '../data/boss-items.js';
import { CLASSES } from '../data/classes.js';
import { COMPANIONS } from '../data/companions.js';
import { GAME } from '../data/game.js';
import { ADJECTIVES, COMMON_NAMES, ENDINGS, ENDING_KIND } from '../data/item-names.js';
import { SECONDARY } from '../data/secondary.js';
import { SETS } from '../data/sets.js';
import { SET_SLOTS, SLOTS, SLOT_BY_ID } from '../data/slots.js';
import { COMMON_WEAPON_SPEED, WEAPONS, WEAPON_SPEED } from '../data/weapons.js';
import { maxDurability, repairCost } from './durability.js';
import { exactShare, itemPoints } from './points.js';
import { armorOf, propsOf } from './props.js';
import { isEndgame, qualityMultiplier, secondaryCount, secondaryValue } from './quality.js';
import { itemSpecial } from './specials.js';
import { hero } from '../state.js';
import { capitalize } from '../../core/text.js';

export const commonItemName = (c, s, q) => {
  const [n, g] = CLASSES[c].names[s] || COMMON_NAMES[s];
  return ADJECTIVES[q] + ENDINGS[ENDING_KIND[q]][g] + ' ' + n.toLowerCase();
};

/* Вес слота в очках: у двуручного оружия он больше, щита при нем нет */
const slotWeight = (c, [s, , w]) => (c === 'w' ? w : s === 'off' ? 0 : s === 'weapon' ? w + 0.8 : w);

/* Сколько очков характеристик у вещи */
const pointsOf = (W, l, m) => (W ? Math.max(3, Math.round((l * 0.22 * m + 1.2) * W)) : 0);

/* Сколько очков у вещей того же уровня и качества в слотах перед этим. Бижутерия делит очки сама, без округления */
const pointsBefore = (c, s, l, m) =>
  SLOTS.slice(0, SLOTS.indexOf(SLOT_BY_ID[s])).reduce(
    (a, x) => a + (x[3] === 'j' ? 0 : pointsOf(slotWeight(c, x), l, m)),
    0,
  );

export function buildItem(c, s, l, q, by = hero.by[c]) {
  const [, sn, w, t] = SLOT_BY_ID[s],
    X = CLASSES[c],
    two = s === 'weapon' && c !== 'w',
    W = slotWeight(c, SLOT_BY_ID[s]),
    m = qualityMultiplier(q),
    o = { s, c, l, q, sn, base: [], sec: [] };
  o.a = itemPoints(pointsOf(W, l, m), X.s, pointsBefore(c, s, l, m));
  const p = (l * m + 3) * w;
  if (t === 'w') {
    const ws = isEndgame(l, q) && by.wp >= 0 ? WEAPON_SPEED[c][by.wp] : COMMON_WEAPON_SPEED[c];
    o.base.push(
      ['atk', X.atk, Math.round(((l * m + 4) * (two ? 1.5 : 1) * GAME.WD) / 100)],
      ['wsp', c === 'm' ? 'Заклинаний в секунду' : 'Ударов в секунду', ws],
    );
  }
  if (t === 'a') {
    const ar = (o.ar = armorOf(c, s, by)),
      { n, bonus } = ARMOR_TYPES[ar],
      [pd, md] = armorShares(ar);
    o.base.push(
      ['pd', 'Физическая защита', Math.round(p * pd)],
      ['md', 'Магическая защита', Math.round(p * md)],
      [bonus[0], `${n}: ${SECONDARY[bonus[0]][0].toLowerCase()}, %`, bonus[1]],
    );
  }
  if (t === 'o')
    o.base.push(
      ['pd', 'Физическая защита', Math.round(p * 1.5)],
      ['blk', 'Блок, %', Math.round((8 + l * 0.14) * 10) / 10],
    );
  /* бижутерия: основной стат, а вместо живучести и духа сразу здоровье и мана */
  if (t === 'j') {
    const part = k => exactShare(pointsOf(W, l, m), X.s, k);
    o.base.push(
      ['hpf', 'Здоровье', Math.round(part('vit') * GAME.HPV)],
      ['mpf', 'Мана', Math.round(part('spi') * GAME.MPS)],
    );
    o.a = { [X.main]: Math.round(part(X.main)) };
  }
  if (t === 'c')
    o.base.push(
      ['pd', 'Физическая защита', Math.round(p * 0.4)],
      ['md', 'Магическая защита', Math.round(p * 0.4)],
    );
  o.sec = propsOf(c, s, by).slice(0, secondaryCount(q)).map(id => [id, secondaryValue(id, l, q)]);
  o.eg = isEndgame(l, q);
  o.n = null;
  if (COMPANIONS[s]) {
    const v = COMPANIONS[s][by.co[s]];
    o.co = v;
    o.n = v[0] + (s === 'wings' ? ' крылья' : '');
    o.sec = [
      [v[2], Math.round(secondaryValue(v[2], l, Math.max(2, q)) * 2 * 10) / 10, 1],
      ...o.sec.filter(x => x[0] !== v[2]),
    ].slice(0, Math.max(1, secondaryCount(q)));
    o.fx = [v[0], v[3]];
  } else if (s === 'weapon') {
    if (o.eg && by.wp >= 0) {
      const v = WEAPONS[c][by.wp];
      o.n = v[0];
      o.imm = [v[2], v[3]];
      o.kind = 'Уникальное оружие';
    }
  } else if (SET_SLOTS.includes(s) && o.eg) {
    const k = by.k[s];
    if (k === 'b') {
      const v = BOSS_ITEMS[c][s];
      o.n = v[0];
      o.imm = ['Имморталка', v[2]];
      o.kind = 'Босс: ' + v[1];
      o.trio = v[3];
    } else if (k !== 'n') {
      const v = SETS[c][k];
      o.n = capitalize(CLASSES[c].names[s][0]) + ' ' + v[1];
      o.set = +k;
      o.kind = 'Сет: ' + v[0];
    }
  }
  o.sx = itemSpecial(s, q, by);
  o.dm = maxDurability(l, q);
  o.dur = Math.max(0, o.dm - GAME.DEATH * (hero.dead || 0));
  o.fix = ((o.dm - o.dur) / 10) * repairCost(l, q, W);
  o.f10 = repairCost(l, q, W);
  o.n ??= commonItemName(c, s, q);
  o.kind ??= o.eg && !COMPANIONS[s] ? 'Обычная вещь, без сета и имморталки' : '';
  o.pow = Math.round(
    Object.values(o.a).reduce((a, b) => a + b, 0) * 2 +
      o.base.reduce((a, b) => a + (['atk', 'pd', 'md', 'hpf', 'mpf'].includes(b[0]) ? b[2] : 0), 0) +
      o.sec.reduce((a, x) => a + (x[1] / SECONDARY[x[0]][1]) * 30, 0) +
      (o.imm ? 60 : o.set !== undefined ? 35 : 0) +
      (o.sx ? 35 : 0),
  );
  return o;
}
