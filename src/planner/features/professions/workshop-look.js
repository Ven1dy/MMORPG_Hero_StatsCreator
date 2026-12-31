/**
 * Описание 3D-мастерской по ремеслу и званию: отделка, вещь на рабочем месте, шедевры на стене.
 */
import { ITEMS } from '../../data/items.js';
import { MASTERPIECES } from '../../data/masterpieces.js';
import { CRAFTS, TITLES } from '../../data/professions.js';
import { QUALITY } from '../../data/quality.js';
import { STONES } from '../../data/treatments.js';
import { state } from '../../state.js';

/* Класс доспеха по весу брони: легкая - маг, средняя - лучник, тяжелая - воин */
const CLASS_OF_WEIGHT = ['m', 'a', 'w'];

/* Что лежит на рабочем месте, если шедевров нет */
const SAMPLE = ['sword', 'helmet', 'necklace'];

/* Номер звания по уровню ремесла */
export const titleStep = lv => TITLES.findLastIndex(t => lv >= t.lv);

/* Шедевры, которые есть у мастера к званию step. На витрине - только созданные */
const piecesAt = (k, step) => {
  const limit = TITLES[step + 1]?.lv ?? Infinity;
  return MASTERPIECES.map(m => (m.to < limit ? (state.show[k][m.to] ?? null) : null));
};

/* k - ремесло, step - звание. Одно описание - одна и та же комната. На будущем звании вещь показана в его качестве */
export function workshopLook(k, step) {
  const pieces = piecesAt(k, step),
    last = pieces.findLast(Boolean),
    { q } = TITLES[step],
    ahead = step > titleStep(state.prof[k].lv);
  return {
    shop: k,
    step,
    c: CRAFTS[k].c,
    q,
    item: last ? { kind: ITEMS[last.t].art, q: ahead ? q : last.q } : { kind: SAMPLE[k], q },
    cls: CLASS_OF_WEIGHT[last?.w ?? 2],
    colors: Object.values(STONES).map(s => s.c),
    pieces: pieces.map(x => x && { src: `img/gear/icon/${ITEMS[x.t].art}-${x.q}.webp`, color: QUALITY[x.q].c }),
  };
}
