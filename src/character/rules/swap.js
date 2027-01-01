/**
 * Чем можно заменить вещь в слоте: все вещи игры для этого слота и класса.
 * Оружие, сеты, вещи с боссов, спутники, а у остальных слотов вещи с разными особыми свойствами.
 */
import { buildItem } from './item.js';
import { isEndgame } from './quality.js';
import { chosenSpecial, specialText, specialsFor, whyNotSpecial } from './specials.js';
import { COMPANIONS } from '../data/companions.js';
import { ENDGAME_QUALITY, MAX_LEVEL } from '../data/game.js';
import { SECONDARY } from '../data/secondary.js';
import { SETS } from '../data/sets.js';
import { SET_SLOTS } from '../data/slots.js';
import { SPECIAL_QUALITY } from '../data/specials.js';
import { WEAPONS } from '../data/weapons.js';

const PLAIN = 'Обычная вещь, только характеристики.';

/* Виды вещи слота: { act - действие кнопки, by - что поменяется в сборке, on - надета, named - работает только в концовке,
   name, text, color }. Без name берется имя самой вещи */
function kindsOf(c, s, by) {
  if (s === 'weapon')
    return [
      ...WEAPONS[c].map((x, i) => ({ act: `wp:${i}`, by: { wp: i }, on: by.wp === i, named: true, text: x[3], color: x[1] })),
      { act: 'wp:-1', by: { wp: -1 }, on: by.wp < 0, text: PLAIN },
    ];
  if (SET_SLOTS.includes(s)) {
    const kind = (k, more) => ({ act: `k:${s}:${k}`, by: { k: { ...by.k, [s]: k } }, on: by.k[s] === k, named: k !== 'n', ...more });
    return [
      ...SETS[c].map((x, i) => kind(String(i), { text: `Сет. ${x[4]}`, color: x[3] })),
      kind('b'),
      kind('n', { text: PLAIN }),
    ];
  }
  if (COMPANIONS[s])
    return COMPANIONS[s].map((x, i) => ({
      act: `co:${s}:${i}`,
      by: { co: { ...by.co, [s]: i } },
      on: by.co[s] === i,
      text: `${SECONDARY[x[2]][0]}. ${x[3]}`,
      color: x[4],
    }));
  return null;
}

/* Слоты без видов: одна и та же вещь с разным особым свойством */
function specialKinds(s, q, by) {
  const now = chosenSpecial(s, by),
    put = id => ({ sx: { ...by.sx, [s]: id } });
  return [
    ...specialsFor(s).map(x => ({
      act: `sx:${s}:${x.id}`,
      by: put(x.id),
      on: now === x,
      name: x.n,
      text: specialText(x, q),
      why: whyNotSpecial(s, x.id, by),
    })),
    { act: `sx:${s}:`, by: put(undefined), on: !now, text: 'Без особого свойства, только характеристики.' },
  ];
}

/* Список замен: к виду добавлены it - готовая вещь и its - ее выбор. Закрытая именная вещь показана на качестве, с которого работает */
export function swapsFor({ c, s, l, q }, by) {
  return (kindsOf(c, s, by) ?? specialKinds(s, q, by)).map(x => {
    const raise = x.named && !isEndgame(l, q),
      its = { ...by, ...x.by },
      least = raise ? ENDGAME_QUALITY : COMPANIONS[s] ? 1 : 0,
      it = buildItem(c, s, raise ? MAX_LEVEL : l, Math.max(q, least), its);
    return { ...x, it, its, name: x.name ?? it.n, text: x.text ?? `${it.kind}. ${it.imm[1]}`, on: x.on && !raise };
  });
}

/* Предупреждение над списком: чего не хватает вещам. named - уровень и качество поднимутся сами, special - свойство будет ждать качества */
export function swapNeeds({ s, l, q }) {
  if (s === 'weapon' || SET_SLOTS.includes(s)) return isEndgame(l, q) ? '' : 'named';
  return specialsFor(s).length && q < SPECIAL_QUALITY ? 'special' : '';
}
